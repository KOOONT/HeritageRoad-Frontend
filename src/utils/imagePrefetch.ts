import { Image } from 'react-native';
import { toImageProxyUrl } from './imageUrl';

const prefetchedUrls = new Set<string>();
let prefetchQueue = Promise.resolve();

/**
 * 화면에 표시할 이미지를 미리 받아 둔다.
 * width는 실제로 표시하는 NetworkImage의 proxyWidth와 같아야 한다.
 * 다르면 프록시 주소가 달라져 미리 받은 이미지를 쓰지 못하고, 원본 서버에 요청만 두 배로 간다.
 */
export const prefetchImageUrls = (urls: Array<string | null | undefined>, limit = 8, width = 640) => {
  urls
    .map((url) => toImageProxyUrl(url, width))
    .filter((url): url is string => Boolean(url))
    .slice(0, Math.min(limit, 2))
    .forEach((url) => {
      if (prefetchedUrls.has(url)) {
        return;
      }

      prefetchedUrls.add(url);
      prefetchQueue = prefetchQueue
        .catch(() => undefined)
        .then(() => Image.prefetch(url))
        .then(() => undefined)
        .catch(() => {
          prefetchedUrls.delete(url);
        });
    });
};
