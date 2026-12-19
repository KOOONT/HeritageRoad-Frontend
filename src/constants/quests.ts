import { RoadStop } from '../types';
import { StoryBasis } from './stories';

/**
 * 이야기 속으로. 주인공이 되어 장소를 차례로 찾아가며 미션을 푼다.
 * 주인공이 고르는 말과 그 반응(reply)에는 상상을 더했지만, 풀이(explain)에는
 * 국가유산청 설명과 sources에 적은 자료로 확인한 내용만 쓰고 기록과 설화를 나눠서 표시한다.
 */
export type QuestStep =
  | { kind: 'scene'; photo: string; title: string; text: string[]; basis: StoryBasis }
  | {
      kind: 'quiz';
      /** 직접 보고 푸는 미션. 걸으며 할 때는 사진을 먼저 보여주지 않는다. */
      onSite?: boolean;
      photo?: string;
      title: string;
      text?: string[];
      choices: string[];
      /** 정답의 순서(0부터) */
      answer: number;
      hint: string;
      explain: string[];
      basis: StoryBasis;
    }
  | {
      kind: 'choice';
      title: string;
      text: string[];
      /** 정답은 없다. 고른 뒤에 실제 주인공의 선택을 알려준다. */
      choices: { label: string; reply: string }[];
      /** 실제 주인공이 한 선택의 순서(0부터) */
      history: number;
      explain: string[];
      basis: StoryBasis;
    };

export interface QuestChapter {
  title: string;
  /** 좌표 목록을 받지 못해도 걸을 수 있게 장소를 함께 적어 둔다. 값은 서버의 좌표 목록과 같다. */
  stop: RoadStop;
  photo: string;
  /** 이곳으로 가는 길에 알아 둘 점 */
  travelNote?: string;
  steps: QuestStep[];
}

export interface Quest {
  id: string;
  /** 같은 주인공의 숨은 이야기 */
  storyId: string;
  title: string;
  /** 첫 장의 "당신은 ○○입니다" */
  role: string;
  hook: string;
  region: string;
  cover: string;
  chapters: QuestChapter[];
  ending: {
    title: string;
    text: string[];
    /** 기념 도장에 새길 이름 */
    names: string[];
  };
  sources: string[];
}

/** 국가유산청 사진 */
const khs = (path: string) => `http://www.khs.go.kr/unisearch/images/${path}`;

export const QUESTS: Quest[] = [
  {
    id: 'seondeok',
    storyId: 'seondeok',
    title: '선덕여왕의 길',
    role: '신라의 첫 여왕',
    hook: '하늘을 읽고, 수수께끼를 풀고, 나라의 운명을 정해 보세요.',
    region: '경주',
    cover: khs('national_treasure/2021032415274701.JPG'),
    chapters: [
      {
        title: '하늘을 읽는 탑',
        stop: {
          kdcd: '11',
          asno: '0000310000000',
          ctcd: '37',
          name: '경주 첨성대',
          kind: '국보',
          city: '경북',
          district: '경주시',
          lat: 35.834696,
          lng: 129.218994,
        },
        photo: khs('national_treasure/1612759.jpg'),
        steps: [
          {
            kind: 'scene',
            photo: khs('national_treasure/2021032415274702.JPG'),
            title: '당신은 이제 왕이에요',
            text: [
              '632년, 아버지 진평왕의 뒤를 이어 당신이 왕위에 올랐어요. 신라에서 여자가 왕이 된 건 처음이에요.',
              '하늘을 보면 농사지을 때를 알고, 나라에 닥칠 좋은 일과 나쁜 일도 점칠 수 있다고 믿던 시절이에요. 그래서 하늘을 살필 탑, 첨성대를 세웠어요.',
            ],
            basis: 'record',
          },
          {
            kind: 'quiz',
            title: '문이 없는 탑, 어떻게 들어갈까요?',
            text: ['별을 보러 온 신하가 탑 앞에서 난처해해요. 한 바퀴를 돌아도 땅에는 문이 없거든요.'],
            choices: ['땅 밑으로 굴을 판다', '창에 사다리를 걸친다', '꼭대기에서 밧줄을 내린다'],
            answer: 1,
            hint: '탑의 가운데쯤을 올려다보세요.',
            explain: [
              '바깥에 사다리를 놓고 창으로 들어간 다음, 안에서 다시 사다리를 타고 꼭대기까지 올라간 것으로 보여요.',
              '창 아래쪽은 막돌로 채워져 있고, 위쪽은 비어 있어요.',
            ],
            basis: 'record',
          },
          {
            kind: 'quiz',
            onSite: true,
            photo: khs('national_treasure/1612761.jpg'),
            title: '맨 위의 돌은 어떤 글자 모양일까요?',
            text: ['긴 돌들을 서로 엇갈리게 맞물려 놓았어요. 하늘에서 내려다본다고 상상해 보세요.'],
            choices: ['열 십(十)', '우물 정(井)', '날 일(日)'],
            answer: 1,
            hint: '돌 네 개가 두 개씩 나란히 놓여 있어요.',
            explain: [
              '우물 정(井) 자 모양이에요.',
              '아래의 둥근 몸통은 돌을 27단으로 쌓았어요. 시간이 있다면 한 단씩 세어 보세요.',
            ],
            basis: 'record',
          },
        ],
      },
      {
        title: '향기 없는 꽃',
        stop: {
          kdcd: '11',
          asno: '0000300000000',
          ctcd: '37',
          name: '경주 분황사 모전석탑',
          kind: '국보',
          city: '경북',
          district: '경주시',
          lat: 35.840562,
          lng: 129.233642,
        },
        photo: khs('national_treasure/1612752.jpg'),
        travelNote: '절이 문을 여는 시간을 미리 확인해 주세요.',
        steps: [
          {
            kind: 'scene',
            photo: khs('national_treasure/1612752.jpg'),
            title: '바다를 건너온 선물',
            text: [
              '왕이 되고 2년 뒤, 당신은 이곳에 분황사를 열었어요.',
              '어느 날 당나라 황제가 모란꽃 그림을 보내왔어요. 붉은색, 자주색, 흰색 모란이었고 씨앗 석 되도 함께였어요. 그림을 보던 당신은 이상한 점을 알아차렸어요.',
            ],
            basis: 'legend',
          },
          {
            kind: 'quiz',
            title: '꽃 그림에 무엇이 빠져 있었을까요?',
            text: ['모란은 활짝 피어 있었지만, 당신은 이 꽃에 향기가 없다는 걸 바로 알았어요.'],
            choices: ['나비', '잎', '이슬'],
            answer: 0,
            hint: '향기로운 꽃에는 꼭 날아오는 것이 있어요.',
            explain: [
              '나비가 없었어요. 『삼국유사』에서 여왕은 그림만 보고 이 꽃에는 틀림없이 향기가 없을 거라고 말해요.',
            ],
            basis: 'legend',
          },
          {
            kind: 'choice',
            title: '이 선물을 어떻게 할까요?',
            text: ['당신은 그림에 담긴 뜻도 읽었어요. 나비가 없는 꽃은 짝이 없는 당신을 놀리는 것이었어요.'],
            choices: [
              {
                label: '씨앗을 뜰에 심어 본다',
                reply: '당신은 말없이 씨앗을 심게 했어요. 꽃이 피면 누구 말이 맞는지 알게 될 테니까요.',
              },
              {
                label: '그림을 당나라로 돌려보낸다',
                reply: '속은 시원해요. 하지만 힘센 당나라와 사이가 나빠질 수도 있어요.',
              },
              {
                label: '그림을 벽에 걸어 둔다',
                reply: '그런 놀림쯤은 아무렇지 않다는 뜻이에요. 신하들이 당신의 표정을 살펴요.',
              },
            ],
            history: 0,
            explain: [
              '이야기 속 여왕은 씨앗을 뜰에 심게 했어요. 꽃이 피고 질 때까지 지켜보니 정말 향기가 없었다고 전해요.',
            ],
            basis: 'legend',
          },
          {
            kind: 'quiz',
            onSite: true,
            photo: khs('national_treasure/2021032415162002.JPG'),
            title: '탑 모퉁이마다 누가 앉아 있을까요?',
            text: ['네 모퉁이에서 탑을 지키는 동물을 찾아보세요.'],
            choices: ['호랑이', '거북', '사자'],
            answer: 2,
            hint: '우리나라에는 살지 않던 동물이에요.',
            explain: [
              '돌사자가 모퉁이마다 한 마리씩 앉아 있어요.',
              '탑은 벽돌처럼 보이지만, 사실은 돌을 벽돌 모양으로 하나하나 다듬어 쌓았어요.',
            ],
            basis: 'record',
          },
        ],
      },
      {
        title: '적국에서 온 장인',
        stop: {
          kdcd: '13',
          asno: '0000060000000',
          ctcd: '37',
          name: '경주 황룡사지',
          kind: '사적',
          city: '경북',
          district: '경주시',
          lat: 35.835728,
          lng: 129.230773,
        },
        photo: khs('history_site/1627503.jpg'),
        steps: [
          {
            kind: 'scene',
            photo: khs('history_site/1627503.jpg'),
            title: '아홉 층 탑을 세우세요',
            text: [
              '고구려와 백제가 번갈아 국경을 쳐들어오던 때예요. 643년, 당나라에서 공부하고 돌아온 자장 스님이 당신을 찾아왔어요.',
              '황룡사에 9층 탑을 세우면 이웃 나라들이 항복하고 나라가 평안해질 거라고 했어요.',
            ],
            basis: 'legend',
          },
          {
            kind: 'choice',
            title: '누구에게 탑을 맡길까요?',
            text: ['신하들은 백제의 장인을 불러야 지을 수 있다고 해요. 하지만 백제는 지금 신라를 공격하는 나라예요.'],
            choices: [
              {
                label: '늦더라도 신라 장인에게 맡긴다',
                reply: '자존심은 지켰어요. 하지만 신하들은 탑을 끝까지 올릴 수 있을지 걱정해요.',
              },
              {
                label: '보물을 보내 백제 장인을 부른다',
                reply: '적에게 고개를 숙이는 것처럼 보일 수도 있어요. 그래도 당신은 탑이 먼저라고 생각했어요.',
              },
              {
                label: '탑 대신 성을 더 쌓는다',
                reply: '당장은 든든해요. 하지만 불안해하는 백성의 마음을 모을 방법은 따로 찾아야 해요.',
              },
            ],
            history: 1,
            explain: [
              '여왕은 보물과 비단을 보내 백제 장인 아비지를 불렀다고 전해요.',
              '첫 기둥을 세우던 날, 아비지는 백제가 망하는 꿈을 꾸고 일손을 놓았대요. 하지만 마음을 돌려 탑을 완성했다고 해요.',
            ],
            basis: 'legend',
          },
          {
            kind: 'quiz',
            onSite: true,
            photo: khs('history_site/2021032616123000.JPG'),
            title: '여기 있던 탑은 얼마나 높았을까요?',
            text: ['줄지어 놓인 돌은 탑의 기둥을 받치던 주춧돌이에요. 그 위로 탑을 그려 보세요.'],
            choices: ['약 20m', '약 40m', '약 80m'],
            answer: 2,
            hint: '아파트로 치면 25층이 넘어요.',
            explain: [
              '약 80m였다고 해요. 645년에 완성한 나무 탑이에요.',
              '탑은 1238년 몽골이 쳐들어왔을 때 불탔고, 지금은 주춧돌이 그 크기를 알려 줘요.',
            ],
            basis: 'record',
          },
        ],
      },
      {
        title: '마지막 수수께끼',
        stop: {
          kdcd: '13',
          asno: '0001820000000',
          ctcd: '37',
          name: '경주 선덕여왕릉',
          kind: '사적',
          city: '경북',
          district: '경주시',
          lat: 35.823481,
          lng: 129.242388,
        },
        photo: khs('history_site/1627802.jpg'),
        travelNote: '앞 장소에서 2km 가까이 떨어져 있어요. 버스나 택시를 타도 좋아요. 숲길은 해가 지기 전에 걸어 주세요.',
        steps: [
          {
            kind: 'scene',
            photo: khs('history_site/1627802.jpg'),
            title: '나를 도리천에 묻어 주세요',
            text: [
              '어느 날 당신은 아픈 곳도 없는데 신하들을 불러, 세상을 떠날 날을 알려 줬어요. 그리고 도리천에 묻어 달라고 했어요.',
              '도리천은 불교에서 말하는 하늘이에요. 신하들은 그곳이 어디인지 몰라 어리둥절해요.',
            ],
            basis: 'legend',
          },
          {
            kind: 'quiz',
            title: '신하들에게 알려 주세요. 도리천은 어디일까요?',
            choices: ['동해 바닷속', '토함산 꼭대기', '낭산 남쪽'],
            answer: 2,
            hint: '선덕여왕릉이 있는 산이에요.',
            explain: [
              '여왕은 낭산 남쪽이라고 답했어요.',
              '여왕이 떠나고 10여 년 뒤, 문무왕이 무덤 아래에 사천왕사를 지었어요. 불교에서는 사천왕이 사는 하늘 위에 도리천이 있다고 해요. 여왕의 말은 그렇게 맞아떨어졌다고 전해요.',
            ],
            basis: 'legend',
          },
          {
            kind: 'quiz',
            onSite: true,
            photo: khs('history_site/1627804.jpg'),
            title: '무덤 아래쪽은 무엇으로 둘렀을까요?',
            text: ['여왕의 무덤 아래쪽을 천천히 살펴보세요.'],
            choices: ['다듬지 않은 자연석', '열두 동물을 새긴 돌', '구운 벽돌'],
            answer: 0,
            hint: '화려하게 꾸민 곳이 없어요.',
            explain: ['자연석을 2~3단으로 쌓아 둘렀어요. 높이 6.8m의 소박하고 둥근 무덤이에요.'],
            basis: 'record',
          },
        ],
      },
    ],
    ending: {
      title: '당신은 어떤 여왕으로 남고 싶나요?',
      text: ['하늘을 살피고, 수수께끼를 풀고, 나라의 앞날을 정했어요. 기념 도장에 새길 이름을 골라 주세요.'],
      names: ['하늘을 읽은 여왕', '지혜로 답한 여왕', '나라의 마음을 모은 여왕'],
    },
    sources: [
      '국가유산청 국가유산 설명',
      '『삼국유사』 선덕왕 지기삼사, 황룡사 구층탑',
      '한국민족문화대백과사전 「선덕왕지기삼사 설화」, 「아비지」, 「황룡사구층목탑」',
    ],
  },
];

export const findQuest = (id?: string) => QUESTS.find((quest) => quest.id === id);

/** 이 숨은 이야기의 주인공이 되어 볼 수 있는 이야기 */
export const questOfStory = (storyId: string) => QUESTS.find((quest) => quest.storyId === storyId);

/** 미션 번호. 고른 답을 저장할 때 쓴다. */
export const questStepKey = (chapter: number, step: number) => `${chapter}-${step}`;
