export interface HeritageItem {
  ccbaAsno: string;
  ccmaName: string;
  ccbaMnm1: string;
  ccbaCtcdNm: string;
  ccsiName: string;
  ccbaKdcd: string;
  ccbaCtcd: string;
  imageUrl: string;
}
export interface HeritageImage {
  imageUrl: string,
  description: string
}
export interface HeritageDetails {
  ccbaKdcd: string;
  ccbaAsno: string;
  ccbaCtcd: string;
  ccbaCpno: string;
  longitude: string;
  latitude: string;
  ccmaName: string;
  crltsnoNm: string;
  ccbaMnm1: string;
  ccbaMnm2: string;
  gcodeName: string;
  bcodeName: string;
  mcodeName: string;
  scodeName: string;
  ccbaQuan: string;
  ccbaAsdt: string;
  ccbaCtcdNm: string;
  ccsiName: string;
  ccbaLcad: string;
  ccceName: string;
  ccbaPoss: string;
  ccbaAdmin: string;
  ccbaCncl: string;
  ccbaCndt: string;
  imageUrl?: string;
  content: string;
  videoUrl: string;
  images: HeritageImage[]
}
export interface HeritageList {
  items: HeritageItem[];
}
export interface HeritageAll {
  totalCnt: number,
  heritageItems: HeritageItem[]
}
export interface Marker {
  latitude: string,
  longitude: string,
  code: string,
  name: string
}
export interface MapState {
  selectedData: HeritageDetails | null;
}
export interface MapProps {
  lat: string;
  lng: string;
  title: string;
  subTitle: string;
  image: string;
}
export interface HistoryItem {
  id: string; //unique id(key)
  value: string;
}
export interface SearchState {
  searchHistory: HistoryItem[]; //최근검색어
}
export interface BottomModalProps {
  lat: string;
  lng: string;
  title: string;
  subTitle: string;
  image: string;
  isVisible: boolean;
  onClose: () => void;
}
export interface SearchDetails {
  ccbaKdcd: string, 
  ccbaAsno: string, 
  ccbaCtcd: string
}
export interface ResultListProps { //검색결과 리스트
  isLoading: boolean; 
  isError: boolean;
  isSuccess: boolean; 
  data: HeritageItem[];
  handleLoadMore: () => void;
  isFetchingNextPage: boolean
}
/** 내 주변 국가유산: 서버의 좌표 목록 항목 */
export interface HeritageLocation {
  kdcd: string;
  asno: string;
  ctcd: string;
  name: string;
  kind: string;
  city: string;
  district: string;
  lat: number;
  lng: number;
}
export interface HeritageLocationsResponse {
  generatedAt: string;
  /** 종목 코드별 전체 개수(좌표 없는 항목 포함) */
  totals: Record<string, number>;
  items: HeritageLocation[];
}
/** 저장(찜)한 국가유산. 휴대폰(AsyncStorage)에만 저장한다. */
export interface SavedHeritage {
  kdcd: string;
  asno: string;
  ctcd: string;
  name: string;
  kind: string;
  city: string;
  district: string;
  imageUrl?: string;
  savedAt: number;
}
export interface SavedState {
  items: SavedHeritage[];
  loaded: boolean;
}
/** 방문 도장. 휴대폰(AsyncStorage)에만 저장하고, 찍을 때의 내 위치는 남기지 않는다. */
export interface Visit {
  kdcd: string;
  asno: string;
  ctcd: string;
  name: string;
  kind: string;
  city: string;
  district: string;
  imageUrl?: string;
  visitedAt: number;
  /** 방문 일기: 한 줄 글 */
  note?: string;
  /** 방문 일기: 사진 파일 이름(utils/photos) */
  photo?: string;
}
export interface VisitsState {
  items: Visit[];
  loaded: boolean;
}
/** 내 프로필. 휴대폰(AsyncStorage)에만 저장한다. */
export interface Profile {
  nickname?: string;
  /** 고른 유산 그림(constants/profile) */
  picture?: string;
  /** 닮은꼴 국보(constants/lookalikes) */
  lookalike?: string;
  /** 내 사진 파일 이름(utils/photos). 있으면 그림 대신 보여준다. */
  photo?: string;
}
export interface ProfileState {
  profile: Profile;
  loaded: boolean;
}
/** 나만의 국보로드: 코스에 들어간 한 곳. 좌표 목록(HeritageLocation)과 같은 모양이다. */
export type RoadStop = HeritageLocation;
/** 나만의 국보로드: 사용자가 만든 코스. 휴대폰(AsyncStorage)에만 저장한다. */
export interface Road {
  id: string;
  title: string;
  stops: RoadStop[];
  createdAt: number;
  updatedAt: number;
}
/** 따라가는 중인 코스. 한 번에 하나만, 휴대폰(AsyncStorage)에만 저장한다. */
export interface RoadGuide {
  title: string;
  /** 시작할 때의 장소. 걷다가 인터넷이 끊기거나 코스를 고쳐도 그대로 이어서 갈 수 있다. */
  stops: RoadStop[];
  /** 지금 가는 장소의 순서(0부터). 장소 수와 같으면 코스를 마친 것이다. */
  index: number;
}
export interface GuideState {
  active: RoadGuide | null;
  loaded: boolean;
}
export interface RoadsState {
  items: Road[];
  loaded: boolean;
}
/** 이야기 속으로: 장소를 찾아가며 하기 / 집에서 하기 */
export type QuestMode = 'walk' | 'home';
/** 이야기 속으로: 하는 중인 이야기. 휴대폰(AsyncStorage)에만 저장한다. */
export interface QuestProgress {
  mode: QuestMode;
  chapter: number;
  /** 장 안에서의 순서(0부터). -1이면 그 장소로 가는 중이다. */
  step: number;
  /** 미션에서 고른 답. 키는 questStepKey */
  picks: Record<string, number>;
}
/** 이야기 속으로: 마친 이야기의 기념 도장. 휴대폰(AsyncStorage)에만 저장한다. */
export interface QuestDone {
  mode: QuestMode;
  /** 도장에 새긴 이름 */
  name: string;
  /** 실제 주인공과 같은 선택을 한 수 */
  matched: number;
  completedAt: number;
}
export interface QuestRecords {
  progress: Record<string, QuestProgress>;
  done: Record<string, QuestDone>;
}
export interface QuestsState extends QuestRecords {
  loaded: boolean;
}
/** 이번 주 미션: 한 주의 기록. 휴대폰(AsyncStorage)에만 저장한다. */
export interface MissionWeek {
  /** 이번 주 주제로 살펴본 곳(heritageKey). 주가 지나면 지운다. */
  viewed: string[];
  /** 마친 미션. 한 번 마치면 저장을 취소하거나 도장을 지워도 그대로 둔다. */
  done: string[];
  /** 주간 도장에 새기는 이름 */
  name: string;
}
export interface MissionsState {
  /** 키는 주 번호(weekOfDay) */
  weeks: Record<string, MissionWeek>;
  loaded: boolean;
}
/** 국보 퀴즈: 하루의 기록. 휴대폰(AsyncStorage)에만 저장한다. */
export interface QuizDay {
  /** 문제 순서대로 고른 답. 다섯 개가 차면 다 푼 날이다. */
  picks: number[];
  /** 맞힌 문제 수 */
  score: number;
}
export interface QuizState {
  /** 키는 날짜 번호(dayNumberOf) */
  days: Record<string, QuizDay>;
  loaded: boolean;
}
export interface PalacesState {
  /** 궁궐 산책에서 찾은 것. 키는 궁궐 id, 값은 장소 id(constants/palaces) */
  found: Record<string, string[]>;
  loaded: boolean;
}
/** 국가유산청의 영어 정보. 영어가 아직 없는 값은 빈 글이다. */
export interface HeritageEnglish {
  name: string;
  content: string;
  address: string;
  era: string;
  quantity: string;
  admin: string;
  categories: string[];
}
