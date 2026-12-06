import { useQueries } from '@tanstack/react-query';

const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
const CHUNK_SIZE = 30; // 서버 한 번 요청 최대 개수

export const heritageKey = (item: { kdcd: string; asno: string; ctcd: string }) =>
  `${item.kdcd}-${item.asno}-${item.ctcd}`;

/** 목록 카드용 대표 이미지 주소. 30개씩 나눠 한 번에 조회한다. 결과: { "11-0000010000000-11": url } */
export const useThumbnails = (ids: string[]) => {
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
    chunks.push(ids.slice(i, i + CHUNK_SIZE));
  }

  const results = useQueries({
    queries: chunks.map((chunk) => ({
      queryKey: ['thumbnails', chunk.join(',')],
      queryFn: async (): Promise<Record<string, string>> => {
        const response = await fetch(
          `${apiBaseUrl}/api/v1/heritage/thumbnails?ids=${encodeURIComponent(chunk.join(','))}`,
        );
        if (!response.ok) {
          throw new Error(`thumbnails ${response.status}`);
        }
        return response.json();
      },
      staleTime: 24 * 60 * 60 * 1000,
    })),
  });

  return results.reduce<Record<string, string>>((acc, result) => Object.assign(acc, result.data ?? {}), {});
};
