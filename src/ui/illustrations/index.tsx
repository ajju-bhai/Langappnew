import React from 'react';
import * as Art from './art';

export * from './art';

type Renderer = (props: { size?: number }) => React.JSX.Element;

/** imageId -> component. Keep in sync with src/core/media/illustrations.ts. */
export const ILLUSTRATION_COMPONENTS: Readonly<Record<string, Renderer>> = {
  sun: Art.Sun,
  apple: Art.Apple,
  tiger: Art.Tiger,
  pig: Art.Pig,
  igloo: Art.Igloo,
  nest: Art.Nest,
  cat: Art.Cat,
  dog: Art.Dog,
  map: Art.MapArt,
  hen: Art.Hen,
  pin: Art.Pin,
  sat: Art.Sat,
  red: Art.RedBlob,
  blue: Art.BlueBlob,
  green: Art.GreenBlob,
  yellow: Art.YellowBlob,
  num1: (p) => <Art.NumberDots {...p} n={1} />,
  num2: (p) => <Art.NumberDots {...p} n={2} />,
  num3: (p) => <Art.NumberDots {...p} n={3} />,
  num4: (p) => <Art.NumberDots {...p} n={4} />,
  num5: (p) => <Art.NumberDots {...p} n={5} />,
  owl: Art.Owl,
  kid: Art.KidAvatar,
};

interface Props {
  id: string;
  size?: number;
}

/** Renders the illustration for an imageId, or a "?" placeholder when unknown. */
export function Illustration({ id, size = 120 }: Props) {
  const Component = ILLUSTRATION_COMPONENTS[id] ?? Art.FallbackArt;
  return <Component size={size} />;
}
