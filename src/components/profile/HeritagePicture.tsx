import React from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

import { PictureId } from '../../constants/profile';

/** 별이 뜬 밤의 첨성대 */
const Cheomseongdae = () => (
  <>
    <Rect width={100} height={100} fill="#22385C" />
    <Circle cx={76} cy={24} r={7} fill="#F6E3A1" />
    <G fill="#F6E3A1">
      <Circle cx={20} cy={26} r={1.6} />
      <Circle cx={32} cy={14} r={1.2} />
      <Circle cx={18} cy={48} r={1.2} />
      <Circle cx={83} cy={46} r={1.5} />
      <Circle cx={60} cy={12} r={1.3} />
    </G>
    <Path d="M0 82 Q50 74 100 82 V100 H0 Z" fill="#3F6B57" />
    <Rect x={27} y={80} width={46} height={5} fill="#B9A98B" />
    <Path d="M31 80 C31 62 39 54 40 31 H60 C61 54 69 62 69 80 Z" fill="#DCCDAE" />
    <Path d="M56 31 H60 C61 54 69 62 69 80 H60 C60 62 56 52 56 31 Z" fill="#C4B28F" />
    <G stroke="#A8966F" strokeWidth={0.9}>
      <Line x1={40} y1={38} x2={60} y2={38} />
      <Line x1={39} y1={45} x2={61} y2={45} />
      <Line x1={37.5} y1={52} x2={62.5} y2={52} />
      <Line x1={35.5} y1={59} x2={64.5} y2={59} />
      <Line x1={33} y1={66} x2={67} y2={66} />
      <Line x1={31.5} y1={73} x2={68.5} y2={73} />
    </G>
    <Rect x={45.5} y={47} width={9} height={9} fill="#2B2B2B" />
    <Rect x={37} y={27} width={26} height={4} fill="#DCCDAE" />
    <Rect x={38.5} y={22.5} width={23} height={4} fill="#C4B28F" />
  </>
);

/** 삼층석탑 */
const Pagoda = () => (
  <>
    <Rect width={100} height={100} fill="#CFE3D4" />
    <Path d="M0 74 Q26 52 52 70 T100 62 V100 H0 Z" fill="#8FB79A" />
    <Path d="M0 86 H100 V100 H0 Z" fill="#5F8F70" />
    <G fill="#E9E4D8">
      <Rect x={26} y={80} width={48} height={8} />
      <Rect x={32} y={70} width={36} height={10} />
      <Rect x={38} y={55} width={24} height={11} />
      <Rect x={41} y={41} width={18} height={8} />
      <Rect x={43.5} y={29} width={13} height={6} />
    </G>
    <G fill="#B8B19F">
      <Rect x={29} y={77.5} width={42} height={3} />
      <Path d="M27 65 L33 70 H67 L73 65 Z" />
      <Path d="M31 50 L37 55 H63 L69 50 Z" />
      <Path d="M35 36.5 L41 41 H59 L65 36.5 Z" />
    </G>
    <G fill="#D3CCBA">
      <Path d="M27 65 Q36 63 38 60 H62 Q64 63 73 65 Z" />
      <Path d="M31 50 Q39 48 41 45.5 H59 Q61 48 69 50 Z" />
      <Path d="M35 36.5 Q42 34.5 43.5 32 H56.5 Q58 34.5 65 36.5 Z" />
      <Path d="M39.5 28.5 Q45 26 47 23 H53 Q55 26 60.5 28.5 Z" />
    </G>
    <Rect x={49} y={11} width={2} height={12} fill="#8D8673" />
    <Circle cx={50} cy={17} r={2.6} fill="#8D8673" />
    <Rect x={46} y={56.5} width={8} height={9} fill="#C9C2B0" />
  </>
);

/** 돌로 쌓은 문 위에 누각이 있는 성문 */
const Gate = () => (
  <>
    <Rect width={100} height={100} fill="#F4C987" />
    <Circle cx={50} cy={30} r={19} fill="#F9E0B4" />
    <Path d="M0 88 H100 V100 H0 Z" fill="#A9825A" />
    <Path d="M14 60 H86 L90 88 H10 Z" fill="#CBBFA8" />
    <G stroke="#A99C82" strokeWidth={0.9}>
      <Line x1={13} y1={67} x2={87} y2={67} />
      <Line x1={12} y1={74} x2={88} y2={74} />
      <Line x1={11} y1={81} x2={89} y2={81} />
    </G>
    <Path d="M40 88 V75 A10 10 0 0 1 60 75 V88 Z" fill="#3A2E28" />
    <Rect x={23} y={49} width={54} height={11} fill="#3E7467" />
    <G fill="#B5402F">
      <Rect x={24} y={49} width={3.4} height={11} />
      <Rect x={36.5} y={49} width={3.4} height={11} />
      <Rect x={48.3} y={49} width={3.4} height={11} />
      <Rect x={60} y={49} width={3.4} height={11} />
      <Rect x={72.6} y={49} width={3.4} height={11} />
    </G>
    <Path d="M10 49 Q24 46 29 39 H71 Q76 46 90 49 Q50 52 10 49 Z" fill="#33454F" />
    <Rect x={30} y={31} width={40} height={8} fill="#3E7467" />
    <G fill="#B5402F">
      <Rect x={31} y={31} width={3} height={8} />
      <Rect x={43} y={31} width={3} height={8} />
      <Rect x={54} y={31} width={3} height={8} />
      <Rect x={66} y={31} width={3} height={8} />
    </G>
    <Path d="M17 31 Q31 27 36 19 H64 Q69 27 83 31 Q50 34 17 31 Z" fill="#33454F" />
    <Rect x={34} y={16.5} width={32} height={3.5} rx={1.5} fill="#24333B" />
  </>
);

/** 범종 */
const Bell = () => (
  <>
    <Rect width={100} height={100} fill="#EAD9C4" />
    <Rect x={8} y={10} width={84} height={6} fill="#A2543D" />
    <Path d="M43 16 V24 M57 16 V24" stroke="#6B4A38" strokeWidth={2.4} />
    <Path d="M42 27 Q42 18 50 18 Q58 18 58 27" stroke="#3D6156" strokeWidth={4.5} fill="none" />
    <Path d="M30 84 C28 62 28 40 36 30 Q50 23 64 30 C72 40 72 62 70 84 Z" fill="#5C8B7C" />
    <Path d="M58 27.4 Q61.5 28.4 64 30 C72 40 72 62 70 84 H60 C63 62 63 42 58 27.4 Z" fill="#497367" />
    <Path d="M33.4 34 Q50 28 66.6 34 L67.7 38 Q50 32 32.3 38 Z" fill="#A9CDBB" />
    <Path d="M29.5 76 Q50 81 70.5 76 L70 84 Q50 89 30 84 Z" fill="#A9CDBB" />
    <G fill="#A9CDBB">
      <Circle cx={39} cy={44} r={1.7} />
      <Circle cx={44} cy={45} r={1.7} />
      <Circle cx={39} cy={49.5} r={1.7} />
      <Circle cx={44} cy={50.5} r={1.7} />
      <Circle cx={56} cy={45} r={1.7} />
      <Circle cx={61} cy={44} r={1.7} />
      <Circle cx={56} cy={50.5} r={1.7} />
      <Circle cx={61} cy={49.5} r={1.7} />
    </G>
    <Circle cx={50} cy={64} r={7} fill="#A9CDBB" />
    <Circle cx={50} cy={64} r={3} fill="#497367" />
    <G stroke="#C98B5E" strokeWidth={2} fill="none" strokeLinecap="round">
      <Path d="M22 56 Q18 64 22 72" />
      <Path d="M15 52 Q9 64 15 76" />
      <Path d="M78 56 Q82 64 78 72" />
      <Path d="M85 52 Q91 64 85 76" />
    </G>
  </>
);

/** 둥근 무늬를 새긴 청자 매병 */
const Celadon = () => (
  <>
    <Rect width={100} height={100} fill="#F3E9DA" />
    <Path d="M0 82 H100 V100 H0 Z" fill="#C79A6D" />
    <Ellipse cx={50} cy={86} rx={20} ry={3} fill="#A97E54" />
    <Path
      d="M43 18 H57 L55.5 25 C70 28 75 38 72 50 C69 63 61 68 62 86 H38 C39 68 31 63 28 50 C25 38 30 28 44.5 25 Z"
      fill="#7FB3A1"
    />
    <Path
      d="M57 25.4 C70 28 75 38 72 50 C69 63 61 68 62 86 H55 C54 68 62 61 64 49 C66 38 63 30 57 25.4 Z"
      fill="#669C8A"
    />
    <Rect x={41} y={15} width={18} height={4.5} rx={2} fill="#669C8A" />
    <G stroke="#F4FAF6" strokeWidth={1.1} fill="none">
      <Circle cx={37} cy={41} r={4.6} />
      <Circle cx={50} cy={43} r={4.6} />
      <Circle cx={63} cy={41} r={4.6} />
      <Circle cx={43.5} cy={53.5} r={4.6} />
      <Circle cx={56.5} cy={53.5} r={4.6} />
      <Circle cx={50} cy={64} r={4.6} />
      <Path d="M34.6 41.6 Q35.8 39.4 37 41.4 Q38.2 39.4 39.4 41.6" strokeLinecap="round" />
      <Path d="M47.6 43.6 Q48.8 41.4 50 43.4 Q51.2 41.4 52.4 43.6" strokeLinecap="round" />
      <Path d="M60.6 41.6 Q61.8 39.4 63 41.4 Q64.2 39.4 65.4 41.6" strokeLinecap="round" />
      <Path d="M41.1 54.1 Q42.3 51.9 43.5 53.9 Q44.7 51.9 45.9 54.1" strokeLinecap="round" />
      <Path d="M54.1 54.1 Q55.3 51.9 56.5 53.9 Q57.7 51.9 58.9 54.1" strokeLinecap="round" />
      <Path d="M47.6 64.6 Q48.8 62.4 50 64.4 Q51.2 62.4 52.4 64.6" strokeLinecap="round" />
      <Path d="M39.6 78 Q50 81 60.4 78" />
      <Path d="M37 32 Q50 36 63 32" />
    </G>
  </>
);

/** 웃는 얼굴을 새긴 기와 */
const Smile = () => (
  <>
    <Rect width={100} height={100} fill="#B8573C" />
    <Path d="M50 13 A37 37 0 1 0 66 83.4 L62 75 L71 70 L70 62 L83 66.8 A37 37 0 0 0 50 13 Z" fill="#A9764F" />
    <Path d="M50 18 A32 32 0 1 0 60 80.4 L57 73 L67 67 L65.5 58 L80.2 60.5 A32 32 0 0 0 50 18 Z" fill="#E3BD93" />
    <G stroke="#7A4B31" strokeLinecap="round" fill="none">
      <Path d="M31 39 Q37 34 44 38" strokeWidth={2.6} />
      <Path d="M56 38 Q63 34 69 39" strokeWidth={2.6} />
      <Path d="M32.5 46 Q38 42 43.5 46 Q38 49.5 32.5 46 Z" strokeWidth={2} fill="#F3DDC2" />
      <Path d="M56.5 46 Q62 42 67.5 46 Q62 49.5 56.5 46 Z" strokeWidth={2} fill="#F3DDC2" />
      <Path d="M48.5 42 Q47.5 53 45.5 56 Q50 59.5 54.5 56" strokeWidth={2.4} />
      <Path d="M36 62 Q47 73 59 64" strokeWidth={3} />
    </G>
    <G fill="#7A4B31">
      <Circle cx={38} cy={45.9} r={1.7} />
      <Circle cx={62} cy={45.9} r={1.7} />
    </G>
    <Circle cx={31.5} cy={57} r={4} fill="#D79A72" />
  </>
);

/** 밤하늘 아래 놓인 달항아리. 실제 항아리처럼 좌우가 조금 다르다. */
const MoonJar = () => (
  <>
    <Rect width={100} height={100} fill="#3B4A6B" />
    <Circle cx={50} cy={50} r={43} fill="#4A5B80" />
    <Path d="M0 84 H100 V100 H0 Z" fill="#8A5F43" />
    <Ellipse cx={50} cy={87} rx={24} ry={3} fill="#6E4932" />
    <Path
      d="M39 19 H61 L60 25 C75 29 83 40 82.5 53 C82 67 72 79 60 82 L59.5 87 H40.5 L40 82 C27 78 18.5 67 18 54 C17.5 40 26 29 40 25 Z"
      fill="#F6F3EB"
    />
    <Path
      d="M60 25 C75 29 83 40 82.5 53 C82 67 72 79 60 82 L59.5 87 H52 C67 77 73 66 73 52 C73 40 69 31 60 25 Z"
      fill="#DDD8CC"
    />
    <Path d="M18.4 56 Q50 61 82.2 55" stroke="#D5CFC1" strokeWidth={1.1} fill="none" />
    <Path d="M40 25 Q50 27.5 60 25" stroke="#CBC4B4" strokeWidth={1.3} fill="none" />
    <Ellipse cx={34} cy={42} rx={5} ry={8} fill="#FFFFFF" transform="rotate(28 34 42)" />
  </>
);

/** 네모 난간 위에 팔각과 둥근 돌을 올린 다보탑 */
const Dabotap = () => (
  <>
    <Rect width={100} height={100} fill="#F3D9C9" />
    <Circle cx={74} cy={25} r={9} fill="#EFA98A" />
    <Path d="M0 78 Q24 64 50 75 T100 70 V100 H0 Z" fill="#94A878" />
    <Path d="M0 89 H100 V100 H0 Z" fill="#6E8658" />
    <G fill="#E4DDCD">
      <Rect x={24} y={76} width={52} height={14} />
      <Rect x={31} y={61} width={6} height={15} />
      <Rect x={63} y={61} width={6} height={15} />
      <Rect x={46} y={61} width={8} height={15} />
      <Rect x={36} y={46} width={28} height={8} />
      <Path d="M42 38 H58 L56 46 H44 Z" />
      <Rect x={45} y={27} width={10} height={7} />
    </G>
    <G fill="#C3BAA5">
      <Path d="M41 90 V84 H44 V81 H47 V78 H53 V81 H56 V84 H59 V90 Z" />
      <Rect x={22} y={74} width={56} height={3.4} />
      <Path d="M23 60 L29 54 H71 L77 60 L73 62.5 H27 Z" />
      <Path d="M35 38.5 L40 35 H60 L65 38.5 L62 40.5 H38 Z" />
      <Path d="M33 26.5 L43 21 H57 L67 26.5 L62 29 H38 Z" />
    </G>
    <G stroke="#A79D86" strokeWidth={1} fill="none">
      <Path d="M36 49.5 H64" />
      <Path d="M41 46.5 V54 M46 46.5 V54 M50 46.5 V54 M54 46.5 V54 M59 46.5 V54" />
    </G>
    <G fill="#A79D86">
      <Rect x={48.9} y={7} width={2.2} height={14} />
      <Ellipse cx={50} cy={18.5} rx={5} ry={1.7} />
      <Ellipse cx={50} cy={14.5} rx={3.8} ry={1.4} />
      <Circle cx={50} cy={9.5} r={2} />
    </G>
  </>
);

/** 한글 자모를 크게 쓴 옛 책. 옛 책이라 오른쪽을 실로 묶었다. 실제 책의 글은 옮기지 않았다. */
const Book = () => (
  <>
    <Rect width={100} height={100} fill="#8FA9B8" />
    <Path d="M0 78 H100 V100 H0 Z" fill="#7A5038" />
    <Path d="M77 17 H23 A3 3 0 0 0 20 20 V83 A3 3 0 0 0 23 86 H77 Z" fill="#5B3A29" />
    <Path d="M77 14 H26 A3 3 0 0 0 23 17 V80 A3 3 0 0 0 26 83 H77 Z" fill="#F4E7C6" />
    <Rect x={68} y={14} width={9} height={69} fill="#E2CD9C" />
    <G stroke="#A93B2B" strokeWidth={1.6}>
      <Line x1={68} y1={14} x2={68} y2={83} />
      <Line x1={68} y1={22} x2={77} y2={22} />
      <Line x1={68} y1={35} x2={77} y2={35} />
      <Line x1={68} y1={48.5} x2={77} y2={48.5} />
      <Line x1={68} y1={62} x2={77} y2={62} />
      <Line x1={68} y1={75} x2={77} y2={75} />
    </G>
    <Rect x={28} y={19} width={35} height={59} stroke="#B9A06C" strokeWidth={1.2} fill="none" />
    <Line x1={45.5} y1={19} x2={45.5} y2={78} stroke="#B9A06C" strokeWidth={1} />
    <G stroke="#2F2723" strokeWidth={3} fill="none" strokeLinecap="square">
      <Path d="M50 26 H59 V34" />
      <Path d="M50 42 V50 H59" />
      <Path d="M50 58 H59 V67 H50 Z" />
      <Path d="M37 26 L32.5 34 M37 26 L41.5 34" />
      <Circle cx={37} cy={46} r={4.6} />
      <Path d="M32.5 60 H41.5 M37 60 V67" />
    </G>
  </>
);

/** 나란히 꽂은 대장경판과 앞에 놓은 한 장. 글자는 획으로만 나타냈다. */
const Woodblock = () => (
  <>
    <Rect width={100} height={100} fill="#D9C6A5" />
    <Rect x={6} y={10} width={88} height={34} fill="#5A3B28" />
    <G fill="#8C6242">
      <Rect x={10} y={14} width={6} height={27} />
      <Rect x={18} y={14} width={6} height={27} />
      <Rect x={26} y={14} width={6} height={27} />
      <Rect x={34} y={14} width={6} height={27} />
      <Rect x={42} y={14} width={6} height={27} />
      <Rect x={52} y={14} width={6} height={27} />
      <Rect x={60} y={14} width={6} height={27} />
      <Rect x={68} y={14} width={6} height={27} />
      <Rect x={76} y={14} width={6} height={27} />
      <Rect x={84} y={14} width={6} height={27} />
    </G>
    <Rect x={6} y={41} width={88} height={4} fill="#40291B" />
    <Path d="M0 84 H100 V100 H0 Z" fill="#B08E62" />
    <Rect x={17} y={54} width={66} height={31} fill="#4A2F20" />
    <Rect x={12} y={51} width={8} height={37} rx={1.5} fill="#7A5236" />
    <Rect x={80} y={51} width={8} height={37} rx={1.5} fill="#7A5236" />
    <Rect x={22} y={57} width={56} height={25} fill="#6B452E" />
    <G stroke="#E9D3AC" strokeWidth={2.6} strokeDasharray="2.6 1.7">
      <Line x1={27} y1={60} x2={27} y2={80} />
      <Line x1={33.6} y1={60} x2={33.6} y2={80} />
      <Line x1={40.2} y1={60} x2={40.2} y2={80} />
      <Line x1={46.8} y1={60} x2={46.8} y2={80} />
      <Line x1={53.4} y1={60} x2={53.4} y2={80} />
      <Line x1={60} y1={60} x2={60} y2={80} />
      <Line x1={66.6} y1={60} x2={66.6} y2={80} />
      <Line x1={73.2} y1={60} x2={73.2} y2={80} />
    </G>
  </>
);

const PICTURES: Record<PictureId, () => React.JSX.Element> = {
  cheomseongdae: Cheomseongdae,
  pagoda: Pagoda,
  gate: Gate,
  bell: Bell,
  celadon: Celadon,
  smile: Smile,
  'moon-jar': MoonJar,
  dabotap: Dabotap,
  book: Book,
  woodblock: Woodblock,
};

/** 프로필에 쓰는 유산 그림. 직접 그린 것이라 사진 저작권과 상관없다. */
const HeritagePicture = ({ id, size }: { id: PictureId; size: number }) => {
  const Picture = PICTURES[id];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Picture />
    </Svg>
  );
};

export default HeritagePicture;
