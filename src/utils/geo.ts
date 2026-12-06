export type LatLng = { latitude: number; longitude: number };

const EARTH_RADIUS_M = 6371000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** 두 좌표 사이의 거리(미터). 하버사인 공식. */
export const distanceMeters = (a: LatLng, b: LatLng) => {
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
};

/** 850 → "850m", 1234 → "1.2km", 23456 → "23km" */
export const formatDistance = (meters: number) => {
  if (meters < 1000) return `${Math.max(10, Math.round(meters / 10) * 10)}m`;
  if (meters < 10000) return `${(meters / 1000).toFixed(1)}km`;
  return `${Math.round(meters / 1000)}km`;
};

/** 반경(미터)이 화면에 다 들어오도록 지도 확대 정도를 정한다. */
export const regionForRadius = (center: LatLng, radiusMeters: number) => {
  const latDelta = ((radiusMeters * 2.2) / 111000);
  const lngDelta = latDelta / Math.max(0.2, Math.cos(toRad(center.latitude)));
  return { ...center, latitudeDelta: latDelta, longitudeDelta: lngDelta };
};

/** 대략 한국 안인지 (서버가 좌표를 거르는 범위와 같다: 위도 33~39, 경도 124~132) */
export const isInKorea = ({ latitude, longitude }: LatLng) =>
  latitude >= 33 && latitude <= 39 && longitude >= 124 && longitude <= 132;
