import type { Exercise, ExerciseDraft, PlacementBank, PlacementItem, Skill } from '../../../types';
import { ex } from '../builders';

/**
 * Placement bank for the kids course: six items per level, K1 to K4, easiest first. Every item is heard or seen
 * (listen and tap, sound pick, picture match), so a parent can run it with a child who cannot read yet.
 * No item repeats a lesson exercise: options, distractors or the sentence differ from the lessons.
 */
type Row = [skill: Skill, draft: ExerciseDraft];

function stage(code: string, rows: Row[]) {
  const level = code.toLowerCase();
  return {
    levelCode: code,
    items: rows.map(([skill, draft], i): PlacementItem => {
      const id = `en-kids.placement.${level}.i${i + 1}`;
      return { id, levelCode: code, skill, exercise: { ...draft, id: `${id}.e1` } as Exercise };
    }),
  };
}

export const bank: PlacementBank = {
  id: 'en-kids-placement',
  track: 'kids',
  stages: [
    // K1: letter sounds and first sounds.
    stage('K1', [
      ['phonics', ex.phonicsPick('m', ['n', 'm', 'r'])],
      ['phonics', ex.phonicsPick('s', ['f', 'z', 's'])],
      ['listening', ex.listenTap('moon', 'moon', ['nest', 'hat'], 2)],
      ['phonics', ex.listenTap('dog', 'dog', ['bus', 'pig'], 1)],
      ['phonics', ex.soundPick('fff', ['sss', 'fff', 'mmm'], 'Which sound do you hear?')],
      ['phonics', ex.pictureMatch('fish', 'fish', ['sun', 'key'], 0)],
    ]),
    // K2: blending short words.
    stage('K2', [
      ['listening', ex.soundPick('map', ['mop', 'map', 'mat'], 'Listen to the middle sound.')],
      ['phonics', ex.listenTap('pen', 'pen', ['pig', 'bed'], 0)],
      ['phonics', ex.soundPick('sit', ['sat', 'set', 'sit'], 'Listen to the middle sound.')],
      ['phonics', ex.listenTap('bus', 'bus', ['van', 'jet'], 2)],
      ['phonics', ex.pictureMatch('dog', 'dog', ['log', 'fox'], 1)],
      ['listening', ex.soundPick('ship', ['chip', 'ship', 'sip'], 'Listen to the start of the word.')],
    ]),
    // K3: little words, colours, numbers and people.
    stage('K3', [
      ['vocabulary', ex.listenTap('blue', 'blue', ['red', 'yellow'], 1)],
      ['vocabulary', ex.listenTap('four', 'num4', ['num2', 'num5'], 2)],
      ['vocabulary', ex.pictureMatch('mum', 'mum', ['dad', 'baby'], 0)],
      ['reading', ex.soundPick('she', ['he', 'she', 'we'], 'Which word did you hear?')],
      ['vocabulary', ex.listenTap('nose', 'nose', ['ear', 'hand'], 0)],
      ['vocabulary', ex.pictureMatch('milk', 'milk', ['bread', 'cheese'], 2)],
    ]),
    // K4: sentences.
    stage('K4', [
      ['listening', ex.listenTap('This is a hen.', 'hen', ['duck', 'cow'], 1)],
      ['listening', ex.listenTap('I can swim.', 'swim', ['dance', 'sleep'], 0)],
      ['reading', ex.pictureMatch('I like ice cream.', 'ice_cream', ['cake', 'pizza'], 2)],
      ['reading', ex.pictureMatch('The fire is hot.', 'fire', ['snow', 'cloud'], 0)],
      ['listening', ex.listenTap('The ant is small.', 'ant', ['elephant', 'whale'], 1)],
      ['reading', ex.pictureMatch('I can write.', 'write', ['read', 'eat'], 2)],
    ]),
  ],
};
