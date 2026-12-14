import type { AgeTrack, Exercise, ExerciseDraft, PlacementBank, PlacementItem, Skill } from '../../types';
import { ex } from '../en/builders';

/**
 * Placement banks for the French courses, easiest stage first. Kids items are all heard or seen, so a child who cannot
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
  id: 'fr-kids-placement',
  track: 'kids',
  stages: [
    stage('fr-kids', 'K1', [
      ['phonics', ex.phonicsPick('m', ['n', 'm', 'r'])],
      ['phonics', ex.phonicsPick('v', ['v', 'f', 'b'])],
      ['phonics', ex.listenTap('avion', 'plane', ['ball', 'house'], 1)],
      ['phonics', ex.listenTap('soleil', 'sun', ['moon', 'star'], 0)],
      ['phonics', ex.pictureMatch('tortue', 'turtle', ['cow', 'lion'], 2)],
      ['phonics', ex.listenTap('nuage', 'cloud', ['sun', 'apple'], 1)],
    ]),
    stage('fr-kids', 'K2', [
      ['phonics', ex.phonicsPick('on', ['an', 'on', 'in'])],
      ['phonics', ex.phonicsPick('ou', ['ou', 'oi', 'au'])],
      ['phonics', ex.phonicsPick('ch', ['gn', 'ill', 'ch'])],
      ['listening', ex.listenTap('étoile', 'star', ['moon', 'sun'], 0)],
      ['listening', ex.listenTap('gâteau', 'cake', ['milk', 'fire'], 2)],
      ['listening', ex.listenTap('lapin', 'rabbit', ['elephant', 'candy'], 1)],
    ]),
    stage('fr-kids', 'K3', [
      ['vocabulary', ex.listenTap('rouge', 'red', ['blue', 'green'], 0)],
      ['vocabulary', ex.listenTap('trois', 'num3', ['num5', 'num8'], 1)],
      ['vocabulary', ex.pictureMatch('chien', 'dog', ['cat', 'horse'], 2)],
      ['vocabulary', ex.listenTap('banane', 'banana', ['apple', 'egg'], 1)],
      ['vocabulary', ex.listenTap('papa', 'dad', ['mum', 'baby'], 0)],
      ['vocabulary', ex.pictureMatch('poisson', 'fish', ['duck', 'frog'], 1)],
    ]),
    stage('fr-kids', 'K4', [
      ['listening', ex.listenTap("C'est un chien.", 'dog', ['cat', 'bird'], 0)],
      ['listening', ex.listenTap("J'aime les bananes.", 'banana', ['strawberry', 'cake'], 2)],
      ['listening', ex.listenTap("C'est une maison.", 'house', ['flower', 'ball'], 1)],
      ['listening', ex.soundPick('Au revoir!', ['Bonjour!', 'Au revoir!', 'Merci!'], 'What do you hear?')],
      ['listening', ex.listenTap("J'aime le fromage.", 'cheese', ['bread', 'milk'], 1)],
      ['listening', ex.soundPick('Ça va bien!', ['Merci!', 'Bonjour!', 'Ça va bien!'], 'What do you hear?')],
    ]),
  ],
};

function soundsStage(): Row[] {
  return [
    ['phonics', ex.soundPick('vin', ['vent', 'vin', 'vont'], 'Listen to the nose sound.')],
    ['phonics', ex.soundPick('poisson', ['poison', 'poisson'], 'Listen to the middle: s or ss?')],
    ['phonics', ex.soundPick('dessous', ['dessus', 'dessous'], 'Listen to the last vowel.')],
    ['phonics', ex.mcAnswer('In "petit", the final t is...', 'silent', ['said like t', 'said like d'], 0)],
    ['phonics', ex.mcAnswer('Which letter says "s" in "garçon"?', 'ç', ['g', 'c'], 2)],
    ['phonics', ex.mcAnswer('How do you say "eau"?', 'like "o"', ['like "e-a-u"', 'like "you"'], 0)],
    ['phonics', ex.mcAnswer('Which word has a nasal vowel?', 'pain', ['papa', 'pomme'], 1)],
    ['phonics', ex.soundPick('les amis', ['les amis', 'les mamies'], 'Which do you hear? Listen to the link between words.')],
  ];
}

function wordsStage(): Row[] {
  return [
    ['vocabulary', ex.mcAnswer('What does "chien" mean?', 'dog', ['cat', 'horse'], 0)],
    ['vocabulary', ex.mcAnswer('"Merci" means...', 'thank you', ['please', 'hello'], 1)],
    ['vocabulary', ex.mcAnswer('How do you say "the apple"?', 'la pomme', ['le pomme', 'les pomme'], 0)],
    ['vocabulary', ex.mcAnswer('"Sept" is...', '7', ['6', '9'], 2)],
    ['vocabulary', ex.listenTap('fromage', 'cheese', ['bread', 'egg'], 1)],
    ['vocabulary', ex.mcAnswer('Which word is a colour?', 'vert', ['vache', 'verre'], 1)],
    ['vocabulary', ex.mcAnswer('"La sœur" is...', 'the sister', ['the brother', 'the mother'], 0)],
    ['listening', ex.soundPick('bonne nuit', ['bonjour', 'bonne nuit', 'bonsoir'], 'Which do you hear?')],
  ];
}

function sentencesStage(): Row[] {
  return [
    ['vocabulary', ex.cloze('Nous ___ en France.', 'sommes', ['sommes', 'êtes', 'sont'])],
    ['vocabulary', ex.cloze("Elle ___ dix-huit ans.", 'a', ['est', 'a', 'as'])],
    ['vocabulary', ex.cloze("Je n'ai pas ___ voiture.", 'de', ['une', 'de', 'la'])],
    ['vocabulary', ex.cloze('Vous ___ anglais ?', 'parlez', ['parlez', 'parlons', 'parle'])],
    ['vocabulary', ex.cloze("J'aime ___ musique.", 'la', ['une', 'la', 'de'])],
    ['vocabulary', ex.mcAnswer('"Où est la gare ?" means...', 'Where is the station?', ['When is the train?', 'Who is at the station?'], 2)],
    ['vocabulary', ex.mcAnswer('Which is right?', "Il n'aime pas le thé.", ['Il ne aime pas le thé.', "Il n'aime le thé pas."], 1)],
    ['listening', ex.soundPick('ils ont', ['ils sont', 'ils ont'], 'Have or are? Which do you hear?')],
  ];
}

function proBank(courseId: string, track: AgeTrack, codes: [string, string, string]): PlacementBank {
  return {
    id: `${courseId}-placement`,
    track,
    stages: [stage(courseId, codes[0], soundsStage()), stage(courseId, codes[1], wordsStage()), stage(courseId, codes[2], sentencesStage())],
  };
}

export const teenBank = proBank('fr-teen', 'teen', ['T1', 'T2', 'T3']);
export const adultBank = proBank('fr-adult', 'adult', ['F1', 'F2', 'A1']);
