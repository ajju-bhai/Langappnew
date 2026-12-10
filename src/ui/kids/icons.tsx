import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

const base = (size: number) => ({ width: size, height: size, viewBox: '0 0 24 24' });

export const SpeakerIcon = ({ size = 32, color = '#fff', waves = true }: IconProps & { waves?: boolean }) => (
  <Svg {...base(size)}>
    <Path d="M3 9.5v5h4l5 4v-13l-5 4z" fill={color} />
    {waves ? <Path d="M15.5 8.5a5 5 0 010 7M18 6a8.5 8.5 0 010 12" stroke={color} strokeWidth={2.2} strokeLinecap="round" fill="none" /> : null}
  </Svg>
);

export const CloseIcon = ({ size = 28, color = '#3b2a1a' }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={3.4} strokeLinecap="round" />
  </Svg>
);

export const CheckIcon = ({ size = 28, color = '#fff' }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M4.5 12.8l5 5 10-11" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);

export const LockIcon = ({ size = 28, color = '#78716c' }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M8 10V7.5a4 4 0 018 0V10" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    <Rect x={5} y={10} width={14} height={11} rx={3} fill={color} />
    <Circle cx={12} cy={15.5} r={1.6} fill="#e7e5e4" />
  </Svg>
);

export const PlayIcon = ({ size = 28, color = '#fff' }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M8 5.5v13l11-6.5z" fill={color} stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
  </Svg>
);

const STAR = 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z';
export const StarIcon = ({ size = 28, color = '#facc15' }: IconProps) => (
  <Svg {...base(size)}>
    <Path d={STAR} fill={color} stroke="#ca8a04" strokeWidth={1} strokeLinejoin="round" />
  </Svg>
);

export const MapIcon = ({ size = 30, color = '#3b2a1a' }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />
    <Path d="M9 4v14M15 6v14" stroke={color} strokeWidth={2} />
  </Svg>
);

export const BookIcon = ({ size = 30, color = '#3b2a1a' }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M4 5.5C4 4.7 4.7 4 5.5 4H12v16H5.5C4.7 20 4 19.3 4 18.5z" fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />
    <Path d="M12 4h6.5c.8 0 1.5.7 1.5 1.5v13c0 .8-.7 1.5-1.5 1.5H12z" fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />
    <Path d="M15 9l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill={color} />
  </Svg>
);

export const GrownUpIcon = ({ size = 30, color = '#3b2a1a' }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z" fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />
    <Circle cx={12} cy={10} r={2.2} fill={color} />
    <Path d="M7.8 16.5c.6-2.2 2.2-3.2 4.2-3.2s3.6 1 4.2 3.2" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const BackspaceIcon = ({ size = 30, color = '#3b2a1a' }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M9 5h10a2 2 0 012 2v10a2 2 0 01-2 2H9l-6-7z" fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />
    <Path d="M12.5 9.5l5 5M17.5 9.5l-5 5" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);

export const EraseIcon = ({ size = 28, color = '#fff' }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const CheckCircle = ({ size = 40 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx={12} cy={12} r={11} fill="#22c55e" stroke="#fff" strokeWidth={2} />
    <Path d="M6.5 12.5l4 4 7-8" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);
