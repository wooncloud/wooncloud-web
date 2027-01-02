import { join } from "node:path";
import { cache } from "react";
import sharp from "sharp";

/**
 * 그림이 오기 전에 그 자리에 흐리게 깔아 둘 아주 작은 그림(blurDataURL).
 * public 폴더를 읽으므로 빌드할 때 그려 두는 페이지에서만 쓴다
 */
export const preview = cache(async (src: string) => {
  const file = join(/* turbopackIgnore: true */ process.cwd(), "public", src);
  const small = await sharp(file).resize(10).webp({ quality: 50 }).toBuffer();
  return `data:image/webp;base64,${small.toString("base64")}`;
});
