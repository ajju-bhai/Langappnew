import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Rect, Stop } from 'react-native-svg';

interface Props {
  width: number;
  height: number;
}

const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <>
    <Ellipse cx={x} cy={y} rx={34 * s} ry={14 * s} fill="#ffffff" opacity={0.85} />
    <Ellipse cx={x - 18 * s} cy={y + 4 * s} rx={20 * s} ry={11 * s} fill="#ffffff" opacity={0.85} />
    <Ellipse cx={x + 20 * s} cy={y + 5 * s} rx={22 * s} ry={11 * s} fill="#ffffff" opacity={0.85} />
  </>
);

/** Sky at the top fading into rolling grass, with clouds and hills repeated down the scroll height. */
export function MapBackground({ width, height }: Props) {
  const band = 520;
  const bands = Math.max(1, Math.ceil(height / band));
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <LinearGradient id="mapBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7dd3fc" />
          <Stop offset="0.12" stopColor="#bae6fd" />
          <Stop offset="0.3" stopColor="#bbf7d0" />
          <Stop offset="1" stopColor="#86efac" />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={width} height={height} fill="url(#mapBg)" />
      {Array.from({ length: bands }, (_, i) => {
        const y0 = i * band;
        const left = i % 2 === 0;
        return (
          <React.Fragment key={i}>
            {i < 2 ? <Cloud x={left ? width * 0.25 : width * 0.75} y={y0 + 50} s={1.2} /> : null}
            <Ellipse cx={left ? -20 : width + 20} cy={y0 + 300} rx={width * 0.35} ry={90} fill="#4ade80" opacity={0.55} />
            <Ellipse cx={left ? width * 0.95 : width * 0.05} cy={y0 + 470} rx={width * 0.3} ry={70} fill="#22c55e" opacity={0.35} />
          </React.Fragment>
        );
      })}
    </Svg>
  );
}
