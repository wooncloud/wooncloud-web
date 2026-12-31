import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { startStack } from "../../scripts/stack.mjs";

const FORM = `(app, kind, name, email, message) values ('sorifold', 'bug', '하늘', 'sky@example.com', '멈춥니다 50% 에서')`;

// 새 테이블과 함수의 권한을 저절로 주는 프로젝트와 주지 않는 프로젝트 모두에서 같아야 한다
for (const grantAll of [true, false])
  describe(`권한 (${grantAll ? "저절로 주는" : "주지 않는"} 프로젝트)`, () => {
    let stack: Awaited<ReturnType<typeof startStack>>;
    before(async () => {
      stack = await startStack({ name: `access-${grantAll ? "open" : "strict"}-${process.pid}`, grantAll });
    });
    after(() => stack?.stop());
    const as = (role: string, text: string) => stack.sql(text, { role });
    const value = async (text: string) => JSON.parse(await as("service_role", text));

    it("admin_ 함수는 service_role 만 부를 수 있고 부른 사람의 권한으로 돈다", async () => {
      const list = (await stack.sql(`
        select p.proname, p.prosecdef,
          has_function_privilege('anon', p.oid, 'execute'),
          has_function_privilege('authenticated', p.oid, 'execute'),
          has_function_privilege('service_role', p.oid, 'execute')
        from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'admin\\_%'`)).split("\n");
      assert.equal(list.length, 12);
      for (const line of list) assert.match(line, /\|f\|f\|f\|t$/, line);
    });

    it("anon 과 authenticated 는 REST 로도 부를 수 없다", async () => {
      const ask = (name: string, body: object, role: string) => {
        const key = stack.roleKey(role);
        return fetch(`${stack.url}/rest/v1/rpc/${name}`, {
          method: "POST",
          headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" },
          body: JSON.stringify(body),
        });
      };
      const range = { p_from: "2026-06-10", p_to: "2026-06-16" };
      const calls: [string, object][] = [
        ["admin_window", range], ["admin_events", range], ["admin_todo", {}], ["admin_overview", range],
        ["admin_visits", range], ["admin_apps", range], ["admin_app", { ...range, p_app: "sorifold" }],
        ["admin_inquiries", {}], ["admin_inquiry", { p_id: 1 }], ["admin_update_inquiry", { p_id: 1, p_status: "closed" }],
        ["admin_errors", {}], ["admin_resolve_error", { p_fingerprint: "a", p_resolved: true, p_count: 1 }],
      ];
      for (const [name, body] of calls) {
        for (const role of ["anon", "authenticated"]) {
          const answer = await ask(name, body, role);
          assert.ok([401, 403].includes(answer.status), `${role} ${name} ${answer.status}`);
          assert.equal(((await answer.json()) as { code: string }).code, "42501");
        }
        const answer = await ask(name, body, "service_role");
        assert.equal(answer.status, 200, name);
        await answer.arrayBuffer();
      }
    });

    it("anon 은 테이블을 읽을 수 없고 문의는 그대로 넣을 수 있다", async () => {
      for (const table of ["app_inquiries", "site_events", "site_errors"])
        for (const role of ["anon", "authenticated"])
          await assert.rejects(as(role, `select * from public.${table}`), /permission denied/);
      await as("anon", `insert into public.app_inquiries ${FORM}`);
      await assert.rejects(as("anon", `insert into public.app_inquiries (app, kind, name, email, message, memo) values ('sorifold', 'bug', 'a', 'a@example.com', 'x', '메모')`), /permission denied/);
      await assert.rejects(as("anon", `insert into public.app_inquiries (app, kind, name, email, message, status) values ('sorifold', 'bug', 'a', 'a@example.com', 'x', 'closed')`), /permission denied/);
      assert.equal((await value("select public.admin_todo()")).inquiries.count, 1);
    });

    it("문의의 상태와 메모를 바꾼다", async () => {
      const change = (rest: string) => value(`select public.admin_update_inquiry(1, ${rest})`);
      const replied = await change("'replied'");
      assert.equal(replied.status, "replied");
      assert.ok(replied.replied_at);
      const memo = await change("null, '다음 버전에 넣기'");
      assert.equal(memo.memo, "다음 버전에 넣기");
      assert.equal(memo.replied_at, replied.replied_at);
      const closed = await change("'closed'");
      assert.equal(closed.replied_at, replied.replied_at);
      const back = await change("'new'");
      assert.equal(back.replied_at, null);
      assert.equal(back.memo, "다음 버전에 넣기");
      await assert.rejects(change("'spam'"), /app_inquiries_status_check/);
      await assert.rejects(change(`null, repeat('가', 2001)`), /memo_check/);
      assert.equal(await as("service_role", "select public.admin_update_inquiry(999, 'closed') is null"), "t");
    });

    it("문의를 거르고 찾는다. 찾는 말의 % 와 _ 는 글자 그대로다", async () => {
      await as("anon", `insert into public.app_inquiries (app, kind, name, email, message) values ('nemokan', 'idea', 'Alex', 'alex@example.com', 'Dark mode please')`);
      const find = async (rest: string) => {
        const got = await value(`select public.admin_inquiries(${rest})`);
        return got.rows.map((row: { id: number }) => row.id);
      };
      assert.deepEqual(await find("'new'"), [1, 2]); // 오래 기다린 순서
      assert.deepEqual(await find("null"), [2, 1]); // 새것부터
      assert.deepEqual(await find("p_query => 'DARK'"), [2]);
      assert.deepEqual(await find("p_query => '50%'"), [1]);
      assert.deepEqual(await find("p_query => '%'"), [1]);
      assert.deepEqual(await find("p_query => '_'"), []);
      assert.deepEqual(await find("p_app => 'nemokan', p_kind => 'bug'"), []);
      const counted = await value("select public.admin_inquiries(p_app => 'nemokan')");
      assert.deepEqual(counted.app, { nemokan: 1, sorifold: 1 });
      assert.deepEqual(counted.kind, { idea: 1 });
    });

    it("화면에서 본 뒤에 또 난 오류는 해결로 덮지 않는다", async () => {
      const report = `select public.record_error('error', 'server', 'TypeError', '무언가 없음')`;
      await as("anon", report);
      const [first] = (await value("select public.admin_errors('open')")).rows;
      await as("anon", report);
      const resolve = (count: number, on = true) =>
        as("service_role", `select public.admin_resolve_error('${first.fingerprint}', ${on}, ${count}) is null`);
      assert.equal(await resolve(first.count), "t");
      assert.equal(await resolve(first.count + 1), "f");
      assert.deepEqual((await value("select public.admin_errors()")).state, { resolved: 1 });
      // 해결한 뒤 다시 나면 저절로 열린다
      await as("anon", report);
      assert.deepEqual((await value("select public.admin_errors()")).state, { open: 1 });
      assert.equal((await value("select public.admin_todo()")).errors.error, 1);
    });
  });
