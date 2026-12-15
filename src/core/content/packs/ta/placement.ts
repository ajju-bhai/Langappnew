import type { AgeTrack, Exercise, ExerciseDraft, PlacementBank, PlacementItem, Skill } from '../../types';
import { ex } from '../en/builders';

/**
 * Placement banks for the Tamil courses, easiest stage first. Kids items are all heard or seen, so a child who cannot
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
  id: 'ta-kids-placement',
  track: 'kids',
  stages: [
    stage('ta-kids', 'K1', [
      ['phonics', ex.phonicsPick('க', ['ம', 'க', 'ர'])],
      ['phonics', ex.phonicsPick('ம', ['ம', 'ச', 'ப'])],
      ['phonics', ex.listenTap('கப்பல்', 'ship', ['ball', 'house'], 1)],
      ['phonics', ex.listenTap('ஞாயிறு', 'sun', ['moon', 'star'], 0)],
      ['phonics', ex.pictureMatch('யானை', 'elephant', ['lion', 'goat'], 2)],
      ['phonics', ex.listenTap('மீன்', 'fish', ['sun', 'apple'], 1)],
    ]),
    stage('ta-kids', 'K2', [
      ['phonics', ex.phonicsPick('கா', ['கா', 'கி', 'கு'])],
      ['phonics', ex.phonicsPick('கீ', ['கெ', 'கீ', 'கோ'])],
      ['phonics', ex.phonicsPick('கோ', ['கூ', 'கா', 'கோ'])],
      ['listening', ex.listenTap('பூ', 'flower', ['sun', 'star'], 0)],
      ['listening', ex.listenTap('பால்', 'milk', ['banana', 'fire'], 2)],
      ['listening', ex.listenTap('கை', 'hand', ['foot', 'candy'], 1)],
    ]),
    stage('ta-kids', 'K3', [
      ['vocabulary', ex.listenTap('சிவப்பு', 'red', ['blue', 'green'], 0)],
      ['vocabulary', ex.listenTap('மூன்று', 'num3', ['num5', 'num8'], 1)],
      ['vocabulary', ex.pictureMatch('நாய்', 'dog', ['cat', 'horse'], 2)],
      ['vocabulary', ex.listenTap('மாம்பழம்', 'mango', ['apple', 'egg'], 1)],
      ['vocabulary', ex.listenTap('அப்பா', 'dad', ['mum', 'baby'], 0)],
      ['vocabulary', ex.pictureMatch('குரங்கு', 'monkey', ['duck', 'cow'], 1)],
    ]),
    stage('ta-kids', 'K4', [
      ['listening', ex.listenTap('இது நாய்.', 'dog', ['cat', 'bird'], 0)],
      ['listening', ex.listenTap('எனக்கு வாழைப்பழம் பிடிக்கும்.', 'banana', ['grapes', 'cake'], 2)],
      ['listening', ex.listenTap('இது வீடு.', 'house', ['flower', 'ball'], 1)],
      ['listening', ex.soundPick('டாட்டா!', ['வணக்கம்!', 'டாட்டா!', 'நன்றி!'], 'What do you hear?')],
      ['listening', ex.listenTap('எனக்கு பால் பிடிக்கும்.', 'milk', ['bread', 'egg'], 1)],
      ['listening', ex.soundPick('நான் நன்றாக இருக்கிறேன்!', ['நன்றி!', 'வணக்கம்!', 'நான் நன்றாக இருக்கிறேன்!'], 'What do you hear?')],
    ]),
  ],
};

function scriptStage(): Row[] {
  return [
    ['phonics', ex.soundPick('ள', ['ல', 'ள', 'ழ'], 'Which letter do you hear? Listen for the curled tongue.')],
    ['phonics', ex.soundPick('கீ', ['கி', 'கீ', 'கெ'], 'Short or long? Which do you hear?')],
    ['phonics', ex.mcAnswer('Which letter is "m"?', 'ம', ['ப', 'ந'], 0)],
    ['phonics', ex.mcAnswer('The dot (புள்ளி) on "க்" means...', 'no vowel after it', ['a long vowel', 'a double letter'], 1)],
    ['phonics', ex.mcAnswer('The sign in "கா" makes the sound...', 'aa (long a)', ['i', 'u'], 0)],
    ['phonics', ex.mcAnswer('How do you read "மரம்"?', 'maram', ['marama', 'ramam'], 2)],
    ['phonics', ex.mcAnswer('Which word says "paal" (milk)?', 'பால்', ['பல்', 'பாலம்'], 0)],
    ['phonics', ex.soundPick('ழ', ['ல', 'ள', 'ழ'], 'Which letter do you hear?')],
  ];
}

function wordsStage(): Row[] {
  return [
    ['vocabulary', ex.mcAnswer('What does "நாய்" mean?', 'dog', ['cat', 'horse'], 0)],
    ['vocabulary', ex.mcAnswer('"நன்றி" means...', 'thank you', ['please', 'hello'], 1)],
    ['vocabulary', ex.mcAnswer('How do you say "my older sister"?', 'என் அக்கா', ['நான் அக்கா', 'எனக்கு அக்கா'], 0)],
    ['vocabulary', ex.mcAnswer('"ஏழு" is...', '7', ['6', '9'], 2)],
    ['vocabulary', ex.listenTap('சாதம்', 'rice', ['milk', 'egg'], 1)],
    ['vocabulary', ex.mcAnswer('Which word is a colour?', 'பச்சை', ['பல்', 'வீடு'], 1)],
    ['vocabulary', ex.mcAnswer('"அம்மா" is...', 'mother', ['brother', 'sister'], 0)],
    ['listening', ex.soundPick('காலை வணக்கம்', ['வணக்கம்', 'காலை வணக்கம்', 'நன்றி'], 'Which do you hear?')],
  ];
}

function sentencesStage(): Row[] {
  return [
    ['vocabulary', ex.cloze('நாங்கள் சென்னையில் ___.', 'இருக்கிறோம்', ['இருக்கிறோம்', 'இருக்கிறாய்', 'இருக்கிறேன்'])],
    ['vocabulary', ex.cloze('___ ஒரு கார் இருக்கிறது.', 'என்னிடம்', ['என்னிடம்', 'நான்', 'என்'])],
    ['vocabulary', ex.cloze('எனக்கு டீ ___.', 'பிடிக்காது', ['போகாதே', 'பிடிக்காது', 'இல்லை'])],
    ['vocabulary', ex.cloze('நீங்கள் தமிழ் ___?', 'பேசுகிறீர்களா', ['பேசுகிறீர்களா', 'பேசுகிறேனா', 'பேசுகிறானா'])],
    ['vocabulary', ex.cloze('அவள் பள்ளியில் ___.', 'இருக்கிறாள்', ['இருக்கிறான்', 'இருக்கிறாள்', 'இருக்கிறோம்'])],
    ['vocabulary', ex.mcAnswer('"ரயில் நிலையம் எங்கே?" means...', 'Where is the station?', ['When is the train?', 'Who is at the station?'], 2)],
    ['vocabulary', ex.mcAnswer('Which is right?', 'எனக்கு மாம்பழம் பிடிக்கும்.', ['நான் மாம்பழம் பிடிக்கும்.', 'என் மாம்பழம் பிடிக்கிறேன்.'], 1)],
    ['listening', ex.soundPick('அவள் வருகிறாள்', ['அவன் வருகிறான்', 'அவள் வருகிறாள்'], 'He or she? Which do you hear?')],
  ];
}

function proBank(courseId: string, track: AgeTrack, codes: [string, string, string]): PlacementBank {
  return {
    id: `${courseId}-placement`,
    track,
    stages: [stage(courseId, codes[0], scriptStage()), stage(courseId, codes[1], wordsStage()), stage(courseId, codes[2], sentencesStage())],
  };
}

export const teenBank = proBank('ta-teen', 'teen', ['T1', 'T2', 'T3']);
export const adultBank = proBank('ta-adult', 'adult', ['H1', 'H2', 'A1']);
