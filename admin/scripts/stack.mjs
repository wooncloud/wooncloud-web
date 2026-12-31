// 로컬에서만 쓰는 가짜 Supabase. 임시 Postgres 와 PostgREST 를 컨테이너로 띄우고 마이그레이션을 적용한다.
// 이름은 모두 wc-admin- 으로 시작하고, 끝나면 이 스크립트가 띄운 것만 지운다.
import { spawn } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";

const MIGRATIONS = new URL("../../supabase/migrations/", import.meta.url);

function run(command, args, input = "") {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args);
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk) => (out += chunk));
    child.stderr.on("data", (chunk) => (err += chunk));
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0
        ? resolve(out)
        : reject(
            new Error(`${command} ${args[0]} 실패: ${err.trim() || out.trim()}`),
          ),
    );
    child.stdin.end(input);
  });
}

const base64url = (value) =>
  Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString(
    "base64url",
  );

function signRole(role, secret) {
  const body = `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url({ role })}`;
  return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`;
}

/**
 * @param {object} options
 * @param {string} options.name 컨테이너 이름의 뒷부분
 * @param {number} [options.port] 가짜 Supabase 의 포트. 0 이면 빈 포트를 쓴다
 * @param {boolean} [options.grantAll] Supabase 옛 프로젝트처럼 새 테이블과 함수의 권한을 저절로 준다
 */
export async function startStack({ name, port = 0, grantAll = true }) {
  const db = `wc-admin-${name}-db`;
  const rest = `wc-admin-${name}-rest`;
  const secret = randomBytes(32).toString("hex");
  const started = [];
  let server;
  let ready = false;

  const stop = async () => {
    server?.closeAllConnections();
    server?.close();
    if (started.length)
      await run("docker", ["rm", "-f", "-v", ...started.reverse()]);
    started.length = 0;
  };

  const sql = (text, { role } = {}) =>
    run(
      "docker",
      ["exec", "-i", db, "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt"],
      role ? `set role ${role};\n${text}` : text,
    ).then((out) => out.trim());

  try {
    await run("docker", [
      "run", "-d", "--name", db,
      "-e", "POSTGRES_HOST_AUTH_METHOD=trust",
      "-p", "127.0.0.1::3000",
      "--tmpfs", "/var/lib/postgresql/data",
      "postgres:16-alpine", "-c", "fsync=off",
    ]);
    started.push(db);
    // 이미지가 처음 켜질 때 초기화용 서버를 한 번 껐다 켠다. TCP 로 답하면 진짜 서버다
    for (let tries = 0; ; tries += 1) {
      try {
        await run("docker", ["exec", db, "pg_isready", "-h", "127.0.0.1", "-U", "postgres"]);
        break;
      } catch (error) {
        if (tries > 100) throw error;
        await sleep(200);
      }
    }

    await sql(`
      create role anon nologin;
      create role authenticated nologin;
      create role service_role nologin bypassrls;
      grant usage on schema public to anon, authenticated, service_role;
      ${
        grantAll
          ? `alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
             alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
             alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;`
          : ""
      }
    `);
    const files = (await readdir(MIGRATIONS)).filter((file) => file.endsWith(".sql")).sort();
    for (const file of files)
      await sql(await readFile(new URL(file, MIGRATIONS), "utf8"));

    await run("docker", [
      "run", "-d", "--name", rest, "--network", `container:${db}`,
      "-e", "PGRST_DB_URI=postgres://postgres@127.0.0.1:5432/postgres",
      "-e", "PGRST_DB_SCHEMAS=public",
      "-e", "PGRST_DB_ANON_ROLE=anon",
      "-e", `PGRST_JWT_SECRET=${secret}`,
      "postgrest/postgrest:latest",
    ]);
    started.push(rest);
    const address = (await run("docker", ["port", db, "3000/tcp"])).trim().split("\n")[0];

    // Supabase 는 REST 를 /rest/v1 아래에 두고 apikey 가 없으면 돌려보낸다
    server = createServer(async (request, response) => {
      const path = request.url ?? "";
      if (!path.startsWith("/rest/v1/") || !request.headers.apikey) {
        response.writeHead(401).end();
        return;
      }
      const body = [];
      for await (const chunk of request) body.push(chunk);
      try {
        const answer = await fetch(`http://${address}${path.slice("/rest/v1".length)}`, {
          method: request.method,
          headers: {
            "content-type": request.headers["content-type"] ?? "application/json",
            ...(request.headers.authorization && {
              authorization: request.headers.authorization,
            }),
          },
          body: body.length ? Buffer.concat(body).toString() : undefined,
        });
        response.writeHead(answer.status, {
          "content-type": answer.headers.get("content-type") ?? "application/json",
        });
        response.end(Buffer.from(await answer.arrayBuffer()));
      } catch (error) {
        // 켜지는 동안에는 끊기는 것이 당연하다
        if (ready) console.error("가짜 Supabase 중계 실패:", error);
        response.writeHead(503).end();
      }
    });
    await new Promise((resolve, reject) =>
      server.once("error", reject).listen(port, "127.0.0.1", resolve),
    );
    const url = `http://127.0.0.1:${server.address().port}`;
    const key = signRole("service_role", secret);

    for (let tries = 0; ; tries += 1) {
      const answer = await fetch(`${url}/rest/v1/rpc/admin_todo`, {
        method: "POST",
        headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: "{}",
      });
      await answer.arrayBuffer();
      if (answer.ok) break;
      if (tries > 100) throw new Error(`PostgREST 가 켜지지 않았습니다 (${answer.status})`);
      await sleep(150);
    }
    ready = true;
    return { sql, url, key, roleKey: (role) => signRole(role, secret), stop };
  } catch (error) {
    await stop();
    throw error;
  }
}
