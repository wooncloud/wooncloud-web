/** 0 에서 시작하는 깔끔한 눈금. 사람 수를 세므로 정수만 쓴다 */
export function ticks(max: number): number[] {
  if (max <= 0) return [0, 1];
  let step = 1;
  for (let power = 1; step * 4 < max; power *= 10)
    for (const unit of [1, 2, 5, 10]) {
      step = unit * power;
      if (step * 4 >= max) break;
    }
  const count = Math.ceil(max / step);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}
