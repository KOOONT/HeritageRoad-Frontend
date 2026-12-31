import { DevSettings, I18nManager, Platform, Settings } from 'react-native';
import * as Updates from 'expo-updates';

import type en from './en';

export type Language = 'ko' | 'en';

const LANGUAGES_KEY = 'AppleLanguages';

/**
 * 한국어 휴대폰이면 한국어, 그 밖에는 영어로 보여준다.
 * iOS는 AppleLanguages에 휴대폰 언어나 이 앱에만 정한 언어가 들어 있다. (설정 앱의 앱별 언어도 같은 값이다)
 */
const readLanguage = (): Language => {
  let code: unknown;
  if (Platform.OS === 'ios') {
    const languages = Settings.get(LANGUAGES_KEY);
    code = Array.isArray(languages) ? languages[0] : undefined;
  } else {
    code = I18nManager.getConstants().localeIdentifier;
  }
  return typeof code !== 'string' || code.toLowerCase().startsWith('ko') ? 'ko' : 'en';
};

/** 앱이 켜져 있는 동안 바뀌지 않는다. 그래서 화면 밖의 상수에서도 t()를 쓸 수 있다. */
export const language = readLanguage();
export const isEnglish = language === 'en';

/** 앱 안에서 언어를 바꿀 수 있는지. Android는 휴대폰 언어를 따른다. */
export const canChangeLanguage = Platform.OS === 'ios';

/** 이 앱의 언어를 저장하고 앱을 다시 불러온다. 위치 권한을 묻는 창은 iOS가 휴대폰 언어로 보여준다. */
export const changeLanguage = async (next: Language) => {
  Settings.set({ [LANGUAGES_KEY]: [next] });
  if (__DEV__) {
    DevSettings.reload();
  } else {
    await Updates.reloadAsync();
  }
};

/** 한 낱말이 자리마다 다른 영어가 될 때 쓴다. */
export const pick = <T>(korean: T, english: T): T => (isEnglish ? english : korean);

type Plural = { one: string; other: string };
type Params = Record<string, string | number>;

// 한국어로 쓸 때는 영어 글을 읽어 들이지 않는다.
const ui: Record<string, string | Plural> = isEnglish ? require('./en').default : {};
const content: Record<string, string> = isEnglish ? require('./content.en').default : {};

const fill = (text: string, params?: Params) =>
  params ? text.replace(/\{(\w+)\}/g, (whole, name: string) => String(params[name] ?? whole)) : text;

const pickPlural = (entry: string | Plural, params?: Params) => {
  if (typeof entry === 'string') return entry;
  return Number(String(params?.count).replace(/,/g, '')) === 1 ? entry.one : entry.other;
};

/**
 * 화면 글. 한국어 문장이 곧 키이고, 영어는 en.ts에 있다. 영어가 없으면 타입 오류가 난다.
 * t('{count}곳을 저장했어요', { count: 3 })
 */
export const t = (key: keyof typeof en, params?: Params): string => fill(pickPlural(ui[key] ?? key, params), params);

/** 굵게 쓸 부분이 있는 글. '지금까지 <b>{count}곳</b>을 다녀왔어요' → 순서대로 나눈 조각 */
export const tParts = (key: keyof typeof en, params?: Params) =>
  t(key, params)
    .split(/<\/?b>/)
    .map((text, index) => ({ text, bold: index % 2 === 1 }))
    .filter(({ text }) => text);

/** 서버나 저장한 기록에서 온 한국어 낱말(종목, 도장에 새긴 이름 등). 영어가 없으면 그대로 보여준다. */
export const translate = (text: string): string => {
  if (!isEnglish) return text;
  const entry = content[text] ?? ui[text];
  return typeof entry === 'string' ? entry : text;
};

/** 이야기 같은 긴 글 모음을 통째로 바꾼다. keep에 적은 항목은 한국어로 둔다. */
export const localize = <T>(value: T, keep: string[] = []): T => {
  if (!isEnglish) return value;
  const walk = (node: unknown): unknown => {
    if (typeof node === 'string') return translate(node);
    if (Array.isArray(node)) return node.map(walk);
    if (node && typeof node === 'object' && !(node instanceof RegExp)) {
      return Object.fromEntries(
        Object.entries(node).map(([key, child]) => [key, keep.includes(key) ? child : walk(child)]),
      );
    }
    return node;
  };
  return walk(value) as T;
};
