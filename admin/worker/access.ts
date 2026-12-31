import { createRemoteJWKSet, errors, jwtVerify, type JWTVerifyGetKey } from "jose";

interface AccessConfig {
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
}

/** 팀 공개 키는 요청마다 새로 받지 않고 잠시 기억한다. 사람마다 다른 값이 아니라 함께 써도 된다 */
const keySets = new Map<string, JWTVerifyGetKey>();

function teamKeys(team: string): JWTVerifyGetKey {
  let keys = keySets.get(team);
  if (!keys) {
    keys = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", team));
    keySets.set(team, keys);
  }
  return keys;
}

/**
 * Cloudflare Access 가 붙인 토큰을 확인한다. 통과하면 null, 아니면 막은 까닭을 돌려준다.
 * Access 설정이 풀리거나 다른 길로 들어온 요청도 여기서 막힌다. 설정이 비어 있으면 모두 막는다.
 */
export async function denyReason(
  request: Request,
  env: AccessConfig,
): Promise<string | null> {
  const team = env.ACCESS_TEAM_DOMAIN;
  const audience = env.ACCESS_AUD;
  if (!team || !audience || !/^https:\/\/[^/]+$/.test(team)) return "no-config";

  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return "no-token";

  try {
    await jwtVerify(token, teamKeys(team), {
      issuer: team,
      audience,
      algorithms: ["RS256"],
      requiredClaims: ["exp", "iat"],
      // 두 서버의 시계가 조금 다를 수 있다
      clockTolerance: 5,
    });
    return null;
  } catch (error) {
    return error instanceof errors.JOSEError ? error.code : "keys-unavailable";
  }
}
