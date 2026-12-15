import type { AgeTrack, Exercise, ExerciseDraft, PlacementBank, PlacementItem, Skill } from '../../types';
import { ex } from '../en/builders';

/**
 * Placement banks for the German courses, easiest stage first. Kids items are all heard or seen, so a child who cannot
 * read yet can answer. The last level of the teen and adult courses is "coming soon" and has no stage.
 */
type Row = [skill: Skill, draft: ExerciseDraft];

function stage(courseId: string, code: string, rows: Row[]) {
  const level = code.toLowerCase();
  return {
    levelCode: code,
    items: rows.map(([skill, draft], i): PlacementItem => {
      const id = `${courseId}.placement.${level}.i${i + 1}`;
      return { id, levelCode: code, skill, exercise: { ...draft, id: `${id}.e1` } as Exercise };
    }),
  };
}

export const kidsBank: PlacementBank = {
  id: 'de-kids-placement',
  track: 'kids',
  stages: [
    stage('de-kids', 'K1', [
      ['phonics', ex.phonicsPick('a', ['a', 'o', 'e'])],
      ['phonics', ex.phonicsPick('m', ['n', 'm', 'w'])],
      ['phonics', ex.listenTap('Sonne', 'sun', ['moon', 'star'], 1)],
      ['phonics', ex.listenTap('Hund', 'dog', ['cat', 'bird'], 0)],
      ['phonics', ex.pictureMatch('Elefant', 'elephant', ['lion', 'zebra'], 2)],
      ['phonics', ex.listenTap('Maus', 'mouse', ['house', 'cat'], 1)],
    ]),
    stage('de-kids', 'K2', [
      ['phonics', ex.phonicsPick('ü', ['u', 'ü', 'ö'])],
      ['phonics', ex.phonicsPick('sch', ['sch', 'ch', 'st'])],
      ['phonics', ex.phonicsPick('ei', ['ie', 'eu', 'ei'])],
      ['listening', ex.listenTap('Schaf', 'sheep', ['cow', 'goat'], 0)],
      ['listening', ex.listenTap('Haus', 'house', ['mouse', 'tree'], 2)],
      ['listening', ex.listenTap('Stern', 'star', ['sun', 'moon'], 1)],
    ]),
    stage('de-kids', 'K3', [
      ['vocabulary', ex.listenTap('rot', 'red', ['blue', 'green'], 0)],
      ['vocabulary', ex.listenTap('drei', 'num3', ['num5', 'num8'], 1)],
      ['vocabulary', ex.pictureMatch('Katze', 'cat', ['dog', 'horse'], 2)],
      ['vocabulary', ex.listenTap('Apfel', 'apple', ['banana', 'egg'], 1)],
      ['vocabulary', ex.listenTap('Mama', 'mum', ['dad', 'baby'], 0)],
      ['vocabulary', ex.pictureMatch('Affe', 'monkey', ['duck', 'cow'], 1)],
    ]),
    stage('de-kids', 'K4', [
      ['listening', ex.listenTap('Das ist ein Hund.', 'dog', ['cat', 'bird'], 0)],
      ['listening', ex.listenTap('Ich mag Bananen.', 'banana', ['grapes', 'cake'], 2)],
      ['listening', ex.listenTap('Das ist ein Haus.', 'house', ['flower', 'ball'], 1)],
      ['listening', ex.soundPick('Tschüss!', ['Hallo!', 'Tschüss!', 'Danke!'], 'What do you hear?')],
      ['listening', ex.listenTap('Ich bin traurig.', 'sad', ['happy', 'angry'], 1)],
      ['listening', ex.soundPick('Mir geht es gut!', ['Danke!', 'Hallo!', 'Mir geht es gut!'], 'What do you hear?')],
    ]),
  ],
};

function soundsStage(): Row[] {
  return [
    ['phonics', ex.soundPick('schön', ['schon', 'schön'], 'Which word do you hear? Listen for the ö.')],
    ['phonics', ex.soundPick('Wien', ['Wein', 'Wien'], 'ei or ie? Which do you hear?')],
    ['phonics', ex.mcAnswer('How do you say the letter "w" in German?', 'like English v', ['like English w', 'like English f'], 0)],
    ['phonics', ex.mcAnswer('"ß" is another way to write...', 'ss', ['b', 'sz'], 1)],
    ['phonics', ex.mcAnswer('"ei" in "mein" sounds like...', 'eye', ['ee', 'ay'], 0)],
    ['phonics', ex.mcAnswer('"sp" at the start of "Spiel" sounds like...', 'shp', ['sp', 'sw'], 2)],
    ['phonics', ex.mcAnswer('Which word is a noun?', 'Haus', ['schnell', 'gehen'], 0, 'German nouns always start with a capital letter.')],
    ['phonics', ex.soundPick('Bär', ['Bar', 'Bär', 'Beer'], 'Which word do you hear?')],
  ];
}

function wordsStage(): Row[] {
  return [
    ['vocabulary', ex.mcAnswer('What does "Hund" mean?', 'dog', ['cat', 'horse'], 0)],
    ['vocabulary', ex.mcAnswer('"Danke" means...', 'thank you', ['please', 'hello'], 1)],
    ['vocabulary', ex.mcAnswer('Which article goes with "Katze"?', 'die', ['der', 'das'], 0)],
    ['vocabulary', ex.mcAnswer('"sieben" is...', '7', ['6', '9'], 2)],
    ['vocabulary', ex.listenTap('Brot', 'bread', ['milk', 'egg'], 1)],
    ['vocabulary', ex.mcAnswer('Which word is a colour?', 'grün', ['Hand', 'Haus'], 1)],
    ['vocabulary', ex.mcAnswer('"die Mutter" is...', 'the mother', ['the brother', 'the sister'], 0)],
    ['listening', ex.soundPick('guten Morgen', ['guten Abend', 'guten Morgen', 'gute Nacht'], 'Which do you hear?')],
  ];
}

function sentencesStage(): Row[] {
  return [
    ['vocabulary', ex.cloze('Wir ___ in Berlin.', 'wohnen', ['wohnen', 'wohnt', 'wohne'])],
    ['vocabulary', ex.cloze('Ich habe ___ Bruder.', 'einen', ['einen', 'eine', 'ein'])],
    ['vocabulary', ex.cloze('Ich bin ___ müde.', 'nicht', ['kein', 'nicht', 'nein'])],
    ['vocabulary', ex.cloze('___ Sie Deutsch?', 'Sprechen', ['Sprechen', 'Spreche', 'Sprichst'])],
    ['vocabulary', ex.cloze('Sie ___ Ärztin.', 'ist', ['bist', 'ist', 'sind'])],
    ['vocabulary', ex.mcAnswer('"Wo ist der Bahnhof?" means...', 'Where is the station?', ['When is the train?', 'Who is at the station?'], 2)],
    ['vocabulary', ex.mcAnswer('Which is right?', 'Heute spiele ich Fußball.', ['Heute ich spiele Fußball.', 'Heute ich Fußball spiele.'], 1)],
    ['listening', ex.soundPick('Er kommt aus Spanien.', ['Er kommt aus Spanien.', 'Sie kommt aus Spanien.'], 'He or she? Which do you hear?')],
  ];
}

function proBank(courseId: string, track: AgeTrack, codes: [string, string, string]): PlacementBank {
  return {
    id: `${courseId}-placement`,
    track,
    stages: [stage(courseId, codes[0], soundsStage()), stage(courseId, codes[1], wordsStage()), stage(courseId, codes[2], sentencesStage())],
  };
}

export const teenBank = proBank('de-teen', 'teen', ['T1', 'T2', 'T3']);
export const adultBank = proBank('de-adult', 'adult', ['G1', 'G2', 'A1']);
