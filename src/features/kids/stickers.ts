/** The 40 kids stickers live in core (src/core/engine/stickers.ts); this keeps the kids-facing names. */
import { STICKERS, type StickerDef } from '../../core/engine/stickers';

export type KidsSticker = StickerDef;
export const KIDS_STICKERS: readonly KidsSticker[] = STICKERS;
