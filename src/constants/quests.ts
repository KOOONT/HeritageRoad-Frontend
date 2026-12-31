import { RoadStop } from '../types';
import { StoryBasis } from './stories';
import { localize } from '../i18n';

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

export const QUESTS: Quest[] = localize([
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
  {
    id: 'jeongjo',
    storyId: 'jeongjo',
    title: '정조의 새 도시',
    role: '새 도시를 꿈꾼 왕',
    hook: '성을 쌓고, 활을 쏘고, 어머니의 잔치를 열며 화성을 완성해 보세요.',
    region: '수원',
    cover: khs('treasure/2021031110254405.JPG'),
    chapters: [
      {
        title: '사방으로 통하는 문',
        stop: {
          kdcd: '12',
          asno: '0004020000000',
          ctcd: '31',
          name: '수원 팔달문',
          kind: '보물',
          city: '경기',
          district: '수원시',
          lat: 37.277558,
          lng: 127.016737,
        },
        photo: khs('treasure/2021031110254400.JPG'),
        travelNote: '팔달문은 차가 도는 길 한가운데에 있어요. 길 건너 인도에서 바라봐 주세요.',
        steps: [
          {
            kind: 'scene',
            photo: khs('treasure/2021031110254400.JPG'),
            title: '당신은 새 도시를 세우는 왕이에요',
            text: [
              '1789년, 당신은 억울하게 떠난 아버지 사도세자의 무덤을 수원으로 옮겼어요. 그곳에 있던 고을은 팔달산 아래로 이사했고요.',
              '1794년, 이제 그 고을을 지킬 성을 쌓기 시작해요. 이름은 화성, 이곳은 남쪽 문인 팔달문이에요.',
            ],
            basis: 'record',
          },
          {
            kind: 'choice',
            title: '어떤 성을 쌓을까요?',
            text: ['공사를 맡은 신하들이 당신의 뜻을 물어요. 성은 적을 막는 곳이니 튼튼하기만 하면 된다는 말도 들려요.'],
            choices: [
              {
                label: '꾸밈없이 튼튼하게만 쌓는다',
                reply: '돈과 시간을 아낄 수 있어요. 하지만 새 도시의 첫인상은 조금 무뚝뚝해질 거예요.',
              },
              {
                label: '튼튼하면서 아름답게 쌓는다',
                reply: '신하들이 고개를 갸웃해요. 성이 아름다울 필요가 있을까요? 당신에게는 생각이 있었어요.',
              },
              {
                label: '무엇보다 빨리 쌓는다',
                reply: '백성들이 고생을 덜겠어요. 하지만 서두른 성이 오래 버틸 수 있을지 걱정돼요.',
              },
            ],
            history: 1,
            explain: [
              '1793년 12월, 정조는 신하들에게 겉모양을 아름답게 하는 것도 적을 막는 데 도움이 된다고 말했어요. 물론 튼튼하게 쌓는 일이 먼저라고 했고요.',
            ],
            basis: 'record',
          },
          {
            kind: 'quiz',
            title: '무거운 돌을 어떻게 들어 올릴까요?',
            text: ['성을 쌓으려면 큰 돌이 수없이 필요해요. 당신은 젊은 학자 정약용에게 방법을 찾게 했어요.'],
            choices: ['코끼리의 힘을 빌린다', '도르래를 단 기계를 만든다', '강물에 띄워 올린다'],
            answer: 1,
            hint: '줄을 당기면 바퀴가 돌면서 힘을 덜어 줘요.',
            explain: [
              '정약용은 도르래로 돌을 들어 올리는 거중기를 만들었어요. 튼튼한 수레인 유형거도 함께 만들어 공사비를 줄였어요.',
            ],
            basis: 'record',
          },
          {
            kind: 'quiz',
            onSite: true,
            photo: khs('treasure/1615766.jpg'),
            title: '문 앞에 덧쌓은 담은 어떤 모양일까요?',
            text: ['적이 문으로 바로 달려들지 못하게 바깥쪽에 담을 한 겹 더 둘렀어요.'],
            choices: ['네모', '세모', '반원'],
            answer: 2,
            hint: '항아리를 반으로 자른 모습을 떠올려 보세요.',
            explain: [
              '반원 모양이에요. 이렇게 문을 감싸는 담을 옹성이라고 해요. 지금의 옹성은 1975년에 본래 모습대로 되살린 거예요.',
              '문 양쪽으로 이어지던 성벽은 도로를 내면서 헐려서, 지금은 문만 남아 있어요.',
            ],
            basis: 'record',
          },
        ],
      },
      {
        title: '꽃을 찾고 버들을 따라',
        stop: {
          kdcd: '12',
          asno: '0017090000000',
          ctcd: '31',
          name: '수원 방화수류정',
          kind: '보물',
          city: '경기',
          district: '수원시',
          lat: 37.287563,
          lng: 127.018119,
        },
        photo: khs('treasure/2021031110423201.JPG'),
        travelNote: '앞 장소에서 1km 조금 넘게 걸어요. 성벽 위는 바람이 세니 난간 쪽에 기대지 마세요.',
        steps: [
          {
            kind: 'scene',
            photo: khs('treasure/2021031110423201.JPG'),
            title: '완성된 성을 도는 날',
            text: [
              '1797년 정월, 당신은 완성된 화성을 신하들과 함께 한 바퀴 돌았어요. 그러다 이 정자에 올라 활을 쏘았어요.',
              '정자의 이름은 방화수류정이에요. 꽃을 찾고 버들을 따라간다는 뜻으로, 옛 시에서 따왔어요.',
            ],
            basis: 'record',
          },
          {
            kind: 'quiz',
            title: "이름 속 '꽃'에서 당신은 어디를 떠올렸을까요?",
            text: ['옛 시는 봄 풍경을 노래했어요. 하지만 당신에게는 마음에 담아 둔 곳이 따로 있었어요.'],
            choices: ['창덕궁의 뒤뜰', '아버지 무덤이 있는 산', '어릴 때 놀던 동산'],
            answer: 1,
            hint: '당신이 해마다 찾아가던 곳이에요.',
            explain: [
              '아버지의 무덤이 있는 산의 이름이 꽃 화(花) 자를 쓰는 화산이에요. 정조는 꽃은 화산을, 버들은 고을을 새로 옮긴 유천을 가리킨다고 풀이했다고 해요.',
            ],
            basis: 'record',
          },
          {
            kind: 'quiz',
            onSite: true,
            photo: khs('treasure/2021031110423402.JPG'),
            title: '성 바깥, 정자 아래에는 무엇이 있을까요?',
            text: ['정자가 선 언덕 아래를 내려다보세요.'],
            choices: ['연못', '대나무 숲', '돌탑'],
            answer: 0,
            hint: '정자의 그림자가 거꾸로 비쳐요.',
            explain: [
              '용연이라는 연못이에요.',
              '쉬어 가는 정자처럼 보이지만, 사실은 주변을 살피고 군사를 지휘하던 곳이에요. 튼튼하면서 아름다운 성이라는 뜻이 여기에 잘 담겨 있어요.',
            ],
            basis: 'record',
          },
        ],
      },
      {
        title: '처음 보는 망루',
        stop: {
          kdcd: '12',
          asno: '0017100000000',
          ctcd: '31',
          name: '수원 서북공심돈',
          kind: '보물',
          city: '경기',
          district: '수원시',
          lat: 37.28582,
          lng: 127.00955,
        },
        photo: khs('treasure/2021031110492200.JPG'),
        steps: [
          {
            kind: 'scene',
            photo: khs('treasure/2021031110492401.JPG'),
            title: '발걸음을 멈춘 곳',
            text: [
              '성을 돌던 당신의 발걸음이 화서문 옆에서 멈췄어요. 1796년에 세운 3층 망루, 서북공심돈이에요.',
              '우리나라 성에 처음 지은 모양이라, 당신은 신하들에게도 꼭 보여 주고 싶었어요.',
            ],
            basis: 'record',
          },
          {
            kind: 'quiz',
            title: "'공심'은 무슨 뜻일까요?",
            choices: ['높이 솟았다', '속이 비었다', '마음을 모았다'],
            answer: 1,
            hint: '병사들이 어디에 숨어서 적을 살폈을지 생각해 보세요.',
            explain: [
              '빌 공(空), 마음 심(心). 속이 비었다는 뜻이에요.',
              '병사들은 빈 속을 계단으로 오르내리며, 벽에 난 구멍으로 총과 활을 쏠 수 있었어요.',
            ],
            basis: 'record',
          },
          {
            kind: 'choice',
            title: '신하들에게 뭐라고 말할까요?',
            text: ['다들 구경하고 싶은 눈치지만, 왕 앞이라 머뭇거리고 있어요.'],
            choices: [
              {
                label: '"비밀이니 아무에게도 말하지 마시오"',
                reply: '신하들이 얼른 입을 다물어요. 하지만 이렇게 큰 망루를 숨기기는 어려울 것 같아요.',
              },
              {
                label: '"마음껏 구경하시오"',
                reply: '신하들의 얼굴이 환해져요. 당신도 자랑스러운 마음을 감추지 못해요.',
              },
              {
                label: '"아직 멀었소. 더 높이 쌓으시오"',
                reply: '공사를 맡았던 신하의 얼굴이 하얘져요. 이제 막 끝난 공사인걸요.',
              },
            ],
            history: 1,
            explain: ['『정조실록』에는 1797년 1월, 정조가 공심돈 앞에서 신하들에게 마음껏 구경하라고 말한 일이 적혀 있어요.'],
            basis: 'record',
          },
          {
            kind: 'quiz',
            onSite: true,
            photo: khs('treasure/2021031110492200.JPG'),
            title: '아래쪽은 돌, 그럼 위쪽은 무엇으로 쌓았을까요?',
            text: ['망루의 아래와 위를 견주어 보세요. 색과 크기가 달라요.'],
            choices: ['벽돌', '통나무', '기와'],
            answer: 0,
            hint: '돌보다 작고, 크기가 모두 비슷해요.',
            explain: [
              '흙을 구워 만든 벽돌이에요. 아래는 네모난 돌로 단단히 받치고, 그 위를 벽돌로 쌓아 올렸어요.',
              '이런 망루는 지금 남아 있는 우리나라 성 가운데 수원 화성에서만 볼 수 있어요.',
            ],
            basis: 'record',
          },
        ],
      },
      {
        title: '못다 이룬 꿈',
        stop: {
          kdcd: '13',
          asno: '0004780000000',
          ctcd: '31',
          name: '수원 화성행궁',
          kind: '사적',
          city: '경기',
          district: '수원시',
          lat: 37.28184,
          lng: 127.01481,
        },
        photo: khs('history_site/1626037.jpg'),
        travelNote: '안으로 들어가려면 입장권이 필요해요. 문을 여는 시간을 미리 확인해 주세요. 정문 앞에서도 이야기를 열 수 있어요.',
        steps: [
          {
            kind: 'scene',
            photo: khs('history_site/1626036.jpg'),
            title: '어머니의 회갑 잔치',
            text: [
              '당신은 아버지 무덤을 찾을 때마다 이 행궁에 머물렀어요. 1795년에는 어머니 혜경궁 홍씨를 모시고 와서 회갑 잔치를 열었어요.',
              '잔치를 연 봉수당은 어머니가 오래 사시기를 바라며 붙인 이름이에요.',
            ],
            basis: 'record',
          },
          {
            kind: 'choice',
            title: '이 기쁜 날, 백성들에게는 무엇을 할까요?',
            text: ['행궁 정문인 신풍루 앞에 고을 사람들이 모여 있어요. 끼니를 거른 사람도 보여요.'],
            choices: [
              {
                label: '잔치가 끝날 때까지 물러나 있게 한다',
                reply: '잔치는 조용해졌어요. 하지만 어머니가 문밖을 자꾸 바라보세요.',
              },
              {
                label: '춤과 음악을 구경하게 한다',
                reply: '사람들이 즐거워해요. 그래도 배고픈 아이의 울음소리가 마음에 걸려요.',
              },
              {
                label: '쌀과 죽을 나눠 준다',
                reply: '긴 줄이 늘어섰어요. 빈 그릇을 들고 온 사람들이 웃으며 돌아가요.',
              },
            ],
            history: 2,
            explain: [
              '정조는 신풍루에서 고을 사람들에게 쌀을 나눠 주고, 굶주린 사람들에게는 죽을 먹였어요. 노인들을 위한 잔치도 따로 열었어요.',
            ],
            basis: 'record',
          },
          {
            kind: 'quiz',
            onSite: true,
            photo: khs('history_site/1626037.jpg'),
            title: '쌀을 나눠 준 문, 신풍루는 몇 층일까요?',
            text: ['행궁의 정문을 올려다보세요.'],
            choices: ['1층', '2층', '3층'],
            answer: 1,
            hint: '문 위에 난간을 두른 마루가 있어요.',
            explain: [
              '2층이에요.',
              '행궁은 1900년대에 병원으로 쓰이면서 낙남헌을 빼고 거의 헐렸어요. 지금 모습은 1996년부터 다시 지어 2003년에 문을 연 거예요.',
            ],
            basis: 'record',
          },
          {
            kind: 'quiz',
            photo: khs('history_site/2021031114593302.JPG'),
            title: '행궁의 노래당은 어떤 집일까요?',
            text: ['당신은 신하들에게 이 집을 지은 까닭을 종종 이야기했어요.'],
            choices: ['노래를 부르는 집', '노을이 잘 보이는 집', '늙음이 찾아오는 집'],
            answer: 2,
            hint: '이름의 첫 글자는 늙을 노(老) 자예요.',
            explain: [
              '정조는 1804년에 왕위를 아들에게 물려주고, 이곳에서 노년을 보내려 했다고 해요.',
              '하지만 그 꿈은 이루지 못했어요. 정조는 1800년에 세상을 떠났고, 이듬해 행궁 옆에 그의 초상화를 모신 화령전이 세워졌어요.',
            ],
            basis: 'record',
          },
        ],
      },
    ],
    ending: {
      title: '당신은 어떤 왕으로 남고 싶나요?',
      text: ['성을 쌓고, 사람들과 기쁨을 나누고, 아버지 가까이에 새 도시를 세웠어요. 기념 도장에 새길 이름을 골라 주세요.'],
      names: ['아름다운 성을 쌓은 왕', '기쁨을 나눈 왕', '아버지를 잊지 않은 왕'],
    },
    sources: [
      '국가유산청 국가유산 설명',
      '『정조실록』 1793년 12월 8일, 1797년 1월 29일',
      '한국학중앙연구원 「방화수류정」, 「신풍루」, 「봉수당」, 「노래당」',
      '한국민족문화대백과사전 「화성행궁」, 「수원 서북공심돈」',
    ],
  },
], ['stop', 'names']);

export const findQuest = (id?: string) => QUESTS.find((quest) => quest.id === id);

/** 이 숨은 이야기의 주인공이 되어 볼 수 있는 이야기 */
export const questOfStory = (storyId: string) => QUESTS.find((quest) => quest.storyId === storyId);

/** 미션 번호. 고른 답을 저장할 때 쓴다. */
export const questStepKey = (chapter: number, step: number) => `${chapter}-${step}`;
