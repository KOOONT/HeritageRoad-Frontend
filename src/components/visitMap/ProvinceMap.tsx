import React from 'react';
import { Pressable, useWindowDimensions } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useTheme } from '@rneui/themed';

import { EAST_ISLANDS, PROVINCE_GRID, PROVINCE_LETTERS } from '../../constants/provinceGrid';

const ROW = Math.sqrt(3) / 2;
const PADDING = 1;
const WIDTH = Math.max(...PROVINCE_GRID.map((row) => row.length)) + 0.5 + PADDING * 2;
const HEIGHT = (PROVINCE_GRID.length - 1) * ROW + PADDING * 2;
export const MAP_RATIO = WIDTH / HEIGHT;

const x = (row: number, column: number) => PADDING + column + (row % 2 ? 0.5 : 0) + 0.25;
const y = (row: number) => PADDING + row * ROW;

/** 육각형 한 칸. 옆 칸과 살짝 떨어뜨려 벌집 무늬가 보이게 한다. */
const RADIUS = 0.53;
const hexagon = (cx: number, cy: number) => {
  const points = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i + Math.PI / 6;
    return `${(cx + RADIUS * Math.cos(angle)).toFixed(2)} ${(cy + RADIUS * Math.sin(angle)).toFixed(2)}`;
  });
  return `M${points.join('L')}Z`;
};

/** 누른 자리에서 이만큼(칸) 안에 있는 가장 가까운 칸을 고른다. 세종이나 섬처럼 작은 곳도 쉽게 눌린다. */
const TOUCH_REACH = 1.6;
const provinceAt = (px: number, py: number): string | null => {
  let found: string | null = null;
  let nearest = TOUCH_REACH;
  PROVINCE_GRID.forEach((cells, row) => {
    for (let column = 0; column < cells.length; column += 1) {
      const code = PROVINCE_LETTERS[cells[column]];
      const distance = code ? Math.hypot(x(row, column) - px, y(row) - py) : Infinity;
      if (distance < nearest) {
        nearest = distance;
        found = code;
      }
    }
  });
  return found;
};

/** 시도마다 육각형을 하나의 길로 이어, 16개만 그린다. */
const PATHS = Object.entries(PROVINCE_LETTERS).map(([letter, code]) => {
  let d = '';
  PROVINCE_GRID.forEach((cells, row) => {
    for (let column = 0; column < cells.length; column += 1) {
      if (cells[column] === letter) d += hexagon(x(row, column), y(row));
    }
  });
  return { code, d };
});

type Props = {
  /** 시도 코드(PROVINCES의 code)별 색 */
  colorOf: (code: string) => string;
  selected?: string | null;
  onPress: (code: string) => void;
  maxWidth?: number;
};

/** 시도별로 색을 칠한 한국 지도. 읽어 주기는 아래 시도 목록이 맡는다. */
const ProvinceMap = ({ colorOf, selected, onPress, maxWidth = 420 }: Props) => {
  const { theme } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.min(windowWidth - 60, maxWidth);
  const picked = PATHS.find(({ code }) => code === selected);

  return (
    <Pressable
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onPress={({ nativeEvent }) => {
        const scale = WIDTH / width;
        const code = provinceAt(nativeEvent.locationX * scale, nativeEvent.locationY * scale);
        if (code) onPress(code);
      }}
    >
      <Svg pointerEvents="none" width={width} height={width / MAP_RATIO} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <Rect
          x={x(0, EAST_ISLANDS.left)}
          y={y(EAST_ISLANDS.top) - 1.2}
          width={EAST_ISLANDS.right - EAST_ISLANDS.left}
          height={y(EAST_ISLANDS.bottom) - y(EAST_ISLANDS.top) + 2.4}
          rx={0.8}
          fill="none"
          stroke={theme.colors.grey3}
          strokeWidth={0.12}
        />
        {PATHS.map(({ code, d }) => (
          <Path key={code} d={d} fill={colorOf(code)} />
        ))}
        {/* 고른 시도: 굵은 테두리를 깔고 그 위에 다시 칠해서 바깥 선만 남긴다. */}
        {picked && (
          <>
            <Path d={picked.d} fill={theme.colors.black} stroke={theme.colors.black} strokeWidth={0.7} />
            <Path d={picked.d} fill={colorOf(picked.code)} stroke={colorOf(picked.code)} strokeWidth={0.12} />
          </>
        )}
      </Svg>
    </Pressable>
  );
};

export default ProvinceMap;
