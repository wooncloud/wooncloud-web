import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  // admin 은 따로 사는 Worker 이고, .claude 에는 다른 작업본이 들어 있을 수 있다
  globalIgnores([".next/**", "next-env.d.ts", "admin/**", ".claude/**"]),
]);
