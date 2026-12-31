/**
 * 영어 글이 빠졌는지 확인한다: node scripts/english/check.js
 * - 화면 글: t(), tParts()에 쓴 한국어가 src/i18n/en.ts에 있고 {자리}가 서로 맞는지
 * - 긴 글: 이야기·미션·시대·코스 글이 src/i18n/content.en.ts에 있는지
 * - t()로 감싸지 않고 남은 한국어가 있는지
 * --list ui|content 를 붙이면 빠진 글만 순서대로 보여준다.
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..', '..');
const HANGUL = /[가-힣]/;
const CONTENT = ['stories', 'quests', 'missions', 'eras', 'curatedRoads', 'palaces', 'lookalikes'].map((name) => `src/constants/${name}.ts`);
/** 화면에 보이지 않거나 늘 한국어로 두는 글이 있는 파일 */
const KOREAN_DATA = [
  'src/constants/regions.ts',
  'src/constants/options.ts',
  'src/app/info.tsx', // 언어 이름 '한국어'
  'src/app/details/[id].tsx', // 한국어 날짜
  'src/i18n/heritage.ts',
  'src/utils/coursePlan.ts',
  'src/utils/narration.ts',
  'src/utils/quiz.ts',
  'src/utils/region.ts',
  'src/utils/todayHeritage.ts',
  'src/utils/visit.ts',
];
/** 좌표 목록과 같은 값이라 한국어로 두는 장소 정보 */
const isPlaceData = (node) => {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (ts.isPropertyAssignment(parent) && parent.name.getText() === 'stop') return true;
  }
  return false;
};

const files = [];
const walk = (dir) =>
  fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).forEach((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(file);
    else if (/\.tsx?$/.test(entry.name) && !file.startsWith('src/i18n/en') && !file.includes('content.en')) files.push(file);
  });
walk('src');

const parse = (file) =>
  ts.createSourceFile(file, fs.readFileSync(path.join(ROOT, file), 'utf8'), ts.ScriptTarget.Latest, true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
const load = (file) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(path.join(ROOT, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  const module = { exports: {} };
  new Function('module', 'exports', outputText)(module, module.exports);
  return module.exports.default;
};

const ui = new Map();
const content = new Map();
const leftovers = [];
files.sort().forEach((file) => {
  const source = parse(file);
  const at = (node) => `${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      const name = node.expression.getText();
      if (name === 'pick') return;
      if (name === 't' || name === 'tParts') {
        const [key, ...rest] = node.arguments;
        if (key && ts.isStringLiteralLike(key)) ui.set(key.text, ui.get(key.text) ?? at(node));
        rest.forEach(visit);
        return;
      }
    }
    if (ts.isTypeNode(node) || ts.isRegularExpressionLiteral(node)) return;
    const text = ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)
      ? node.text
      : '';
    if (HANGUL.test(text)) {
      if (CONTENT.includes(file)) {
        if (!isPlaceData(node)) content.set(text, content.get(text) ?? at(node));
      } else if (!KOREAN_DATA.includes(file)) {
        leftovers.push(`${at(node)} ${text.trim()}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
});

const en = load('src/i18n/en.ts');
const contentEn = load('src/i18n/content.en.ts');
// 기록에 한국어로 남아서 보여줄 때 바꾸는 시도, 대표 지역, 종목 이름
const regions = fs.readFileSync(path.join(ROOT, 'src/constants/regions.ts'), 'utf8');
[...regions.matchAll(/name: '([^']+)'/g)].forEach(([, name]) => content.set(name, 'src/constants/regions.ts'));
['국보', '보물', '사적', '명승', '천연기념물'].forEach((kind) => content.set(kind, 'src/i18n/heritage.ts'));

const slots = (text) => [...new Set(text.match(/\{\w+\}|<\/?b>/g) ?? [])].sort().join();
const problems = [];
const missing = { ui: [], content: [] };

ui.forEach((at, key) => {
  const entry = en[key];
  if (!entry) {
    missing.ui.push([at, key]);
    return;
  }
  (typeof entry === 'string' ? [entry] : [entry.one, entry.other]).forEach((text) => {
    // 조사처럼 영어에 필요 없는 자리는 빠져도 되지만, 없는 자리를 쓰면 안 된다.
    const extra = slots(text).split(',').filter((slot) => slot && !slots(key).split(',').includes(slot));
    if (extra.length) problems.push(`${at} 한국어에 없는 자리 ${extra}: ${key}`);
    if (HANGUL.test(text)) problems.push(`${at} 영어에 한글이 있어요: ${text}`);
  });
  if (typeof entry !== 'string' && !key.includes('{count}')) problems.push(`${at} {count}가 없는데 단수·복수로 나눴어요: ${key}`);
});
content.forEach((at, key) => {
  if (!contentEn[key]) missing.content.push([at, key]);
  else if (HANGUL.test(contentEn[key])) problems.push(`${at} 영어에 한글이 있어요: ${contentEn[key]}`);
});
Object.keys(en).filter((key) => !ui.has(key)).forEach((key) => problems.push(`en.ts 쓰지 않는 글: ${key}`));

const listed = process.argv[process.argv.indexOf('--list') + 1];
if (process.argv.includes('--list')) {
  missing[listed].forEach(([at, key]) => console.log(`${at.replace(/^src\//, '')}\t${key.replace(/\n/g, '\\n')}`));
  return;
}
missing.ui.concat(missing.content).forEach(([at, key]) => problems.push(`${at} 영어가 없어요: ${key}`));
leftovers.forEach((text) => problems.push(`${text} ← t()로 감싸지 않았어요`));
if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`\n${problems.length}개를 확인해 주세요.`);
  process.exitCode = 1;
  return;
}
console.log(`모두 괜찮아요. 화면 글 ${ui.size}개, 긴 글 ${content.size}개`);
