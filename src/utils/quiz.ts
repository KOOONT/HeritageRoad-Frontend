import treasures from '../data/quiz.json';
import { ERAS } from '../constants/eras';
import { QUIZ_LENGTH } from '../constants/quiz';
import { heritageName } from '../i18n/heritage';
import { formatRegion } from './region';
import { hash } from './todayHeritage';

/** 퀴즈에 내는 국보. scripts/quiz/build.py로 만든다. */
export type QuizTreasure = {
  asno: string;
  ctcd: string;
  name: string;
  city: string;
  district: string;
  /** 탑, 불상, 청자처럼 비슷한 국보를 묶은 이름. 헷갈릴 만한 보기를 고를 때 쓴다. */
  group: string;
  image: string;
  /** 시대가 하나로 분명할 때만 있다. ERAS의 id */
  era?: string;
  /** 처음 세운 곳에 그대로 있어서 지역을 물어볼 수 있는 건물과 탑 */
  place?: boolean;
};

export type QuizKind = 'name' | 'era' | 'place';
export type QuizQuestion = {
  kind: QuizKind;
  item: QuizTreasure;
  choices: string[];
  /** 정답의 순서(0부터) */
  answer: number;
};

const TREASURES = treasures as QuizTreasure[];
const CHOICES = 3;
const KINDS: QuizKind[] = ['name', 'place', 'name', 'era', 'name'];
/** 이름에 있는 곳이 들어 있어서, 같은 종류끼리 놓아도 이름으로 구분되는 것 */
const NAMED_BY_PLACE = ['탑', '불전', '석등', '교량', '궁궐', '누정', '관아'];
const QUIZ_ERAS = ['three-kingdoms', 'unified-silla', 'goryeo', 'joseon'];

/** seed마다 다른 순서로 섞는다. 같은 seed면 어느 휴대폰에서나 같다. */
const shuffle = <T>(items: T[], seed: string, key: (item: T) => string) =>
  items
    .map((item) => ({ item, order: hash(`${key(item)}|${seed}|${key(item)}`) }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);

/** 국보마다 묻는 것을 하나로 정해 둔다. 나눠 두면 같은 국보가 며칠 만에 다시 나오지 않는다. */
const splitByKind = (): Record<QuizKind, QuizTreasure[]> => {
  const rest = shuffle(TREASURES, 'quiz', ({ asno }) => asno);
  // 세 가지 문제가 모두 비슷한 날수 만에 한 바퀴 돌도록 나눈다.
  const days = Math.floor(TREASURES.length / KINDS.length);
  const take = (test: (item: QuizTreasure) => boolean) => {
    const taken = rest.filter(test).slice(0, days);
    taken.forEach((item) => rest.splice(rest.indexOf(item), 1));
    return taken;
  };
  const place = take((item) => !!item.place);
  const era = take((item) => !!item.era && !item.place);
  return { place, era, name: rest };
};
const pools = splitByKind();
const REGIONS = TREASURES.filter(({ place }) => place);

export const treasureName = ({ asno, name }: QuizTreasure) => heritageName({ kdcd: '11', asno, name });
/** 상세 화면과 목록에 넘기는 모양 */
export const treasurePlace = ({ asno, ctcd, name, city, district }: QuizTreasure) => ({
  kdcd: '11',
  asno,
  ctcd,
  name,
  kind: '국보',
  city,
  district,
});
export const treasureImage = ({ image }: QuizTreasure) => `http://www.khs.go.kr/unisearch/images/${image}`;
export const treasureEra = ({ era }: QuizTreasure) => ERAS.find(({ id }) => id === era)?.name;
export const treasureRegion = ({ city, district }: QuizTreasure) => formatRegion(city, district);

/** '금동미륵보살반가사유상(1962-1)' → '금동미륵보살반가사유상' */
const plainName = (name: string) => name.replace(/\([^)]*\)/g, '').trim();
const lastWord = (name: string) => plainName(name).split(' ').pop();

/** 사진만 보고는 가릴 수 없는 사이인지. '천마총 금관'과 '황남대총 북분 금관' */
const looksAlike = (a: QuizTreasure, b: QuizTreasure) =>
  plainName(a.name) === plainName(b.name) ||
  (!NAMED_BY_PLACE.includes(a.group) && lastWord(a.name) === lastWord(b.name));

const otherNames = (item: QuizTreasure, seed: string) => {
  const others = shuffle(
    TREASURES.filter((other) => other.asno !== item.asno && !looksAlike(item, other)),
    seed,
    ({ asno }) => asno,
  );
  return [
    ...others.filter(({ group }) => group === item.group),
    ...others.filter(({ group }) => group !== item.group),
  ].map(treasureName);
};

const otherRegions = (item: QuizTreasure, seed: string) =>
  shuffle(
    REGIONS.filter(({ city }) => city !== item.city),
    seed,
    ({ asno }) => asno,
  ).map(treasureRegion);

const makeQuestion = (kind: QuizKind, item: QuizTreasure, seed: string): QuizQuestion => {
  if (kind === 'era') {
    // 시대는 섞지 않고 오래된 것부터 놓는다.
    const choices = QUIZ_ERAS.map((id) => ERAS.find((era) => era.id === id)!.name);
    return { kind, item, choices, answer: QUIZ_ERAS.indexOf(item.era!) };
  }
  const right = kind === 'name' ? treasureName(item) : treasureRegion(item);
  const others = kind === 'name' ? otherNames(item, seed) : otherRegions(item, seed);
  const wrong = [...new Set(others)].filter((label) => label !== right).slice(0, CHOICES - 1);
  const choices = shuffle([right, ...wrong], seed, (label) => label);
  return { kind, item, choices, answer: choices.indexOf(right) };
};

/** 그날의 문제. 모든 휴대폰에서 같다. */
export const quizOfDay = (day: number): QuizQuestion[] =>
  KINDS.slice(0, QUIZ_LENGTH).map((kind, index) => {
    const pool = pools[kind];
    const perDay = KINDS.filter((one) => one === kind).length;
    const order = KINDS.slice(0, index).filter((one) => one === kind).length;
    return makeQuestion(kind, pool[(day * perDay + order) % pool.length], String(day));
  });
