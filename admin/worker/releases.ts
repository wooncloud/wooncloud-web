import type { Releases } from "../shared/types.ts";
import { Failure } from "./supabase.ts";

interface GithubRelease {
  tag_name: string;
  html_url: string;
  published_at: string | null;
  draft: boolean;
  assets: { name: string; download_count: number }[];
}

/** GitHub 가 세는 파일별 내려받기 수. 저장소가 아직 없으면(404) 없는 것으로 답한다 */
export async function releases(repo: string): Promise<Releases> {
  const response = await fetch(
    `https://api.github.com/repos/${repo}/releases?per_page=30`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        // GitHub 는 이름 없는 요청을 받지 않는다
        "User-Agent": "admin-worker",
      },
      signal: AbortSignal.timeout(8_000),
      // 이름 없이 부르면 한 시간에 60번뿐이라 잠시 담아 둔다. 누구나 보는 자료다
      cf: { cacheTtlByStatus: { "200-299": 900, "404": 300, "400-403": 0, "405-599": 0 } },
    },
  ).catch(() => null);

  if (response?.status === 404) return { found: false, releases: [] };
  if (!response?.ok)
    throw new Failure(502, "GitHub 의 내려받기 수를 지금은 가져오지 못했습니다.");

  const list = await response.json<GithubRelease[]>();
  return {
    found: true,
    releases: list
      .filter((release) => !release.draft)
      .map((release) => ({
        tag: release.tag_name,
        published_at: release.published_at,
        url: release.html_url,
        files: release.assets.map((asset) => ({
          name: asset.name,
          downloads: asset.download_count,
        })),
      })),
  };
}
