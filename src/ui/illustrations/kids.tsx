import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { registerSvgRenderer } from '../../components/Picture';
import { ILLUSTRATION_COMPONENTS } from './index';

/** Custom drawings for the kids picture registry (100x100 viewBox, flat colours). */
interface P {
  size?: number;
}
const Frame = ({ size = 120, label, children }: { size?: number; label: string; children: React.ReactNode }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel={label} accessible>
    {children}
  </Svg>
);

export const Jam = ({ size }: P) => (
  <Frame size={size} label="jam">
    <Rect x={26} y={30} width={48} height={56} rx={10} fill="#fecdd3" stroke="#9f1239" strokeWidth={3} />
    <Rect x={30} y={44} width={40} height={38} rx={7} fill="#be123c" />
    <Rect x={22} y={20} width={56} height={14} rx={5} fill="#a78bfa" stroke="#5b21b6" strokeWidth={3} />
    <Rect x={34} y={52} width={32} height={20} rx={4} fill="#fff7ed" />
    <Circle cx={38} cy={50} r={3} fill="#fda4af" />
    <Circle cx={60} cy={76} r={2.5} fill="#fda4af" />
  </Frame>
);

export const Fan = ({ size }: P) => (
  <Frame size={size} label="fan">
    <Rect x={44} y={62} width={12} height={26} rx={4} fill="#475569" />
    <Rect x={32} y={86} width={36} height={7} rx={3} fill="#475569" />
    <Circle cx={50} cy={40} r={30} fill="#e0f2fe" stroke="#0369a1" strokeWidth={3} />
    <G fill="#38bdf8">
      <Path d="M50 40 C 40 22 56 14 58 30 Z" />
      <Path d="M50 40 C 68 30 74 46 58 48 Z" />
      <Path d="M50 40 C 54 60 36 62 36 48 Z" />
    </G>
    <Circle cx={50} cy={40} r={5} fill="#0369a1" />
  </Frame>
);

export const Wig = ({ size }: P) => (
  <Frame size={size} label="wig">
    <Path d="M20 70 C 6 40 22 12 50 12 C 78 12 94 40 80 70 C 74 62 70 50 70 42 C 56 44 40 40 30 30 C 30 46 28 60 20 70 Z" fill="#f59e0b" />
    <Path d="M20 70 C 14 80 22 90 30 82 M80 70 C 86 80 78 90 70 82" stroke="#f59e0b" strokeWidth={8} strokeLinecap="round" fill="none" />
    <Path d="M36 22 C 44 18 56 18 64 22" stroke="#fde68a" strokeWidth={4} strokeLinecap="round" fill="none" />
  </Frame>
);

export const Log = ({ size }: P) => (
  <Frame size={size} label="log">
    <Rect x={12} y={34} width={70} height={36} rx={6} fill="#a16207" />
    <Path d="M20 44 L70 44 M20 58 L66 58" stroke="#713f12" strokeWidth={3} strokeLinecap="round" />
    <Ellipse cx={80} cy={52} rx={12} ry={18} fill="#fcd34d" stroke="#a16207" strokeWidth={3} />
    <Ellipse cx={80} cy={52} rx={7} ry={11} fill="none" stroke="#a16207" strokeWidth={2} />
    <Ellipse cx={80} cy={52} rx={2.5} ry={4} fill="#a16207" />
  </Frame>
);

export const Mop = ({ size }: P) => (
  <Frame size={size} label="mop">
    <Rect x={47} y={6} width={6} height={56} rx={3} fill="#92400e" />
    <Rect x={34} y={58} width={32} height={8} rx={3} fill="#64748b" />
    <G stroke="#38bdf8" strokeWidth={5} strokeLinecap="round">
      <Path d="M36 68 L30 92" />
      <Path d="M43 68 L40 94" />
      <Path d="M50 68 L50 95" />
      <Path d="M57 68 L60 94" />
      <Path d="M64 68 L70 92" />
    </G>
  </Frame>
);

export const Hut = ({ size }: P) => (
  <Frame size={size} label="hut">
    <Path d="M10 52 L50 14 L90 52 Z" fill="#ca8a04" stroke="#713f12" strokeWidth={3} strokeLinejoin="round" />
    <Rect x={20} y={50} width={60} height={38} fill="#fde68a" stroke="#713f12" strokeWidth={3} />
    <Path d="M42 88 L42 66 C 42 58 58 58 58 66 L58 88 Z" fill="#92400e" />
    <Path d="M28 58 L28 84 M72 58 L72 84" stroke="#a16207" strokeWidth={3} />
  </Frame>
);

export const Rug = ({ size }: P) => (
  <Frame size={size} label="rug">
    <Rect x={14} y={30} width={72} height={44} rx={8} fill="#7c3aed" />
    <Rect x={22} y={38} width={56} height={28} rx={5} fill="#c4b5fd" />
    <Rect x={32} y={45} width={36} height={14} rx={4} fill="#f97316" />
    <G stroke="#7c3aed" strokeWidth={3} strokeLinecap="round">
      <Path d="M20 76 L20 86 M30 76 L30 86 M40 76 L40 86 M50 76 L50 86 M60 76 L60 86 M70 76 L70 86 M80 76 L80 86" />
      <Path d="M20 18 L20 28 M30 18 L30 28 M40 18 L40 28 M50 18 L50 28 M60 18 L60 28 M70 18 L70 28 M80 18 L80 28" />
    </G>
  </Frame>
);

export const KIDS_ILLUSTRATION_COMPONENTS: Readonly<Record<string, (p: P) => React.JSX.Element>> = {
  jam: Jam,
  fan: Fan,
  wig: Wig,
  log: Log,
  mop: Mop,
  hut: Hut,
  rug: Rug,
};

/**
 * Call once at app start (app/_layout.tsx): lets `Picture` draw both the shared illustrations
 * (sun, cat, ...) and the kids drawings above. Returns an unregister function.
 */
export function registerKidsIllustrations(): () => void {
  return registerSvgRenderer((svgId, size) => {
    const C = KIDS_ILLUSTRATION_COMPONENTS[svgId] ?? ILLUSTRATION_COMPONENTS[svgId];
    return C ? <C size={size} /> : null;
  });
}
