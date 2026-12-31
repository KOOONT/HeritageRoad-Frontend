import { findLookalike } from '../constants/lookalikes';
import { MISSION_IDS } from '../constants/missions';
import { PALACES } from '../constants/palaces';
import { MAX_NICKNAME } from '../constants/profile';
import { QUESTS } from '../constants/quests';
import { QUIZ_LENGTH } from '../constants/quiz';
import {
  MissionWeek,
  PalacesState,
  Profile,
  QuestDone,
  QuestProgress,
  QuestRecords,
  QuizDay,
  Road,
  RoadStop,
  SavedHeritage,
  Visit,
} from '../types';

const APP = 'heritage-road';
/** 파일의 모양을 바꾸면 올린다. 이보다 높은 파일은 새 버전의 앱에서 만든 것이다. */
const FORMAT = 1;

/** 백업 파일에 담는 기록 */
export interface Records {
  profile: Profile;
  visits: Visit[];
  saved: SavedHeritage[];
  roads: Road[];
  quests: QuestRecords;
  missions: Record<string, MissionWeek>;
  quiz: Record<string, QuizDay>;
  palaces: PalacesState['found'];
}
export interface Backup {
  createdAt: number;
  records: Records;
  /** 사진 파일 이름과 내용(JPEG, base64) */
  photos: Record<string, string>;
}
export type ParsedBackup = { result: 'ok'; backup: Backup } | { result: 'invalid' } | { result: 'newer' };

type Raw = Record<string, unknown>;

const MAX_TEXT = 200;
const PHOTO_NAME = /^[a-z0-9]{6,40}\.jpg$/;
/** base64로 쓴 JPEG의 첫 글자 */
const JPEG = '/9j/';

const isObject = (value: unknown): value is Raw => typeof value === 'object' && value !== null && !Array.isArray(value);
const list = (value: unknown): Raw[] => (Array.isArray(value) ? value.filter(isObject) : []);
const object = (value: unknown): Raw => (isObject(value) ? value : {});
const text = (value: unknown, max = MAX_TEXT) => (typeof value === 'string' ? value.slice(0, max) : '');
const isTime = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0;
const isIndex = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
const defined = <T>(value: T | null): value is T => value !== null;

const keyOf = (item: { kdcd: string; asno: string; ctcd: string }) => `${item.kdcd}-${item.asno}-${item.ctcd}`;
const uniqueBy = <T>(items: T[], key: (item: T) => string) =>
  [...new Map([...items].reverse().map((item) => [key(item), item])).values()].reverse();

/** 이름과 지역은 화면에 보여주고, 번호는 주소를 만드는 데 쓰므로 모양이 맞는 것만 받는다. */
const readPlace = (raw: Raw) => {
  const { kdcd, asno, ctcd } = raw;
  if (typeof kdcd !== 'string' || !/^\d{2}$/.test(kdcd)) return null;
  if (typeof asno !== 'string' || !/^\d{1,20}$/.test(asno)) return null;
  if (typeof ctcd !== 'string' || !/^[0-9A-Z]{2}$/.test(ctcd)) return null;
  const name = text(raw.name);
  if (!name) return null;
  return { kdcd, asno, ctcd, name, kind: text(raw.kind), city: text(raw.city), district: text(raw.district) };
};
const readImageUrl = (value: unknown) =>
  typeof value === 'string' && /^https?:\/\//.test(value) ? { imageUrl: value } : {};

const readVisit = (raw: Raw, photos: Record<string, string>): Visit | null => {
  const place = readPlace(raw);
  if (!place || !isTime(raw.visitedAt)) return null;
  const note = text(raw.note).trim();
  return {
    ...place,
    ...readImageUrl(raw.imageUrl),
    visitedAt: raw.visitedAt,
    ...(note ? { note } : {}),
    ...(typeof raw.photo === 'string' && photos[raw.photo] ? { photo: raw.photo } : {}),
  };
};

const readSaved = (raw: Raw): SavedHeritage | null => {
  const place = readPlace(raw);
  return place && isTime(raw.savedAt) ? { ...place, ...readImageUrl(raw.imageUrl), savedAt: raw.savedAt } : null;
};

const readStop = (raw: Raw): RoadStop | null => {
  const place = readPlace(raw);
  const { lat, lng } = raw;
  if (!place || typeof lat !== 'number' || typeof lng !== 'number') return null;
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { ...place, lat, lng } : null;
};

const readRoad = (raw: Raw): Road | null => {
  const stops = list(raw.stops).map(readStop).filter(defined);
  if (typeof raw.id !== 'string' || !/^[a-z0-9]{1,40}$/.test(raw.id) || stops.length === 0) return null;
  if (!isTime(raw.createdAt) || !isTime(raw.updatedAt)) return null;
  return { id: raw.id, title: text(raw.title), stops, createdAt: raw.createdAt, updatedAt: raw.updatedAt };
};

const readProgress = (raw: Raw, chapters: number): QuestProgress | null =>
  (raw.mode === 'walk' || raw.mode === 'home') && isIndex(raw.chapter, 0, chapters) && isIndex(raw.step, -1, 100)
    ? {
        mode: raw.mode,
        chapter: raw.chapter,
        step: raw.step,
        picks: Object.fromEntries(
          Object.entries(object(raw.picks)).filter((pick): pick is [string, number] => isIndex(pick[1], 0, 20)),
        ),
      }
    : null;

const readDone = (raw: Raw): QuestDone | null =>
  (raw.mode === 'walk' || raw.mode === 'home') && isIndex(raw.matched, 0, 100) && isTime(raw.completedAt)
    ? { mode: raw.mode, name: text(raw.name), matched: raw.matched, completedAt: raw.completedAt }
    : null;

const readQuests = (raw: Raw): QuestRecords => {
  const records: QuestRecords = { progress: {}, done: {} };
  QUESTS.forEach(({ id, chapters }) => {
    const progress = readProgress(object(object(raw.progress)[id]), chapters.length);
    const done = readDone(object(object(raw.done)[id]));
    if (progress) records.progress[id] = progress;
    if (done) records.done[id] = done;
  });
  return records;
};

const readMissions = (raw: Raw): Records['missions'] =>
  Object.fromEntries(
    Object.entries(raw)
      .filter(([week, record]) => /^\d{1,6}$/.test(week) && isObject(record))
      .map(([week, record]) => {
        const { viewed, done, name } = record as Raw;
        return [
          week,
          {
            viewed: Array.isArray(viewed) ? viewed.filter((key): key is string => typeof key === 'string') : [],
            done: MISSION_IDS.filter((id) => Array.isArray(done) && done.includes(id)),
            name: text(name),
          },
        ];
      }),
  );

const readQuiz = (raw: Raw): Records['quiz'] =>
  Object.fromEntries(
    Object.entries(raw).flatMap(([day, record]) => {
      const { picks, score } = object(record);
      const valid =
        /^\d{1,6}$/.test(day) &&
        Array.isArray(picks) &&
        picks.length <= QUIZ_LENGTH &&
        picks.every((pick) => isIndex(pick, 0, 9)) &&
        isIndex(score, 0, picks.length);
      return valid ? [[day, { picks: picks as number[], score: score as number }]] : [];
    }),
  );

const readPalaces = (raw: Raw): Records['palaces'] =>
  Object.fromEntries(
    PALACES.map(({ id, spots }) => {
      const found = raw[id];
      return [id, spots.map((spot) => spot.id).filter((spot) => Array.isArray(found) && found.includes(spot))] as const;
    }).filter(([, found]) => found.length > 0),
  );

const readProfile = (raw: Raw, photos: Record<string, string>): Profile => {
  const nickname = text(raw.nickname, MAX_NICKNAME).trim();
  const lookalike = findLookalike(text(raw.lookalike))?.id;
  return {
    ...(nickname ? { nickname } : {}),
    ...(typeof raw.picture === 'string' ? { picture: text(raw.picture, 40) } : {}),
    ...(lookalike ? { lookalike } : {}),
    ...(typeof raw.photo === 'string' && photos[raw.photo] ? { photo: raw.photo } : {}),
  };
};

/** 기록이 쓰고 있는 사진 파일 이름 */
export const photosOf = ({ profile, visits }: Pick<Records, 'profile' | 'visits'>) =>
  [profile.photo, ...visits.map((visit) => visit.photo)].filter((name): name is string => Boolean(name));

export const stringifyBackup = ({ createdAt, records, photos }: Backup) =>
  JSON.stringify({ app: APP, format: FORMAT, createdAt, ...records, photos });

/** 백업 파일을 읽는다. 다른 파일이나 망가진 항목이 앱에 들어오지 않게 모양이 맞는 것만 남긴다. */
export const parseBackup = (content: string): ParsedBackup => {
  let raw: unknown;
  try {
    raw = JSON.parse(content);
  } catch {
    return { result: 'invalid' };
  }
  if (!isObject(raw) || raw.app !== APP || typeof raw.format !== 'number') return { result: 'invalid' };
  if (raw.format > FORMAT) return { result: 'newer' };

  const photos = Object.fromEntries(
    Object.entries(object(raw.photos)).filter(
      (photo): photo is [string, string] =>
        PHOTO_NAME.test(photo[0]) && typeof photo[1] === 'string' && photo[1].startsWith(JPEG),
    ),
  );
  return {
    result: 'ok',
    backup: {
      createdAt: isTime(raw.createdAt) ? raw.createdAt : 0,
      photos,
      records: {
        profile: readProfile(object(raw.profile), photos),
        visits: uniqueBy(
          list(raw.visits)
            .map((visit) => readVisit(visit, photos))
            .filter(defined),
          keyOf,
        ),
        saved: uniqueBy(list(raw.saved).map(readSaved).filter(defined), keyOf),
        roads: uniqueBy(list(raw.roads).map(readRoad).filter(defined), (road) => road.id),
        quests: readQuests(object(raw.quests)),
        missions: readMissions(object(raw.missions)),
        quiz: readQuiz(object(raw.quiz)),
        palaces: readPalaces(object(raw.palaces)),
      },
    },
  };
};

const union = <T>(a: T[], b: T[]) => [...new Set([...a, ...b])];

/** 지금 기록에 백업을 합친다. 지금 기록은 지우지 않고, 없는 것과 비어 있는 것만 채운다. */
export const mergeRecords = (current: Records, backup: Records): Records => {
  const visits = new Map(backup.visits.map((visit) => [keyOf(visit), visit]));
  current.visits.forEach((visit) => {
    const old = visits.get(keyOf(visit));
    visits.set(
      keyOf(visit),
      old
        ? {
            ...visit,
            visitedAt: Math.min(visit.visitedAt, old.visitedAt),
            note: visit.note ?? old.note,
            photo: visit.photo ?? old.photo,
          }
        : visit,
    );
  });

  const roads = new Map(backup.roads.map((road) => [road.id, road]));
  current.roads.forEach((road) => {
    const old = roads.get(road.id);
    if (!old || old.updatedAt <= road.updatedAt) roads.set(road.id, road);
  });

  const missions = { ...backup.missions };
  Object.entries(current.missions).forEach(([week, record]) => {
    const old = missions[week];
    missions[week] = old
      ? { ...record, viewed: union(record.viewed, old.viewed), done: union(record.done, old.done) }
      : record;
  });

  const quiz = { ...backup.quiz };
  Object.entries(current.quiz).forEach(([day, record]) => {
    if (!quiz[day] || quiz[day].picks.length <= record.picks.length) quiz[day] = record;
  });

  const palaces = { ...backup.palaces };
  Object.entries(current.palaces).forEach(([id, found]) => {
    palaces[id] = union(found, palaces[id] ?? []);
  });

  // 이미 마친 이야기를 백업 때문에 '하는 중'으로 되돌리지 않는다.
  const progress = Object.fromEntries(
    Object.entries(backup.quests.progress).filter(([id]) => !current.quests.done[id]),
  );
  const hasAvatar = Boolean(current.profile.photo || current.profile.picture);

  return {
    profile: {
      nickname: current.profile.nickname ?? backup.profile.nickname,
      picture: hasAvatar ? current.profile.picture : backup.profile.picture,
      photo: hasAvatar ? current.profile.photo : backup.profile.photo,
      lookalike: current.profile.lookalike ?? backup.profile.lookalike,
    },
    visits: [...visits.values()].sort((a, b) => b.visitedAt - a.visitedAt),
    saved: uniqueBy([...current.saved, ...backup.saved], keyOf).sort((a, b) => b.savedAt - a.savedAt),
    roads: [...roads.values()].sort((a, b) => b.updatedAt - a.updatedAt),
    quests: {
      progress: { ...progress, ...current.quests.progress },
      done: { ...backup.quests.done, ...current.quests.done },
    },
    missions,
    quiz,
    palaces,
  };
};
