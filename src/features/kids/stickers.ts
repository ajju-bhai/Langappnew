/**
 * The 40 kids stickers, in the order they are awarded. The first 11 keep the ids used by `STICKERS` in
 * src/core/engine/progress.ts so earlier rewards stay valid. `STICKERS` itself lives in core (not a kids path):
 * the integrator should point it at this list (or re-export KIDS_STICKERS) so `awardNextSticker` reaches 40.
 */
export interface KidsSticker {
  id: string;
  label: string;
  /** Picture id (see src/core/media/pictures*.ts). */
  imageId: string;
}

export const KIDS_STICKERS: readonly KidsSticker[] = [
  { id: 'sticker-sun', label: 'Sunny Day', imageId: 'sun' },
  { id: 'sticker-apple', label: 'Apple Picker', imageId: 'apple' },
  { id: 'sticker-tiger', label: 'Tiny Tiger', imageId: 'tiger' },
  { id: 'sticker-pig', label: 'Pink Pig', imageId: 'pig' },
  { id: 'sticker-igloo', label: 'Igloo Builder', imageId: 'igloo' },
  { id: 'sticker-nest', label: 'Nest Finder', imageId: 'nest' },
  { id: 'sticker-cat', label: 'Cat Friend', imageId: 'cat' },
  { id: 'sticker-dog', label: 'Dog Friend', imageId: 'dog' },
  { id: 'sticker-map', label: 'Explorer', imageId: 'map' },
  { id: 'sticker-hen', label: 'Hen House', imageId: 'hen' },
  { id: 'sticker-owl', label: 'Wise Owl', imageId: 'owl' },
  { id: 'sticker-moon', label: 'Moon Gazer', imageId: 'moon' },
  { id: 'sticker-fox', label: 'Clever Fox', imageId: 'fox' },
  { id: 'sticker-zebra', label: 'Stripy Zebra', imageId: 'zebra' },
  { id: 'sticker-lion', label: 'Brave Lion', imageId: 'lion' },
  { id: 'sticker-trophy', label: 'Little Champion', imageId: 'trophy' },
  { id: 'sticker-rocket', label: 'Rocket Reader', imageId: 'rocket' },
  { id: 'sticker-rainbow', label: 'Rainbow Smile', imageId: 'rainbow' },
  { id: 'sticker-crown', label: 'Word King', imageId: 'crown' },
  { id: 'sticker-medal', label: 'Gold Medal', imageId: 'medal' },
  { id: 'sticker-star', label: 'Shining Star', imageId: 'rainbow_star' },
  { id: 'sticker-dino', label: 'Dino Roar', imageId: 'dino' },
  { id: 'sticker-robot', label: 'Robot Pal', imageId: 'robot' },
  { id: 'sticker-balloon', label: 'Party Balloon', imageId: 'balloon' },
  { id: 'sticker-guitar', label: 'Rock Star', imageId: 'guitar' },
  { id: 'sticker-puzzle', label: 'Puzzle Master', imageId: 'puzzle' },
  { id: 'sticker-castle', label: 'Castle Keeper', imageId: 'castle' },
  { id: 'sticker-unicorn', label: 'Magic Unicorn', imageId: 'unicorn' },
  { id: 'sticker-panda', label: 'Cuddly Panda', imageId: 'panda' },
  { id: 'sticker-penguin', label: 'Penguin Waddle', imageId: 'penguin' },
  { id: 'sticker-night-owl', label: 'Night Owl', imageId: 'owl_face' },
  { id: 'sticker-ufo', label: 'Space Visitor', imageId: 'rocket_ship' },
  { id: 'sticker-paint', label: 'Little Artist', imageId: 'paint' },
  { id: 'sticker-fish', label: 'Splash Fish', imageId: 'kite_fish' },
  { id: 'sticker-tulip', label: 'Tulip Time', imageId: 'tulip' },
  { id: 'sticker-sunflower', label: 'Sunflower', imageId: 'sunflower' },
  { id: 'sticker-cupcake', label: 'Sweet Treat', imageId: 'cupcake' },
  { id: 'sticker-books', label: 'Book Lover', imageId: 'bookworm' },
  { id: 'sticker-bolt', label: 'Lightning Fast', imageId: 'lightning' },
  { id: 'sticker-volcano', label: 'Volcano Hero', imageId: 'volcano' },
];
