/** 소개 글이 한 덩어리로 와서 읽기 힘들기 때문에, 문장을 모아 문단으로 나눈다. 문단은 문장의 배열이다. */
export const toParagraphs = (content?: string): string[][] => {
  if (!content) return [];
  const sentences = content.replace(/\s+/g, ' ').trim().replace(/다\. /g, '다.\n').split('\n').filter(Boolean);
  const paragraphs: string[][] = [];
  let current: string[] = [];
  let length = 0;
  sentences.forEach((sentence) => {
    current.push(sentence);
    length += sentence.length + 1;
    if (length > 160) {
      paragraphs.push(current);
      current = [];
      length = 0;
    }
  });
  if (current.length > 0) paragraphs.push(current);
  return paragraphs;
};

const HANJA = /[㐀-䶿一-鿿豈-﫿]+/g;

const UNITS: [RegExp, string][] = [
  [/(\d)\s*(?:㎡|m²)/g, '$1제곱미터'],
  [/(\d)\s*(?:㎜|mm)(?![a-z])/g, '$1밀리미터'],
  [/(\d)\s*(?:㎝|cm)(?![a-z])/g, '$1센티미터'],
  [/(\d)\s*(?:㎞|km)(?![a-z])/g, '$1킬로미터'],
  [/(\d)\s*(?:㎏|kg)(?![a-z])/g, '$1킬로그램'],
  [/(\d)\s*m(?![a-z²])/g, '$1미터'],
];

/**
 * 화면 글을 소리 내어 읽기 좋게 바꾼다.
 * '기단부(基壇部)' → '기단부', '632∼647' → '632에서 647', '70㎝' → '70센티미터', '해체·수리' → '해체, 수리'
 */
export const toSpeech = (sentence: string) => {
  let text = sentence.replace(/[([〔［（]([^()[\]〔〕［］（）]*)[)\]〕］）]/g, (whole, inner: string) => {
    if (!inner.match(HANJA)) return whole;
    // 한자를 뺀 뒤 한글이나 숫자가 남으면(연도 등) 그 부분만 읽는다.
    const rest = inner
      .replace(HANJA, '')
      .replace(/^[\s,·:;]+|[\s,·:;]+$/g, '')
      .trim();
    return /[가-힣0-9]/.test(rest) ? `(${rest})` : '';
  });
  UNITS.forEach(([pattern, word]) => {
    text = text.replace(pattern, word);
  });
  return text
    .replace(/(\d),(?=\d{3})/g, '$1')
    .replace(/\s*[∼～~]\s*/g, '에서 ')
    .replace(/[·ㆍ・]/g, ', ')
    .replace(/[『』「」《》〈〉“”‘’"']/g, '')
    .replace(/­|[ΟO○●■□※]\s/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};
