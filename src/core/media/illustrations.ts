/**
 * Registry of illustration ids. The actual drawings live in src/ui/illustrations
 * (React components keyed by the same ids). Core only needs ids + descriptions
 * (used for validation, accessibility labels and art briefs).
 */
export interface IllustrationInfo {
  id: string;
  label: string;
  description: string;
}

const list: IllustrationInfo[] = [
  { id: 'sun', label: 'sun', description: 'Yellow sun with short rays and a smiling face' },
  { id: 'apple', label: 'apple', description: 'Red apple with a brown stem and a green leaf' },
  { id: 'tiger', label: 'tiger', description: 'Orange tiger face with black stripes' },
  { id: 'pig', label: 'pig', description: 'Pink pig face with a round snout and floppy ears' },
  { id: 'igloo', label: 'igloo', description: 'White snow dome with an arched door' },
  { id: 'nest', label: 'nest', description: 'Brown twig nest holding three eggs' },
  { id: 'cat', label: 'cat', description: 'Grey cat face with pointed ears and whiskers' },
  { id: 'dog', label: 'dog', description: 'Brown dog face with floppy ears' },
  { id: 'map', label: 'map', description: 'Folded treasure map with a dotted path and an X' },
  { id: 'hen', label: 'hen', description: 'Brown hen with a red comb and yellow beak' },
  { id: 'pin', label: 'pin', description: 'Red-headed push pin' },
  { id: 'sat', label: 'sat', description: 'A person sitting on a chair' },
  { id: 'red', label: 'red', description: 'Red paint blob' },
  { id: 'blue', label: 'blue', description: 'Blue paint blob' },
  { id: 'green', label: 'green', description: 'Green paint blob' },
  { id: 'yellow', label: 'yellow', description: 'Yellow paint blob' },
  { id: 'num1', label: 'one', description: 'One dot' },
  { id: 'num2', label: 'two', description: 'Two dots' },
  { id: 'num3', label: 'three', description: 'Three dots' },
  { id: 'num4', label: 'four', description: 'Four dots' },
  { id: 'num5', label: 'five', description: 'Five dots' },
  { id: 'owl', label: 'owl', description: 'Friendly purple owl mascot (Ollie)' },
  { id: 'kid', label: 'kid', description: 'Smiling kid avatar' },
];

export const ILLUSTRATIONS: Readonly<Record<string, IllustrationInfo>> = Object.fromEntries(
  list.map((i) => [i.id, i]),
);

export const ILLUSTRATION_IDS: readonly string[] = list.map((i) => i.id);

export function hasIllustration(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(ILLUSTRATIONS, id);
}

export function illustrationLabel(id: string): string {
  return ILLUSTRATIONS[id]?.label ?? id;
}
