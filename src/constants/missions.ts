import { HeritageLocation } from '../types';
import { localize } from '../i18n';

/** 이번 주 미션의 주제. 좌표 목록의 이름과 종목으로 장소를 고른다. */
export type MissionTheme = {
  id: string;
  /** 도장과 짧은 문구에 쓰는 이름 */
  name: string;
  title: string;
  about: string;
  /** 살펴볼 때 눈여겨볼 것 */
  look: string;
  kinds: string[];
  match: RegExp;
  exclude?: RegExp;
};

/**
 * 2027년 1월 11일 주. 자연유산 주제 여섯 개는 이때부터 차례로 나오고, 그 뒤로 모든 주제가 돌아간다.
 * 업데이트한 주에 하고 있던 미션이 바뀌지 않게, 그 전에는 처음 열한 개만 쓴다.
 */
const NATURE_SINCE = 2976;
const THEMES_BEFORE_NATURE = 11;

// 순서가 곧 매주 나오는 순서다. 중간에 끼워 넣으면 그 주 주제가 바뀌므로 새 주제는 맨 뒤에 붙인다.
export const MISSION_THEMES: MissionTheme[] = localize(
  [
    {
      id: 'pagoda',
      name: '돌탑',
      title: '돌탑 3곳 비교하기',
      about: '우리나라에는 나무나 벽돌보다 돌로 쌓은 탑이 많이 남아 있어요.',
      look: '지붕처럼 생긴 돌이 몇 겹인지 세어 보세요. 그 수가 탑의 층수예요.',
      kinds: ['11', '12'],
      match: /석탑$/,
    },
    {
      id: 'fortress',
      name: '산성과 읍성',
      title: '성곽 3곳 둘러보기',
      about: '산성은 산에 쌓은 성이고, 읍성은 고을을 둘러싼 성이에요.',
      look: '돌로 쌓았는지 흙으로 쌓았는지 비교해 보세요.',
      kinds: ['13'],
      match: /(산성|읍성|토성)$/,
    },
    {
      id: 'bell',
      name: '범종',
      title: '옛 종 3개 만나기',
      about: '절에서 시간을 알리거나 사람을 모을 때 치던 종이에요.',
      look: '종을 매다는 고리에 어떤 동물이 있는지 찾아보세요. 용이 많아요.',
      kinds: ['11', '12'],
      match: /동종|범종|신종/,
      exclude: /범종루|범종각/,
    },
    {
      id: 'tomb',
      name: '옛 무덤',
      title: '왕릉과 고분 3곳 살펴보기',
      about: '왕의 무덤은 왕릉이라고 불러요. 누구의 무덤인지 모르는 옛 무덤은 고분이라고 해요.',
      look: '무덤이 하나인지, 여러 기가 모여 있는지 살펴보세요.',
      kinds: ['13'],
      match: /고분|왕릉|왕후릉|릉$/,
    },
    {
      id: 'hall',
      name: '절의 큰 법당',
      title: '오래된 법당 3곳 비교하기',
      about: '대웅전에는 석가모니불을, 극락전에는 아미타불을 주로 모셔요.',
      look: '지붕 모양을 비교해 보세요. 책을 엎어 놓은 듯한 지붕이 맞배지붕이에요.',
      kinds: ['11', '12'],
      match: /(대웅전|극락전|무량수전|대적광전|대웅보전|극락보전)$/,
    },
    {
      id: 'cliff-buddha',
      name: '마애불',
      title: '바위에 새긴 부처 3곳 찾기',
      about: '절벽이나 큰 바위에 새긴 불상을 마애불이라고 해요.',
      look: '서 있는지 앉아 있는지, 표정은 어떤지 비교해 보세요.',
      kinds: ['11', '12'],
      match: /마애/,
      exclude: /탁본|일괄/,
    },
    {
      id: 'lantern',
      name: '석등',
      title: '돌로 만든 등 3개 찾기',
      about: '절 마당 같은 곳에 세워 불을 밝히던 돌 등이에요.',
      look: '불을 넣는 칸과, 그것을 받치는 기둥의 모양을 살펴보세요.',
      kinds: ['11', '12'],
      match: /석등$/,
    },
    {
      id: 'school',
      name: '향교와 서원',
      title: '옛 학교 3곳 둘러보기',
      about: '향교는 나라에서 세운 지방 학교이고, 서원은 선비들이 세운 학교예요.',
      look: '공부하던 곳인지, 옛 스승에게 제사를 지내던 곳인지 소개 글에서 찾아보세요.',
      kinds: ['12', '13'],
      match: /향교|서원/,
      exclude: / 필 |책판|문적|일괄|고문서|목판/,
    },
    {
      id: 'temple-site',
      name: '절터',
      title: '사라진 절의 터 3곳 찾기',
      about: '절은 사라지고 터만 남은 곳이에요. 이름 끝의 ‘사지’는 절이 있던 터라는 뜻이에요.',
      look: '지금 무엇이 남아 있는지 소개 글에서 찾아보세요.',
      kinds: ['13'],
      match: /사지$/,
    },
    {
      id: 'stupa',
      name: '승탑과 탑비',
      title: '스님을 기리는 돌 3개 찾기',
      about: '승탑은 스님의 사리를 모신 탑이고, 탑비는 그 스님의 삶을 새긴 비석이에요.',
      look: '비석을 받친 거북 모양 돌이나, 탑에 새긴 무늬를 찾아보세요.',
      kinds: ['11', '12'],
      match: /(승탑|탑비)$/,
    },
    {
      id: 'flagpole',
      name: '당간지주',
      title: '절의 깃대 자리 3곳 찾기',
      about: '당간은 절에서 깃발을 달던 긴 장대이고, 당간지주는 그 장대를 붙잡아 주던 돌기둥이에요.',
      look: '장대가 남아 있는지, 돌기둥만 남아 있는지 살펴보세요.',
      kinds: ['11', '12'],
      match: /당간/,
    },
    {
      id: 'old-tree',
      name: '오래된 나무',
      title: '오래된 나무 3그루 만나기',
      about: '오래 살았거나 특별한 이야기가 있는 나무는 천연기념물로 지정해 보호해요.',
      look: '몇 살쯤 됐는지, 전해 오는 이야기가 있는지 소개 글에서 찾아보세요.',
      kinds: ['16'],
      match: /(나무|백송|왕버들|반송|곰솔)(\(.*\))?$/,
    },
    {
      id: 'valley',
      name: '계곡과 폭포',
      title: '이름난 계곡과 폭포 3곳 보기',
      about: '경치가 뛰어난 곳은 명승으로 지정해 보호해요.',
      look: '바위와 물길에 옛사람이 붙인 이름이 있는지 찾아보세요.',
      kinds: ['15'],
      match: /계곡|폭포|구곡/,
    },
    {
      id: 'dinosaur',
      name: '공룡 화석',
      title: '공룡이 남긴 흔적 3곳 찾기',
      about: '우리나라 남해안에는 공룡 발자국과 알 화석이 많이 남아 있어요.',
      look: '발자국인지 알인지, 어떤 공룡이 남긴 것인지 찾아보세요.',
      kinds: ['16'],
      match: /공룡/,
    },
    {
      id: 'garden',
      name: '옛 정원',
      title: '옛 정원 3곳 둘러보기',
      about: '자연을 그대로 살려 꾸민 옛 정원을 원림이라고 해요.',
      look: '정자가 어디에 있고, 그 앞으로 무엇이 보이는지 사진에서 찾아보세요.',
      kinds: ['15'],
      match: /원림$/,
    },
    {
      id: 'cave',
      name: '동굴',
      title: '땅속 동굴 3곳 살펴보기',
      about: '석회암이 물에 녹아 생긴 동굴도 있고, 용암이 흐르며 만든 동굴도 있어요.',
      look: '어떻게 생긴 동굴인지, 안에 어떤 모양이 있는지 찾아보세요.',
      kinds: ['16'],
      match: /굴$/,
    },
    {
      id: 'forest',
      name: '오래된 숲',
      title: '오래된 숲 3곳 둘러보기',
      about: '저절로 자란 숲도 있고, 바람이나 물을 막으려고 사람이 가꾼 숲도 있어요.',
      look: '어떤 나무가 모여 있는지, 누가 왜 가꾸었는지 찾아보세요.',
      kinds: ['16'],
      match: /(숲|수림)$/,
    },
  ],
  ['name'],
);

/** 그 주의 주제. week는 utils/missions의 weekOfDay */
export const themeOfWeek = (week: number) =>
  week < NATURE_SINCE
    ? MISSION_THEMES[week % THEMES_BEFORE_NATURE]
    : MISSION_THEMES[(week - NATURE_SINCE + THEMES_BEFORE_NATURE) % MISSION_THEMES.length];

/** 이번 주 지역. 국가유산이 너무 적은 대전·세종은 뺀다. 값은 PROVINCES의 code. */
export const MISSION_PROVINCES = ['34', '37', '31', '35', '11', '38', '33', '36', '32', '22', '21', '23', '50', '26'];

/** 미션 하나에 필요한 수 */
export const MISSION_GOALS = { look: 3, save: 3, stamp: 1 } as const;
export type MissionId = keyof typeof MISSION_GOALS;
export const MISSION_IDS: MissionId[] = ['look', 'save', 'stamp'];
/** 이만큼 마치면 주간 도장을 받는다. 밖에 나가지 못한 주에도 받을 수 있게 둘로 둔다. */
export const STAMP_MISSIONS = 2;

export const matchesTheme = (theme: MissionTheme, item: Pick<HeritageLocation, 'kdcd' | 'name'>) =>
  theme.kinds.includes(item.kdcd) && theme.match.test(item.name) && !theme.exclude?.test(item.name);
