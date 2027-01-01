/** 없어도 배포되는 secret. 꼭 있어야 하는 것은 wrangler.jsonc 의 secrets 에 적어 타입이 저절로 생긴다 */
interface Env {
  WATCH_TOKEN?: string;
}
