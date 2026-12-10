import React from 'react';
import Svg, { Circle, Path, Rect, Line } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
  /** Filled variant for active tab. */
  filled?: boolean;
}

const base = (size: number) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none' as const });
const stroke = (color: string) => ({ stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

export function LearnIcon({ size = 24, color = '#000', filled }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5v-12Z" {...stroke(color)} fill={filled ? color : 'none'} />
      <Path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5v-12Z" {...stroke(color)} fill={filled ? color : 'none'} />
    </Svg>
  );
}
export function ReviewIcon({ size = 24, color = '#000', filled }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Rect x="3" y="7" width="14" height="12" rx="2" {...stroke(color)} fill={filled ? color : 'none'} />
      <Path d="M7 7V5.5C7 4.7 7.7 4 8.5 4H19c1.1 0 2 .9 2 2v8.5c0 .8-.7 1.5-1.5 1.5H17" {...stroke(color)} />
    </Svg>
  );
}
export function SpeakIcon({ size = 24, color = '#000', filled }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Rect x="9" y="3" width="6" height="12" rx="3" {...stroke(color)} fill={filled ? color : 'none'} />
      <Path d="M5 11a7 7 0 0 0 14 0M12 18v3" {...stroke(color)} />
    </Svg>
  );
}
export function ProgressIcon({ size = 24, color = '#000', filled }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Rect x="4" y="12" width="4" height="8" rx="1" {...stroke(color)} fill={filled ? color : 'none'} />
      <Rect x="10" y="4" width="4" height="16" rx="1" {...stroke(color)} fill={filled ? color : 'none'} />
      <Rect x="16" y="9" width="4" height="11" rx="1" {...stroke(color)} fill={filled ? color : 'none'} />
    </Svg>
  );
}
export function BackIcon({ size = 24, color = '#000' }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Path d="M15 5l-7 7 7 7" {...stroke(color)} />
    </Svg>
  );
}
export function CloseIcon({ size = 24, color = '#000' }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Path d="M6 6l12 12M18 6L6 18" {...stroke(color)} />
    </Svg>
  );
}
export function CheckIcon({ size = 24, color = '#000' }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Path d="M5 12.5l4.5 4.5L19 7.5" {...stroke(color)} />
    </Svg>
  );
}
export function LockIcon({ size = 24, color = '#000' }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Rect x="5" y="11" width="14" height="9" rx="2" {...stroke(color)} />
      <Path d="M8 11V8a4 4 0 0 1 8 0v3" {...stroke(color)} />
    </Svg>
  );
}
export function FlameIcon({ size = 24, color = '#f59e0b' }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2 0-3-1.5-4.5 1-8Z" fill={color} />
    </Svg>
  );
}
export function BoltIcon({ size = 24, color = '#f59e0b' }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Path d="M13 2L5 13.5h6L10 22l9-12.5h-6L13 2Z" fill={color} />
    </Svg>
  );
}
export function StarIcon({ size = 24, color = '#f59e0b', filled = true }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8L12 3Z" {...stroke(color)} fill={filled ? color : 'none'} />
    </Svg>
  );
}
export function SpeakerIcon({ size = 24, color = '#000' }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Z" {...stroke(color)} />
      <Path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" {...stroke(color)} />
    </Svg>
  );
}
export function ChevronRight({ size = 24, color = '#000' }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Path d="M9 5l7 7-7 7" {...stroke(color)} />
    </Svg>
  );
}
export function GlobeIcon({ size = 24, color = '#000' }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Circle cx="12" cy="12" r="9" {...stroke(color)} />
      <Line x1="3" y1="12" x2="21" y2="12" {...stroke(color)} />
      <Path d="M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.500 5.500 12 3Z" {...stroke(color)} />
    </Svg>
  );
}
