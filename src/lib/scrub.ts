/** 정리하기 전에 읽는 가장 긴 글자 수 */
const READ_LIMIT = 4000;

const SECRET_PAIR =
  /\b(password|passwd|pwd|secret|token|api[-_]?key|authorization)(["']?\s*[:=]\s*["']?)[^\s"',;&}]+/gi;

function scrubWord(word: string): string {
  // 주소의 물음표 뒤에는 이메일이나 토큰이 실리기 쉽다
  const bare = /\/|\?.*=/.test(word) ? word.replace(/[?#].*/, "") : word;
  return bare
    .replace(/[^\s@/<>()"']+(?:@|%40)[^\s@/<>()"',;]+/gi, "[이메일]")
    .replace(/[\w+=.~%-]{20,}/g, (run) =>
      run.length >= 40 || (/\d/.test(run) && /[a-z]/i.test(run))
        ? "[긴 글자]"
        : run,
    );
}

/**
 * 오류 메시지에서 사람이나 열쇠를 알 수 있는 글을 지운다.
 * 이메일, 토큰처럼 보이는 긴 글자, 주소의 물음표 뒤, IP, 전화번호처럼 긴 번호.
 * 덜 지우는 것보다 더 지우는 쪽이 낫다. 온전한 메시지는 Vercel 로그에 남는다.
 */
export function scrub(text: string, max = 1000): string {
  const read =
    text.length > READ_LIMIT
      ? // 잘린 마지막 낱말은 이메일이나 토큰의 앞부분일 수 있다
        text.slice(0, READ_LIMIT).replace(/\S*$/, "")
      : text;
  return read
    .replace(/\bBearer\s+\S+/gi, "Bearer [지움]")
    .replace(SECRET_PAIR, "$1$2[지움]")
    .replace(/\S+/g, scrubWord)
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, "[IP]")
    .replace(/(?:\b[0-9a-f]{1,4}:|:){3,}[0-9a-f]{0,4}/gi, "[IP]")
    .replace(/\+?\d[\d ().-]{7,}\d/g, (run) =>
      run.replace(/\D/g, "").length >= 9 ? "[번호]" : run,
    )
    .slice(0, max);
}

/** 경로만 남긴다. 경로가 아니면 버린다 */
export function scrubPath(path: unknown): string | undefined {
  if (typeof path !== "string" || !path.startsWith("/")) return undefined;
  return scrub(path.split(/[?#]/)[0].replace(/\s+/g, " "), 200);
}
