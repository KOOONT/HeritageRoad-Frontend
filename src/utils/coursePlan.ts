import { HeritageLocation, RoadStop } from '../types';
import { distanceMeters, LatLng } from './geo';
import { stopKey } from './road';
import { t } from '../i18n';
import { cityName, districtName } from '../i18n/heritage';

export type PlanTime = 'short' | 'half' | 'day';
export type PlanTravel = 'walk' | 'car';

export const PLAN_TIMES: { id: PlanTime; label: string; minutes: number }[] = [
  { id: 'short', label: t('2시간'), minutes: 120 },
  { id: 'half', label: t('반나절'), minutes: 240 },
  { id: 'day', label: t('하루'), minutes: 480 },
];

/** 처음 자리에서 이만큼 안에 있는 곳만 고른다. (km) */
const REACH_KM: Record<PlanTravel, Record<PlanTime, number>> = {
  walk: { short: 2.5, half: 4, day: 6 },
  car: { short: 12, half: 20, day: 30 },
};
/** 걸어서 갈 때 한 번에 걷는 거리(직선)의 한계 */
const MAX_WALK_LEG_M = 2000;
/** 코스라고 부를 만한 최소 장소 수 */
export const MIN_PLAN_STOPS = 2;
const MAX_STOPS: Record<PlanTime, number> = { short: 4, half: 6, day: 9 };

// 길 정보가 없어서 직선거리로 어림한다. 실제 길은 더 돌아가므로 거리를 늘려 잡는다.
const DETOUR: Record<PlanTravel, number> = { walk: 1.3, car: 1.4 };
const METERS_PER_MINUTE: Record<PlanTravel, number> = { walk: 67, car: 500 };
/** 차를 대고 걸어 들어가는 시간 */
const PARKING_MINUTES = 10;

/** 이만큼 가까운 국가유산은 한곳으로 본다. 궁궐이나 절 하나가 코스를 다 채우지 않게 한다. */
const SAME_PLACE_M = 400;
/** 넓은 궁궐이나 절에 딸린 건물은 더 떨어져 있어도 한곳으로 본다. */
const WHOLE_PLACE_M = 1000;

/** 국보·보물 가운데 건물이나 탑처럼 그 자리에 있는 것 */
const FIXED =
  /(탑|비|비각|당간지주|당간|석등|부도|석불|마애\S*|석조\S*(입상|좌상|불상|삼존상|의좌상)|전|문|루|정|각|당|대|궁|성|지|릉|묘|고분|고분군|서원|향교|고택|종택|가옥|교|다리|석빙고|암|헌|청|누각|정사|석굴|객사|동헌|계단|단|굴|성당|교회|귀부|암각화|돈|굴뚝|석표|석주|석조|불상군|고가|재실|담장)$/;
/** 박물관이나 수장고에 있어서, 찾아가도 못 볼 수 있는 유물 */
const MOVABLE =
  /사리장엄|사리구|유물|출토|탱|괘불|초상|영정|병풍|문서|일괄|목판|책판|판목|교지|교서|편지|유묵|권\d|경판|종$|금동|목조|소조|철조|건칠|청동|청자|백자|분청|인장|어보|국새|의궤|실록|지도|천문도|탁본|서첩|시첩|화첩|간찰|고신|홍패|녹권|벽화$|현판|향로|정병|금고|권선문|발원문|묘지$|좌전|유사|필적|유지|축문|제문|언해|필 |어필|전서|은제|금제|도기|토기|석각$|복장|일기|문집|왕지$|반지$|팔찌$|측우대|중성리 신라비|^\S+$/;
/** 자연유산 가운데 동물이 살거나, 막혀 있거나, 등산이나 배가 필요해서 가볍게 들르기 어려운 곳 */
const HARD_TO_VISIT =
  /번식지|서식지|도래지|산양$|어름치$|오계$|제주마$|삽살개$|굴$|굴\)$|동굴|보호구역|화석|상록수림|포획암|습곡|공룡능선|용아장성|울산바위|만경대|백록담|선작지왓|사라오름|오백나한|토왕성|십이선녀탕|수렴동|천불동|한신계곡|지공너덜|구룡령|원시림|상백도|소매물도|가거도|백령도|독도/;
/** 산길을 한참 올라야 하는 불상과 탑 */
const ON_MOUNTAIN =
  /남산 (칠불암|신선암|용장|삼릉|비파|천룡|창림)|단석산|금오산|북한산 구기동|월출산|팔공산 관봉|팔공산 비로봉/;
const NATURE_KINDS = ['15', '16'];

const placeName = (name: string) => name.replace(/\(.*?\)/g, '').trim();

/** 코스에 넣어도 되는, 실제로 찾아갈 수 있는 곳인지 이름으로 가린다. */
export const isCoursePlace = (item: HeritageLocation) => {
  if (ON_MOUNTAIN.test(item.name)) return false;
  if (item.kdcd === '13') return true;
  if (NATURE_KINDS.includes(item.kdcd)) return item.ctcd !== 'ZZ' && !HARD_TO_VISIT.test(item.name);
  const name = placeName(item.name);
  return !MOVABLE.test(name) && name.split(/ 및 | - |·/).some((part) => FIXED.test(part));
};

const KIND_SCORE: Record<string, number> = { '11': 5, '13': 4, '15': 4, '12': 3, '16': 1.5 };
/** 여러 곳이 모여 있을 때 이름으로 내세우는 순서 */
const KIND_FRONT: Record<string, number> = { '11': 1, '13': 2, '15': 3, '12': 4, '16': 5 };
/** 터만 남은 유적은 이름난 궁궐이나 절보다 뒤에 고른다. */
const REMAINS = /(유적|요지|패총|고분군|고분|전적|토성|유적지|사지)$/;
const scoreOf = (item: HeritageLocation) =>
  item.kdcd === '13' && REMAINS.test(placeName(item.name)) ? 2.5 : (KIND_SCORE[item.kdcd] ?? 1);
const VISITED_WEIGHT = 0.3;
const AVOID_WEIGHT = 0.15;

type Place = { stop: RoadStop; at: LatLng; score: number; stay: number };

const toLatLng = (item: { lat: number; lng: number }): LatLng => ({ latitude: item.lat, longitude: item.lng });

const travelMinutes = (from: LatLng, to: LatLng, travel: PlanTravel) =>
  (distanceMeters(from, to) * DETOUR[travel]) / METERS_PER_MINUTE[travel] + (travel === 'car' ? PARKING_MINUTES : 0);

/** 가까이 모인 국가유산을 한곳으로 묶는다. */
const groupPlaces = (
  items: HeritageLocation[],
  weightOf: (item: HeritageLocation) => number,
  contrast: number,
): Place[] => {
  // '경복궁 근정전'처럼 이름이 이어지는 곳이 있으면 '경복궁'이 전체다. 딸린 곳이 많은 순서로 가장 앞에 내세운다.
  const isPartOf = (item: HeritageLocation, whole: HeritageLocation) => item.name.startsWith(`${whole.name} `);
  const ranked = items.map((item) => ({
    item,
    parts: items.filter((other) => isPartOf(other, item)).length,
    kind: KIND_FRONT[item.kdcd] ?? 9,
  }));
  // 같은 종목이면 이름이 짧은 쪽이 대개 전체를 가리킨다. (수원 화성 / 수원 화령전)
  ranked.sort((a, b) => b.parts - a.parts || a.kind - b.kind || a.item.name.length - b.item.name.length);
  const groups: HeritageLocation[][] = [];
  ranked.forEach(({ item }) => {
    const group = groups.find(
      ([front]) =>
        distanceMeters(toLatLng(front), toLatLng(item)) <= (isPartOf(item, front) ? WHOLE_PLACE_M : SAME_PLACE_M),
    );
    if (group) group.push(item);
    else groups.push([item]);
  });
  return groups.map((group) => {
    const [stop] = group;
    const best = Math.max(...group.map(scoreOf));
    const more = Math.min(group.length - 1, 6);
    return {
      stop,
      at: toLatLng(stop),
      score: (best + more) ** contrast * weightOf(stop),
      stay: (NATURE_KINDS.includes(stop.kdcd) || stop.kdcd === '13' ? 30 : 20) + more * 5,
    };
  });
};

const routeMinutes = (start: LatLng, route: Place[], travel: PlanTravel) =>
  route.reduce(
    (sum, place, index) => sum + travelMinutes(index === 0 ? start : route[index - 1].at, place.at, travel) + place.stay,
    0,
  );

const isWalkable = (start: LatLng, route: Place[]) =>
  route.every(
    (place, index) => distanceMeters(index === 0 ? start : route[index - 1].at, place.at) <= MAX_WALK_LEG_M,
  );

/** 두 길이 엇갈리면 풀어서 덜 걷는 순서로 바꾼다. */
const untangle = (start: LatLng, route: Place[], travel: PlanTravel) => {
  let best = route;
  let bestMinutes = routeMinutes(start, best, travel);
  for (let improved = true; improved; ) {
    improved = false;
    for (let i = 0; i < best.length - 1; i += 1) {
      for (let j = i + 1; j < best.length; j += 1) {
        const next = [...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)];
        const minutes = routeMinutes(start, next, travel);
        if (travel === 'walk' && !isWalkable(start, next)) continue;
        if (minutes < bestMinutes - 0.01) {
          best = next;
          bestMinutes = minutes;
          improved = true;
        }
      }
    }
  }
  return best;
};

export type CoursePlan = {
  stops: RoadStop[];
  /** 이동하고 둘러보는 시간을 더한 어림값(분) */
  minutes: number;
  /** 그중 이동하는 시간(분) */
  travelMinutes: number;
};

type PlanOptions = {
  start: LatLng;
  time: PlanTime;
  travel: PlanTravel;
  locations: HeritageLocation[];
  /** 이미 다녀온 곳은 덜 고른다. */
  isVisited?: (item: HeritageLocation) => boolean;
  /** 앞에서 보여준 곳(stopKey). '다른 코스 보기'를 누르면 되도록 피한다. */
  avoid?: ReadonlySet<string>;
};

// 조금 더 걸리더라도 볼거리가 많은 곳이 뽑히도록 점수 차이를 벌린다.
// 그러다 큰 곳 하나로 시간이 다 차면, 차이를 줄여 작은 곳 여럿으로 다시 짠다.
const CONTRASTS = [1.6, 1];

/**
 * 시간 안에 둘러볼 수 있는 코스를 만든다. 서버에 묻지 않고 휴대폰 안에서 계산한다.
 * 들인 시간에 견주어 볼거리가 많은 곳부터, 가장 덜 돌아가는 자리에 끼워 넣는다.
 */
export const planCourse = (options: PlanOptions): CoursePlan => {
  const plans = CONTRASTS.map((contrast) => buildCourse(options, contrast));
  return plans.find((plan) => plan.stops.length >= MIN_PLAN_STOPS) ?? plans[0];
};

const buildCourse = (
  { start, time, travel, locations, isVisited, avoid }: PlanOptions,
  contrast: number,
): CoursePlan => {
  const budget = PLAN_TIMES.find((item) => item.id === time)!.minutes;
  const reach = REACH_KM[travel][time] * 1000;
  let places = groupPlaces(
    locations.filter((item) => isCoursePlace(item) && distanceMeters(start, toLatLng(item)) <= reach),
    (item) => (isVisited?.(item) ? VISITED_WEIGHT : 1) * (avoid?.has(stopKey(item)) ? AVOID_WEIGHT : 1),
    contrast,
  );

  let route: Place[] = [];
  while (route.length < MAX_STOPS[time]) {
    const base = routeMinutes(start, route, travel);
    let pick: { route: Place[]; place: Place; value: number } | null = null;
    for (const place of places) {
      for (let at = 0; at <= route.length; at += 1) {
        const next = [...route.slice(0, at), place, ...route.slice(at)];
        if (travel === 'walk' && !isWalkable(start, next)) continue;
        const minutes = routeMinutes(start, next, travel);
        const value = place.score / Math.max(minutes - base, 1);
        if (minutes <= budget && (!pick || value > pick.value)) pick = { route: next, place, value };
      }
    }
    if (!pick) break;
    const { place } = pick;
    route = untangle(start, pick.route, travel);
    places = places.filter((item) => item !== place);
  }

  const minutes = routeMinutes(start, route, travel);
  const stay = route.reduce((sum, place) => sum + place.stay, 0);
  return { stops: route.map((place) => place.stop), minutes, travelMinutes: minutes - stay };
};

/** 이동 방법을 고르지 않았을 때: 걸어서도 시간을 알차게 쓸 수 있으면 걸어서, 아니면 차로. */
export const suggestTravel = (options: Omit<PlanOptions, 'travel'>): PlanTravel => {
  const budget = PLAN_TIMES.find((item) => item.id === options.time)!.minutes;
  const walk = planCourse({ ...options, travel: 'walk' });
  if (walk.stops.length >= MIN_PLAN_STOPS && walk.minutes >= budget * 0.6) return 'walk';
  return planCourse({ ...options, travel: 'car' }).stops.length > walk.stops.length ? 'car' : 'walk';
};

/** 197 → "약 3시간 20분" (10분 단위) */
export const formatMinutes = (minutes: number) => {
  const rounded = Math.max(10, Math.round(minutes / 10) * 10);
  const hours = Math.floor(rounded / 60);
  const rest = rounded % 60;
  if (hours === 0) return t('약 {minutes}분', { minutes: rest });
  return rest === 0
    ? t('약 {hours}시간', { hours })
    : t('약 {hours}시간 {minutes}분', { hours, minutes: rest });
};

/** 코스 이름: '종로구 반나절 코스'. 지역을 골랐으면 그 이름, 아니면 가장 많이 나온 시군구를 쓴다. */
export const planTitle = (stops: RoadStop[], time: PlanTime, region?: string) => {
  const counts = new Map<string, number>();
  stops.forEach((stop) => {
    const name = districtName(stop.city, stop.district).trim() || cityName(stop.city);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  });
  const [top] = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const label = PLAN_TIMES.find((item) => item.id === time)!.label;
  const place = region ?? top?.[0];
  return place ? t('{place} {time} 코스', { place, time: label }) : t('{time} 코스', { time: label });
};
