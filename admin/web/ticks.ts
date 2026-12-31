/** 0 에서 시작하는 깔끔한 눈금. 사람과 횟수는 정수만, 평균(whole 이 false)은 소수도 쓴다 */
export function ticks(max: number, whole = true): number[] {
  if (max <= 0) return [0, 1];
  let step = 0;
  for (let power = whole ? 1 : 0.1; step * 4 < max; power *= 10)
    for (const unit of [1, 2, 3, 4, 5, 10]) {
      step = unit * power;
      if (step * 4 >= max) break;
    }
  const count = Math.ceil(max / step - 1e-9);
  return Array.from({ length: count + 1 }, (_, index) => Number((index * step).toFixed(1)));
}
