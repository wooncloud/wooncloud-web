/** Google AdSense 계정. 누구나 보는 값이고 public/ads.txt 에도 있다 */
export const ADS_ACCOUNT = "ca-pub-1003422907558705";

/**
 * 광고를 부르는 곳은 포트폴리오뿐이다.
 * 홈과 앱, 문의에는 내려받기 단추가 있어, 단추처럼 꾸민 광고가 곁에 뜨면 잘못 누를 수 있다
 */
export const showsAds = (path: string) => /^\/portfolio(\/|$)/.test(path);
