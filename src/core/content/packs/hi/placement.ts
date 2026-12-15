import type { AgeTrack, Exercise, ExerciseDraft, PlacementBank, PlacementItem, Skill } from '../../types';
import { ex } from '../en/builders';

/**
 * Placement banks for the Hindi courses, easiest stage first. Kids items are all heard or seen, so a child who cannot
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
  id: 'hi-kids-placement',
  track: 'kids',
  stages: [
    stage('hi-kids', 'K1', [
      ['phonics', ex.phonicsPick('क', ['म', 'क', 'र'])],
      ['phonics', ex.phonicsPick('म', ['म', 'स', 'प'])],
      ['phonics', ex.listenTap('कछुआ', 'turtle', ['ball', 'house'], 1)],
      ['phonics', ex.listenTap('सूरज', 'sun', ['moon', 'star'], 0)],
      ['phonics', ex.pictureMatch('गाय', 'cow', ['turtle', 'lion'], 2)],
      ['phonics', ex.listenTap('मछली', 'fish', ['sun', 'apple'], 1)],
    ]),
    stage('hi-kids', 'K2', [
      ['phonics', ex.phonicsPick('का', ['का', 'कि', 'कु'])],
      ['phonics', ex.phonicsPick('की', ['के', 'की', 'को'])],
      ['phonics', ex.phonicsPick('को', ['कू', 'का', 'को'])],
      ['listening', ex.listenTap('चाँद', 'moon', ['sun', 'star'], 0)],
      ['listening', ex.listenTap('केला', 'banana', ['milk', 'fire'], 2)],
      ['listening', ex.listenTap('बंदर', 'monkey', ['elephant', 'candy'], 1)],
    ]),
    stage('hi-kids', 'K3', [
      ['vocabulary', ex.listenTap('लाल', 'red', ['blue', 'green'], 0)],
      ['vocabulary', ex.listenTap('तीन', 'num3', ['num5', 'num8'], 1)],
      ['vocabulary', ex.pictureMatch('कुत्ता', 'dog', ['cat', 'horse'], 2)],
      ['vocabulary', ex.listenTap('आम', 'mango', ['apple', 'egg'], 1)],
      ['vocabulary', ex.listenTap('पापा', 'dad', ['mum', 'baby'], 0)],
      ['vocabulary', ex.pictureMatch('हाथी', 'elephant', ['duck', 'frog'], 1)],
    ]),
    stage('hi-kids', 'K4', [
      ['listening', ex.listenTap('यह कुत्ता है।', 'dog', ['cat', 'bird'], 0)],
      ['listening', ex.listenTap('मुझे केला पसंद है।', 'banana', ['strawberry', 'cake'], 2)],
      ['listening', ex.listenTap('यह घर है।', 'house', ['flower', 'ball'], 1)],
      ['listening', ex.soundPick('अलविदा!', ['नमस्ते!', 'अलविदा!', 'धन्यवाद!'], 'What do you hear?')],
      ['listening', ex.listenTap('मुझे दूध पसंद है।', 'milk', ['bread', 'cheese'], 1)],
      ['listening', ex.soundPick('मैं ठीक हूँ!', ['धन्यवाद!', 'नमस्ते!', 'मैं ठीक हूँ!'], 'What do you hear?')],
    ]),
  ],
};

function scriptStage(): Row[] {
  return [
    ['phonics', ex.soundPick('ख', ['क', 'ख', 'ग'], 'Which letter do you hear? Listen for the puff of air.')],
    ['phonics', ex.soundPick('पी', ['पि', 'पी', 'पे'], 'Short or long? Which do you hear?')],
    ['phonics', ex.mcAnswer('Which letter is "m"?', 'म', ['भ', 'न'], 0)],
    ['phonics', ex.mcAnswer('In "कमल", how many letters are there?', '3', ['2', '4'], 1)],
    ['phonics', ex.mcAnswer('The sign in "का" makes the sound...', 'aa (long a)', ['i', 'u'], 0)],
    ['phonics', ex.mcAnswer('How do you read "नाम"?', 'naam', ['nama', 'mana'], 2)],
    ['phonics', ex.mcAnswer('Which word says "doodh" (milk)?', 'दूध', ['दुध', 'दाद'], 0)],
    ['phonics', ex.soundPick('ठ', ['ट', 'ठ', 'त'], 'Which letter do you hear?')],
  ];
}

function wordsStage(): Row[] {
  return [
    ['vocabulary', ex.mcAnswer('What does "कुत्ता" mean?', 'dog', ['cat', 'horse'], 0)],
    ['vocabulary', ex.mcAnswer('"धन्यवाद" means...', 'thank you', ['please', 'hello'], 1)],
    ['vocabulary', ex.mcAnswer('How do you say "my sister"?', 'मेरी बहन', ['मेरा बहन', 'मेरे बहन'], 0)],
    ['vocabulary', ex.mcAnswer('"सात" is...', '7', ['6', '9'], 2)],
    ['vocabulary', ex.listenTap('रोटी', 'bread', ['milk', 'egg'], 1)],
    ['vocabulary', ex.mcAnswer('Which word is a colour?', 'हरा', ['हाथ', 'घर'], 1)],
    ['vocabulary', ex.mcAnswer('"माँ" is...', 'mother', ['brother', 'sister'], 0)],
    ['listening', ex.soundPick('शुभ रात्रि', ['नमस्ते', 'शुभ रात्रि', 'सुप्रभात'], 'Which do you hear?')],
  ];
}

function sentencesStage(): Row[] {
  return [
    ['vocabulary', ex.cloze('हम भारत में ___।', 'हैं', ['हैं', 'हो', 'हूँ'])],
    ['vocabulary', ex.cloze('मेरे ___ एक गाड़ी है।', 'पास', ['पास', 'नाम', 'साथ'])],
    ['vocabulary', ex.cloze('मुझे चाय पसंद ___ है।', 'नहीं', ['मत', 'नहीं', 'ना'])],
    ['vocabulary', ex.cloze('आप हिंदी ___ हैं?', 'बोलते', ['बोलते', 'बोलता', 'बोलती'])],
    ['vocabulary', ex.cloze('वह ___ लड़की है।', 'अच्छी', ['अच्छा', 'अच्छी', 'अच्छे'])],
    ['vocabulary', ex.mcAnswer('"स्टेशन कहाँ है?" means...', 'Where is the station?', ['When is the train?', 'Who is at the station?'], 2)],
    ['vocabulary', ex.mcAnswer('Which is right?', 'मुझे आम पसंद है।', ['मैं आम पसंद है।', 'मुझे आम पसंद हूँ।'], 1)],
    ['listening', ex.soundPick('वह रहती है', ['वह रहता है', 'वह रहती है'], 'He or she? Which do you hear?')],
  ];
}

function proBank(courseId: string, track: AgeTrack, codes: [string, string, string]): PlacementBank {
  return {
    id: `${courseId}-placement`,
    track,
    stages: [stage(courseId, codes[0], scriptStage()), stage(courseId, codes[1], wordsStage()), stage(courseId, codes[2], sentencesStage())],
  };
}

export const teenBank = proBank('hi-teen', 'teen', ['T1', 'T2', 'T3']);
export const adultBank = proBank('hi-adult', 'adult', ['H1', 'H2', 'A1']);
