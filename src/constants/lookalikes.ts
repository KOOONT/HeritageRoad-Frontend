import { localize } from '../i18n';
import { PictureId } from './profile';

/**
 * 닮은꼴 국보. 아홉 질문에 답하면 세 가지 성향이 정해지고, 그 조합마다 국보가 하나씩 있다.
 * 재미로 하는 테스트이고, 국보에 대한 말(fact)은 국가유산청 해설로 확인한 내용만 쓴다.
 */
export type Trait =
  /** 힘을 얻는 곳: 여럿이 함께(true), 혼자 조용히(false) */
  | 'together'
  /** 먼저 보는 것: 마음(true), 까닭(false) */
  | 'heart'
  /** 움직이는 방식: 끌리는 대로(true), 차근차근(false) */
  | 'free';
export type Traits = Record<Trait, boolean>;

export const TRAITS: Trait[] = ['together', 'heart', 'free'];

export interface LookalikeQuestion {
  trait: Trait;
  title: string;
  choices: { label: string; value: boolean }[];
}

export interface Lookalike {
  id: string;
  traits: Traits;
  picture: PictureId;
  /** 짧게 부르는 이름 */
  name: string;
  title: string;
  words: string[];
  text: string[];
  fact: string;
  photo: string;
  stop: { kdcd: string; asno: string; ctcd: string; name: string; kind: string; city: string; district: string };
}

/** 성향마다 세 문제라서 비기는 일이 없다. */
export const LOOKALIKE_QUESTIONS: LookalikeQuestion[] = localize([
  {
    trait: 'together',
    title: '쉬는 날 아침, 더 끌리는 계획은?',
    choices: [
      { label: '친구들과 떠들썩한 나들이', value: true },
      { label: '나 혼자 느긋한 산책', value: false },
    ],
  },
  {
    trait: 'heart',
    title: '오래된 탑 앞에 섰어요. 먼저 드는 생각은?',
    choices: [
      { label: '이 높은 탑을 어떻게 쌓았을까?', value: false },
      { label: '누가 어떤 마음으로 쌓았을까?', value: true },
    ],
  },
  {
    trait: 'free',
    title: '여행 가방을 쌀 때 나는?',
    choices: [
      { label: '며칠 전부터 목록을 적어 챙겨요', value: false },
      { label: '전날 밤에 생각나는 대로 넣어요', value: true },
    ],
  },
  {
    trait: 'together',
    title: '박물관에서 나는?',
    choices: [
      { label: '혼자 내 속도로 조용히 봐요', value: false },
      { label: '같이 보며 이야기를 나눠요', value: true },
    ],
  },
  {
    trait: 'heart',
    title: '친구가 속상한 일을 털어놓았어요',
    choices: [
      { label: '많이 속상했겠다며 마음부터 알아줘요', value: true },
      { label: '어떻게 풀면 좋을지 같이 찾아봐요', value: false },
    ],
  },
  {
    trait: 'free',
    title: '가려던 식당이 문을 닫았어요',
    choices: [
      { label: '발길 닿는 대로 새 골목을 걸어 봐요', value: true },
      { label: '미리 찾아 둔 다른 식당으로 가요', value: false },
    ],
  },
  {
    trait: 'together',
    title: '신라로 하루 여행을 떠난다면?',
    choices: [
      { label: '북적이는 시장에서 사람들과 어울려요', value: true },
      { label: '조용한 언덕에서 밤하늘을 봐요', value: false },
    ],
  },
  {
    trait: 'heart',
    title: '선물을 고를 때 더 마음이 가는 것은?',
    choices: [
      { label: '오래 두고 쓸 수 있는 꼭 필요한 것', value: false },
      { label: '함께한 추억이 떠오르는 것', value: true },
    ],
  },
  {
    trait: 'free',
    title: '도자기를 빚는다면?',
    choices: [
      { label: '본보기를 보며 정성껏 똑같이 빚어요', value: false },
      { label: '세상에 하나뿐인 모양을 만들어요', value: true },
    ],
  },
]);

const PHOTOS = 'http://www.khs.go.kr/unisearch/images/national_treasure';

export const LOOKALIKES: Lookalike[] = localize(
  [
    {
      id: 'cheomseongdae',
      traits: { together: false, heart: false, free: false },
      picture: 'cheomseongdae',
      name: '첨성대',
      title: '조용히 살피는 관찰자',
      words: ['차분함', '꼼꼼함', '궁금증'],
      text: [
        '서두르지 않고 오래 지켜보는 사람이에요. 남들이 지나친 작은 변화도 먼저 알아채요.',
        '말수는 적어도 한마디가 정확해서, 중요한 일이 생기면 다들 당신에게 물어봐요.',
      ],
      fact: '첨성대는 돌을 27단으로 차곡차곡 쌓아 하늘을 살피던 곳이에요. 한 단씩 쌓아 올려 별을 보는 모습이 당신과 닮았어요.',
      photo: `${PHOTOS}/1612759.jpg`,
      stop: {
        kdcd: '11',
        asno: '0000310000000',
        ctcd: '37',
        name: '경주 첨성대',
        kind: '국보',
        city: '경북',
        district: '경주시',
      },
    },
    {
      id: 'celadon',
      traits: { together: false, heart: false, free: true },
      picture: 'celadon',
      name: '청자 매병',
      title: '틀을 넘는 상상가',
      words: ['상상력', '호기심', '나만의 멋'],
      text: [
        '혼자 있을 때 머릿속이 가장 바쁜 사람이에요. 엉뚱한 질문에서 새로운 생각을 길어 올려요.',
        '정해진 답보다 다른 길이 궁금해서, 좋아하는 일에는 시간 가는 줄 모르고 빠져들어요.',
      ],
      fact: '이 청자에는 동그라미 안에서 날아오르는 학과 밖에서 내려오는 학이 함께 있어요. 틀 안에만 머물지 않는 학들이 당신과 닮았어요.',
      photo: `${PHOTOS}/1611467.jpg`,
      stop: {
        kdcd: '11',
        asno: '0000680000000',
        ctcd: '11',
        name: '청자 상감운학문 매병',
        kind: '국보',
        city: '서울',
        district: '성북구',
      },
    },
    {
      id: 'bell',
      traits: { together: false, heart: true, free: false },
      picture: 'bell',
      name: '성덕대왕신종',
      title: '울림이 깊은 사람',
      words: ['진심', '배려', '한결같음'],
      text: [
        '크게 드러내지 않아도 마음이 깊은 사람이에요. 천천히 건넨 말이 오래 남아요.',
        '한번 마음먹은 일은 끝까지 지켜서, 가까운 사람일수록 당신을 믿어요.',
      ],
      fact: '이 종은 경덕왕이 아버지를 기리며 만들기 시작해, 아들 혜공왕이 771년에 완성했어요. 대를 이어 마음을 지킨 종이 당신과 닮았어요.',
      photo: `${PHOTOS}/1612744.jpg`,
      stop: {
        kdcd: '11',
        asno: '0000290000000',
        ctcd: '37',
        name: '성덕대왕신종',
        kind: '국보',
        city: '경북',
        district: '경주시',
      },
    },
    {
      id: 'moon-jar',
      traits: { together: false, heart: true, free: true },
      picture: 'moon-jar',
      name: '달항아리',
      title: '있는 그대로 넉넉한 사람',
      words: ['편안함', '너그러움', '느긋함'],
      text: [
        '곁에 있으면 마음이 편해지는 사람이에요. 조금 모자라도 괜찮다고 말해 줄 줄 알아요.',
        '꾸미지 않아도 멋이 나고, 마음이 가는 대로 하루를 보낼 때 가장 당신다워요.',
      ],
      fact: '달항아리는 위와 아래를 따로 빚어 붙여서 완전히 둥글지 않아요. 조금 비뚤어서 더 아름다운 모습이 당신과 닮았어요.',
      photo: `${PHOTOS}/2279477.jpg`,
      stop: {
        kdcd: '11',
        asno: '0003100000000',
        ctcd: '11',
        name: '백자 달항아리(2007-2)',
        kind: '국보',
        city: '서울',
        district: '종로구',
      },
    },
    {
      id: 'sungnyemun',
      traits: { together: true, heart: false, free: false },
      picture: 'gate',
      name: '숭례문',
      title: '모두가 기대는 든든한 문',
      words: ['책임감', '듬직함', '끈기'],
      text: [
        '앞에 서면 다들 마음을 놓는 사람이에요. 할 일을 정리하고 사람들을 이끄는 데 익숙해요.',
        '어려운 일이 있어도 차근차근 다시 일으켜 세우는 힘이 있어요.',
      ],
      fact: '숭례문은 한양도성의 정문이에요. 2008년 불에 크게 다쳤지만 5년 넘게 고쳐 2013년에 다시 문을 열었어요. 다시 일어선 문이 당신과 닮았어요.',
      photo: `${PHOTOS}/2685609.jpg`,
      stop: {
        kdcd: '11',
        asno: '0000010000000',
        ctcd: '11',
        name: '서울 숭례문',
        kind: '국보',
        city: '서울',
        district: '중구',
      },
    },
    {
      id: 'hunminjeongeum',
      traits: { together: true, heart: false, free: true },
      picture: 'book',
      name: '훈민정음',
      title: '세상을 바꾸는 발명가',
      words: ['아이디어', '도전', '나눔'],
      text: [
        '불편한 것을 보면 더 좋은 방법을 떠올리는 사람이에요. 새로운 일을 시작할 때 눈이 반짝여요.',
        '좋은 생각을 혼자 갖지 않고 쉽게 풀어서 모두와 나눠요.',
      ],
      fact: '이 책은 세종이 새로 만든 글자를 어떻게 만들고 쓰는지 풀어 준 해설서예요. 새것을 만들고 친절하게 알려 주는 모습이 당신과 닮았어요.',
      photo: `${PHOTOS}/1611468.jpg`,
      stop: {
        kdcd: '11',
        asno: '0000700000000',
        ctcd: '11',
        name: '훈민정음',
        kind: '국보',
        city: '서울',
        district: '성북구',
      },
    },
    {
      id: 'tripitaka',
      traits: { together: true, heart: true, free: false },
      picture: 'woodblock',
      name: '팔만대장경',
      title: '마음을 모으는 사람',
      words: ['정성', '협동', '꾸준함'],
      text: [
        '여럿이 함께할 때 더 큰 힘을 내는 사람이에요. 뒤처지는 사람이 없는지 먼저 살펴요.',
        '작은 일도 정성껏 쌓아서, 어느새 누구도 못 할 큰일을 해내요.',
      ],
      fact: '팔만대장경은 나라가 어려울 때 많은 사람이 마음을 모아 새긴 8만여 장의 나무판이에요. 한 글자씩 쌓은 정성이 당신과 닮았어요.',
      photo: `${PHOTOS}/1612968.jpg`,
      stop: {
        kdcd: '11',
        asno: '0000320000000',
        ctcd: '38',
        name: '합천 해인사 대장경판',
        kind: '국보',
        city: '경남',
        district: '합천군',
      },
    },
    {
      id: 'dabotap',
      traits: { together: true, heart: true, free: true },
      picture: 'dabotap',
      name: '다보탑',
      title: '어디서나 빛나는 개성파',
      words: ['밝은 기운', '표현력', '개성'],
      text: [
        '나타나면 분위기가 환해지는 사람이에요. 기쁜 일도 슬픈 일도 온 마음으로 함께해요.',
        '남과 똑같은 것은 재미없어서, 무엇을 해도 당신만의 색이 묻어나요.',
      ],
      fact: '다보탑은 네모와 팔각형, 동그라미가 한 탑에 어우러져서 몇 층인지 세기도 어려워요. 다른 탑과 닮지 않은 모습이 당신과 닮았어요.',
      photo: `${PHOTOS}/1612673.jpg`,
      stop: {
        kdcd: '11',
        asno: '0000200000000',
        ctcd: '37',
        name: '경주 불국사 다보탑',
        kind: '국보',
        city: '경북',
        district: '경주시',
      },
    },
  ],
  ['stop'],
);

/** 성향이 몇 개 같은지에 따른 두 사람 사이. 순서가 같은 성향의 수다. */
export const PAIR_TITLES: string[] = localize([
  '정반대라서 더 재미있는 사이',
  '서로를 채워 주는 사이',
  '말이 잘 통하는 사이',
  '거울을 보는 것 같은 사이',
]);

/** 성향마다 두 사람이 같을 때(yes, no)와 다를 때(differ) 하는 말 */
export const PAIR_TEXTS: Record<Trait, { yes: string; no: string; differ: string }> = localize({
  together: {
    yes: '둘 다 여럿이 어울릴 때 힘이 나요. 같이 나서면 금세 떠들썩해져요.',
    no: '둘 다 조용한 시간을 좋아해요. 말없이 나란히 걸어도 편해요.',
    differ: '한 사람은 함께일 때, 한 사람은 혼자일 때 힘이 나요. 같이 놀고 따로 쉬면 딱 좋아요.',
  },
  heart: {
    yes: '둘 다 마음을 먼저 봐요. 옛이야기를 듣다가 같이 뭉클해질 거예요.',
    no: '둘 다 까닭이 궁금해요. 안내판 앞에서 한참 서 있을 거예요.',
    differ: '한 사람은 까닭을, 한 사람은 마음을 먼저 봐요. 같은 곳에서도 서로 다른 것을 찾아내요.',
  },
  free: {
    yes: '둘 다 끌리는 대로 움직여요. 길을 잃어도 재미있는 여행이 돼요.',
    no: '둘 다 미리 챙겨요. 여행 계획에 빈틈이 없을 거예요.',
    differ: '한 사람은 계획을, 한 사람은 뜻밖의 재미를 맡아요. 둘이 가면 든든하고 즐거워요.',
  },
});

export const findLookalike = (id?: string) => LOOKALIKES.find((item) => item.id === id);
