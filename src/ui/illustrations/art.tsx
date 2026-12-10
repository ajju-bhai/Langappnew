import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

/** All drawings use a 100x100 viewBox and flat colours. */
export interface ArtProps {
  size?: number;
}

const Frame = ({ size = 120, children, label }: { size?: number; children: React.ReactNode; label: string }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel={label} accessible>
    {children}
  </Svg>
);

const Face = ({ cx, cy, s = 1 }: { cx: number; cy: number; s?: number }) => (
  <G>
    <Circle cx={cx - 8 * s} cy={cy} r={2.6 * s} fill="#1f2937" />
    <Circle cx={cx + 8 * s} cy={cy} r={2.6 * s} fill="#1f2937" />
    <Path d={`M ${cx - 6 * s} ${cy + 7 * s} Q ${cx} ${cy + 13 * s} ${cx + 6 * s} ${cy + 7 * s}`} stroke="#1f2937" strokeWidth={2.2 * s} fill="none" strokeLinecap="round" />
  </G>
);

export const Sun = ({ size }: ArtProps) => {
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <Frame size={size} label="sun">
      {rays.map((a) => (
        <Rect key={a} x={48} y={6} width={4} height={14} rx={2} fill="#fbbf24" transform={`rotate(${a} 50 50)`} />
      ))}
      <Circle cx={50} cy={50} r={26} fill="#facc15" />
      <Circle cx={37} cy={58} r={4} fill="#fb923c" opacity={0.5} />
      <Circle cx={63} cy={58} r={4} fill="#fb923c" opacity={0.5} />
      <Face cx={50} cy={46} />
    </Frame>
  );
};

export const Apple = ({ size }: ArtProps) => (
  <Frame size={size} label="apple">
    <Path d="M50 28 C 34 16 12 28 14 52 C 16 76 34 92 50 86 C 66 92 84 76 86 52 C 88 28 66 16 50 28 Z" fill="#ef4444" />
    <Path d="M30 40 C 26 48 28 58 32 62" stroke="#fca5a5" strokeWidth={4} fill="none" strokeLinecap="round" />
    <Path d="M50 28 C 50 20 52 14 56 8" stroke="#78350f" strokeWidth={4} fill="none" strokeLinecap="round" />
    <Path d="M56 16 C 64 6 78 8 80 14 C 72 22 62 22 56 16 Z" fill="#22c55e" />
  </Frame>
);

export const Tiger = ({ size }: ArtProps) => (
  <Frame size={size} label="tiger">
    <Circle cx={22} cy={26} r={11} fill="#f97316" />
    <Circle cx={78} cy={26} r={11} fill="#f97316" />
    <Circle cx={22} cy={26} r={5} fill="#fde68a" />
    <Circle cx={78} cy={26} r={5} fill="#fde68a" />
    <Ellipse cx={50} cy={54} rx={36} ry={34} fill="#fb923c" />
    <Ellipse cx={50} cy={68} rx={20} ry={15} fill="#fff7ed" />
    <Path d="M50 22 L50 36 M38 24 L41 36 M62 24 L59 36" stroke="#1f2937" strokeWidth={4} strokeLinecap="round" />
    <Path d="M14 48 L26 52 M14 60 L26 60 M86 48 L74 52 M86 60 L74 60" stroke="#1f2937" strokeWidth={4} strokeLinecap="round" />
    <Circle cx={37} cy={50} r={4} fill="#1f2937" />
    <Circle cx={63} cy={50} r={4} fill="#1f2937" />
    <Polygon points="44,62 56,62 50,70" fill="#1f2937" />
    <Path d="M50 70 L50 74 M42 78 Q50 82 58 78" stroke="#1f2937" strokeWidth={2.5} fill="none" strokeLinecap="round" />
  </Frame>
);

export const Pig = ({ size }: ArtProps) => (
  <Frame size={size} label="pig">
    <Path d="M18 34 L30 14 L44 28 Z" fill="#f472b6" />
    <Path d="M82 34 L70 14 L56 28 Z" fill="#f472b6" />
    <Circle cx={50} cy={54} r={36} fill="#f9a8d4" />
    <Ellipse cx={50} cy={62} rx={17} ry={12} fill="#f472b6" />
    <Ellipse cx={44} cy={62} rx={3} ry={4.5} fill="#be185d" />
    <Ellipse cx={56} cy={62} rx={3} ry={4.5} fill="#be185d" />
    <Circle cx={34} cy={44} r={4} fill="#1f2937" />
    <Circle cx={66} cy={44} r={4} fill="#1f2937" />
    <Circle cx={26} cy={58} r={5} fill="#fb7185" opacity={0.5} />
    <Circle cx={74} cy={58} r={5} fill="#fb7185" opacity={0.5} />
  </Frame>
);

export const Igloo = ({ size }: ArtProps) => (
  <Frame size={size} label="igloo">
    <Rect x={0} y={78} width={100} height={22} fill="#e0f2fe" />
    <Path d="M10 80 A 40 40 0 0 1 90 80 Z" fill="#f8fafc" stroke="#bae6fd" strokeWidth={3} />
    <Path d="M18 60 L82 60 M26 44 L74 44 M50 40 L50 60 M32 60 L30 80 M68 60 L70 80 M42 60 L40 80 M58 60 L60 80" stroke="#bae6fd" strokeWidth={2} fill="none" />
    <Path d="M38 80 L38 70 A 12 12 0 0 1 62 70 L62 80 Z" fill="#475569" />
    <Path d="M30 85 L70 85" stroke="#bae6fd" strokeWidth={3} strokeLinecap="round" />
  </Frame>
);

export const Nest = ({ size }: ArtProps) => (
  <Frame size={size} label="nest">
    <Ellipse cx={34} cy={52} rx={9} ry={12} fill="#e0f2fe" stroke="#bae6fd" strokeWidth={2} />
    <Ellipse cx={52} cy={48} rx={9} ry={12} fill="#fef9c3" stroke="#fde68a" strokeWidth={2} />
    <Ellipse cx={68} cy={53} rx={9} ry={12} fill="#e0f2fe" stroke="#bae6fd" strokeWidth={2} />
    <Path d="M8 56 Q50 100 92 56 Q50 70 8 56 Z" fill="#a16207" />
    <Path d="M14 60 Q50 86 86 60 M20 68 Q50 90 80 68 M10 56 Q50 72 90 56" stroke="#713f12" strokeWidth={3} fill="none" strokeLinecap="round" />
    <Path d="M24 76 L76 76" stroke="#d97706" strokeWidth={2.5} strokeLinecap="round" />
  </Frame>
);

export const Cat = ({ size }: ArtProps) => (
  <Frame size={size} label="cat">
    <Polygon points="16,40 20,10 42,28" fill="#9ca3af" />
    <Polygon points="84,40 80,10 58,28" fill="#9ca3af" />
    <Polygon points="22,32 24,18 34,27" fill="#fbcfe8" />
    <Polygon points="78,32 76,18 66,27" fill="#fbcfe8" />
    <Ellipse cx={50} cy={56} rx={36} ry={32} fill="#d1d5db" />
    <Circle cx={36} cy={50} r={5} fill="#fde047" />
    <Circle cx={64} cy={50} r={5} fill="#fde047" />
    <Ellipse cx={36} cy={50} rx={1.8} ry={4} fill="#1f2937" />
    <Ellipse cx={64} cy={50} rx={1.8} ry={4} fill="#1f2937" />
    <Polygon points="46,60 54,60 50,65" fill="#f472b6" />
    <Path d="M50 65 Q44 72 38 68 M50 65 Q56 72 62 68" stroke="#1f2937" strokeWidth={2} fill="none" strokeLinecap="round" />
    <Path d="M12 58 L30 60 M12 68 L30 65 M88 58 L70 60 M88 68 L70 65" stroke="#6b7280" strokeWidth={2} strokeLinecap="round" />
  </Frame>
);

export const Dog = ({ size }: ArtProps) => (
  <Frame size={size} label="dog">
    <Ellipse cx={20} cy={46} rx={12} ry={24} fill="#92400e" transform="rotate(12 20 46)" />
    <Ellipse cx={80} cy={46} rx={12} ry={24} fill="#92400e" transform="rotate(-12 80 46)" />
    <Ellipse cx={50} cy={50} rx={31} ry={34} fill="#d6a068" />
    <Ellipse cx={50} cy={66} rx={18} ry={14} fill="#fde8c8" />
    <Circle cx={38} cy={44} r={4.5} fill="#1f2937" />
    <Circle cx={62} cy={44} r={4.5} fill="#1f2937" />
    <Ellipse cx={50} cy={60} rx={7} ry={5} fill="#1f2937" />
    <Path d="M50 65 L50 70 M42 72 Q50 78 58 72" stroke="#1f2937" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    <Path d="M46 76 Q50 90 54 76 Z" fill="#fb7185" />
  </Frame>
);

export const MapArt = ({ size }: ArtProps) => (
  <Frame size={size} label="map">
    <Path d="M8 22 L36 14 L64 24 L92 14 L92 78 L64 88 L36 78 L8 86 Z" fill="#fde68a" stroke="#b45309" strokeWidth={3} strokeLinejoin="round" />
    <Path d="M36 14 L36 78 M64 24 L64 88" stroke="#d97706" strokeWidth={2} />
    <Path d="M16 66 Q28 40 44 56 T76 40" stroke="#b91c1c" strokeWidth={3} strokeDasharray="2 6" strokeLinecap="round" fill="none" />
    <Path d="M70 32 L84 48 M84 32 L70 48" stroke="#dc2626" strokeWidth={5} strokeLinecap="round" />
  </Frame>
);

export const Hen = ({ size }: ArtProps) => (
  <Frame size={size} label="hen">
    <Path d="M16 64 Q8 40 24 30 Q50 14 74 34 Q92 50 82 74 Q70 92 40 90 Q20 88 16 64 Z" fill="#c2763a" />
    <Path d="M30 62 Q44 80 66 66 Q56 52 30 62 Z" fill="#a85f27" />
    <Circle cx={66} cy={36} r={13} fill="#d98842" />
    <Path d="M58 24 Q60 12 66 20 Q70 8 74 20 Q80 14 78 26 Z" fill="#dc2626" />
    <Polygon points="76,36 90,40 76,46" fill="#facc15" />
    <Path d="M68 46 Q70 56 66 56 Q62 50 66 46 Z" fill="#dc2626" />
    <Circle cx={65} cy={33} r={2.8} fill="#1f2937" />
    <Path d="M38 90 L38 96 M52 90 L52 96" stroke="#f59e0b" strokeWidth={3} strokeLinecap="round" />
  </Frame>
);

export const Pin = ({ size }: ArtProps) => (
  <Frame size={size} label="pin">
    <Path d="M46 52 L50 94 L54 52 Z" fill="#9ca3af" />
    <Ellipse cx={50} cy={50} rx={20} ry={7} fill="#b91c1c" />
    <Path d="M32 50 L36 22 Q50 10 64 22 L68 50 Z" fill="#ef4444" />
    <Ellipse cx={50} cy={22} rx={14} ry={7} fill="#f87171" />
    <Path d="M40 28 L42 44" stroke="#fecaca" strokeWidth={3} strokeLinecap="round" />
  </Frame>
);

/** "sat": a person sitting on a chair. */
export const Sat = ({ size }: ArtProps) => (
  <Frame size={size} label="sat">
    <Path d="M56 40 L56 86 M84 62 L84 86 M56 62 L88 62" stroke="#92400e" strokeWidth={5} strokeLinecap="round" fill="none" />
    <Circle cx={36} cy={24} r={12} fill="#fcd9b6" />
    <Path d="M24 20 Q36 6 48 20 Q38 16 24 20 Z" fill="#78350f" />
    <Circle cx={32} cy={25} r={1.8} fill="#1f2937" />
    <Circle cx={40} cy={25} r={1.8} fill="#1f2937" />
    <Path d="M32 30 Q36 33 40 30" stroke="#1f2937" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    <Path d="M30 38 L44 38 L50 62 L30 62 Z" fill="#3b82f6" />
    <Path d="M32 62 L68 62 L70 74" stroke="#1d4ed8" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <Rect x={66} y={74} width={10} height={6} rx={3} fill="#1f2937" />
    <Path d="M32 44 L46 56" stroke="#fcd9b6" strokeWidth={5} strokeLinecap="round" />
  </Frame>
);

const Blob = ({ size, fill, dark, label }: { size?: number; fill: string; dark: string; label: string }) => (
  <Frame size={size} label={label}>
    <Path d="M50 10 C 66 6 88 18 90 40 C 96 56 84 84 62 90 C 44 96 14 84 10 60 C 6 36 24 14 50 10 Z" fill={fill} />
    <Path d="M22 78 C 14 70 12 62 14 54" stroke={dark} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />
    <Ellipse cx={34} cy={32} rx={10} ry={6} fill="#ffffff" opacity={0.45} transform="rotate(-30 34 32)" />
  </Frame>
);
export const RedBlob = ({ size }: ArtProps) => <Blob size={size} fill="#ef4444" dark="#991b1b" label="red" />;
export const BlueBlob = ({ size }: ArtProps) => <Blob size={size} fill="#3b82f6" dark="#1e3a8a" label="blue" />;
export const GreenBlob = ({ size }: ArtProps) => <Blob size={size} fill="#22c55e" dark="#14532d" label="green" />;
export const YellowBlob = ({ size }: ArtProps) => <Blob size={size} fill="#facc15" dark="#a16207" label="yellow" />;

const DOT_LAYOUT: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [[32, 50], [68, 50]],
  3: [[50, 28], [30, 68], [70, 68]],
  4: [[30, 30], [70, 30], [30, 70], [70, 70]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
};
const DOT_COLORS = ['#f97316', '#7c3aed', '#22c55e', '#3b82f6', '#ec4899'];

export const NumberDots = ({ size, n }: ArtProps & { n: 1 | 2 | 3 | 4 | 5 }) => (
  <Frame size={size} label={`${n} dots`}>
    <Rect x={4} y={4} width={92} height={92} rx={18} fill="#fff7ed" stroke="#fed7aa" strokeWidth={3} />
    {DOT_LAYOUT[n]!.map(([x, y], i) => (
      <Circle key={i} cx={x} cy={y} r={n === 1 ? 20 : 13} fill={DOT_COLORS[i % DOT_COLORS.length]} />
    ))}
  </Frame>
);

export const Owl = ({ size }: ArtProps) => (
  <Frame size={size} label="Ollie the owl">
    <Polygon points="20,30 18,8 40,20" fill="#6d28d9" />
    <Polygon points="80,30 82,8 60,20" fill="#6d28d9" />
    <Ellipse cx={50} cy={56} rx={34} ry={38} fill="#8b5cf6" />
    <Ellipse cx={50} cy={68} rx={20} ry={22} fill="#ddd6fe" />
    <Path d="M38 62 Q42 66 46 62 M54 62 Q58 66 62 62 M42 72 Q46 76 50 72 M50 72 Q54 76 58 72" stroke="#a78bfa" strokeWidth={2} fill="none" strokeLinecap="round" />
    <Circle cx={36} cy={42} r={13} fill="#ffffff" />
    <Circle cx={64} cy={42} r={13} fill="#ffffff" />
    <Circle cx={38} cy={43} r={6} fill="#1f2937" />
    <Circle cx={62} cy={43} r={6} fill="#1f2937" />
    <Circle cx={40} cy={41} r={2} fill="#ffffff" />
    <Circle cx={64} cy={41} r={2} fill="#ffffff" />
    <Polygon points="44,50 56,50 50,60" fill="#f97316" />
    <Path d="M18 56 Q8 70 20 80 M82 56 Q92 70 80 80" stroke="#6d28d9" strokeWidth={6} fill="none" strokeLinecap="round" />
    <Path d="M40 92 L40 98 M60 92 L60 98" stroke="#f97316" strokeWidth={4} strokeLinecap="round" />
  </Frame>
);

export const KidAvatar = ({ size }: ArtProps) => (
  <Frame size={size} label="kid avatar">
    <Circle cx={50} cy={50} r={46} fill="#bae6fd" />
    <Path d="M20 96 Q50 62 80 96 Z" fill="#f97316" />
    <Circle cx={50} cy={46} r={22} fill="#fcd9b6" />
    <Path d="M28 44 Q30 20 50 22 Q72 20 72 44 Q64 32 50 34 Q36 32 28 44 Z" fill="#78350f" />
    <Circle cx={42} cy={48} r={3} fill="#1f2937" />
    <Circle cx={58} cy={48} r={3} fill="#1f2937" />
    <Path d="M42 58 Q50 66 58 58" stroke="#1f2937" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    <Circle cx={36} cy={56} r={4} fill="#fb7185" opacity={0.45} />
    <Circle cx={64} cy={56} r={4} fill="#fb7185" opacity={0.45} />
  </Frame>
);

export const FallbackArt = ({ size }: ArtProps) => (
  <Frame size={size} label="picture">
    <Rect x={6} y={6} width={88} height={88} rx={18} fill="#ede9fe" stroke="#c4b5fd" strokeWidth={3} strokeDasharray="6 5" />
    <SvgText x={50} y={64} fontSize={46} fontWeight="bold" fill="#7c3aed" textAnchor="middle">
      ?
    </SvgText>
  </Frame>
);
