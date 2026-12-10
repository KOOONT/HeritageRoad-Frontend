import { useEffect, useRef, useState } from 'react';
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

// 지도 핀용: 지도를 움직일 때마다 보이는 장소가 바뀌므로, 묶음 단위가 아니라 장소 하나씩 기억해 둔다.
// 값이 null이면 서버에 사진이 없는 장소다.
const thumbnailCache = new Map<string, string | null>();
const pendingIds = new Set<string>();

/** 사진 주소 크기(w)를 바꾼다. 핀처럼 작게 보일 때는 작은 사진을 받는다. */
export const withImageWidth = (url: string, width: number) => url.replace(/([?&]w=)\d+/, `$1${width}`);

/** 장소별 대표 사진. 처음 보는 장소만 서버에 묻고, 받아 온 것은 앱이 켜져 있는 동안 기억한다. */
export const useThumbnailMap = (ids: string[]) => {
  const [, setVersion] = useState(0);
  const mounted = useRef(true);
  const idsKey = ids.join(',');

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    const missing = ids.filter((id) => !thumbnailCache.has(id) && !pendingIds.has(id));
    if (missing.length === 0) return;
    missing.forEach((id) => pendingIds.add(id));

    for (let i = 0; i < missing.length; i += CHUNK_SIZE) {
      const chunk = missing.slice(i, i + CHUNK_SIZE);
      fetch(`${apiBaseUrl}/api/v1/heritage/thumbnails?ids=${encodeURIComponent(chunk.join(','))}`)
        .then((response) => {
          if (!response.ok) throw new Error(`thumbnails ${response.status}`);
          return response.json() as Promise<Record<string, string>>;
        })
        .then((data) => {
          chunk.forEach((id) => thumbnailCache.set(id, data[id] ?? null));
        })
        .catch(() => {
          // 실패한 장소는 기억하지 않아서, 다음에 다시 보일 때 또 묻는다.
        })
        .finally(() => {
          chunk.forEach((id) => pendingIds.delete(id));
          if (mounted.current) setVersion((version) => version + 1);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  return (id: string) => thumbnailCache.get(id) ?? undefined;
};
