import { HeritageLocation, RoadStop } from '../types';
import { distanceMeters } from './geo';
import { t } from '../i18n';
import { heritageName } from '../i18n/heritage';

const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

export const stopKey = (stop: { kdcd: string; asno: string; ctcd: string }) => `${stop.kdcd}-${stop.asno}-${stop.ctcd}`;

/** 코스의 장소 id를 순서대로 이은 값. 공유 링크를 만들거나 같은 코스인지 확인할 때 쓴다. */
export const roadIds = (stops: RoadStop[]) => stops.map(stopKey).join(',');

/**
 * 공유 링크. 코스 내용이 링크 안에 모두 들어 있어서 서버에 저장하지 않는다.
 * 앱이 있으면 유니버설 링크로 앱이 열리고(app/road.tsx), 없으면 서버의 웹 페이지가 열린다.
 */
export const buildRoadLink = (title: string, stops: RoadStop[]) =>
  `${apiBaseUrl}/road?t=${encodeURIComponent(title)}&ids=${encodeURIComponent(roadIds(stops))}`;

/** 링크의 ids 값을 코스의 장소로 바꾼다. 좌표 목록에 없는 id는 건너뛴다. */
export const resolveStops = (ids: string | undefined, locations: HeritageLocation[] | undefined): RoadStop[] => {
  if (!ids || !locations) return [];
  const byKey = new Map(locations.map((item) => [stopKey(item), item]));
  const seen = new Set<string>();
  const stops: RoadStop[] = [];
  ids.split(',').forEach((raw) => {
    const key = raw.trim();
    const stop = byKey.get(key);
    if (stop && !seen.has(key)) {
      seen.add(key);
      stops.push(stop);
    }
  });
  return stops;
};

/** 순서대로 이은 직선거리의 합(미터). */
export const totalDistanceMeters = (stops: RoadStop[]) =>
  stops.reduce(
    (sum, stop, index) =>
      index === 0
        ? 0
        : sum +
          distanceMeters(
            { latitude: stops[index - 1].lat, longitude: stops[index - 1].lng },
            { latitude: stop.lat, longitude: stop.lng },
          ),
    0,
  );

/** 앞 장소에서 이 장소까지의 직선거리(미터). 첫 장소는 null. */
export const legDistanceMeters = (stops: RoadStop[], index: number) =>
  index === 0
    ? null
    : distanceMeters(
        { latitude: stops[index - 1].lat, longitude: stops[index - 1].lng },
        { latitude: stops[index].lat, longitude: stops[index].lng },
      );

/** 공유 메시지: 코스 이름, 순서대로 장소, 링크 */
export const roadShareMessage = (title: string, stops: RoadStop[]) =>
  [
    t('[나만의 국보로드] {title}', { title }),
    ...stops.map((stop, i) => `${i + 1}. ${heritageName(stop)}`),
    '',
    buildRoadLink(title, stops),
  ].join('\n');
