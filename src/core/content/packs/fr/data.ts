/**
 * French source tables shared by the kids, young learner and adult French courses.
 * Everything here is plain data; the level files turn it into lessons with the shared builders.
 * Instructions are written in English (the learners' language); everything the learner reads, hears or says is French.
 */

/** One letter of the alphabet. `say` is what the device voice is asked to read for the letter name. */
export interface FrLetter {
  letter: string;
  /** The letter name as French speakers say it, spelled out ("bé", "double vé"). */
  name: string;
  /** Text passed to French text to speech for the letter name. */
  say: string;
  /** A French word that starts with (or clearly shows) the letter. */
  word: string;
  meaning: string;
  imageId: string;
  /** Short tip for teens and adults. */
  hint: string;
  /** Even shorter tip for kids. */
  kidsHint: string;
}

export const ALPHABET: readonly FrLetter[] = [
  { letter: 'a', name: 'a', say: 'a', word: 'avion', meaning: 'plane', imageId: 'plane', hint: 'Open your mouth wide: a, as in "avion". Always this one sound, never "ay".', kidsHint: 'Open wide: a, a, avion!' },
  { letter: 'b', name: 'bé', say: 'b', word: 'ballon', meaning: 'ball', imageId: 'ball', hint: 'Like English b. The name is "bé".', kidsHint: 'Lips together, pop: b, b, ballon!' },
  { letter: 'c', name: 'cé', say: 'c', word: 'carotte', meaning: 'carrot', imageId: 'carrot', hint: 'Hard like k before a, o, u (carotte). Soft like s before e, i (cinéma).', kidsHint: 'C says k in carotte.' },
  { letter: 'd', name: 'dé', say: 'd', word: 'dauphin', meaning: 'dolphin', imageId: 'dolphin', hint: 'Tongue against the back of your top teeth, softer than English d.', kidsHint: 'D for dauphin, a happy dolphin!' },
  { letter: 'e', name: 'e', say: 'e', word: 'escargot', meaning: 'snail', imageId: 'snail', hint: 'The name sounds like "uh" with rounded lips. Before two consonants (escargot) it opens to "è".', kidsHint: 'E is round and soft: e, e, escargot.' },
  { letter: 'f', name: 'effe', say: 'f', word: 'fraise', meaning: 'strawberry', imageId: 'strawberry', hint: 'Like English f. The name is "effe".', kidsHint: 'Teeth on your lip and blow: f, fraise!' },
  { letter: 'g', name: 'gé', say: 'g', word: 'girafe', meaning: 'giraffe', imageId: 'giraffe', hint: 'Soft (like the s in "measure") before e, i: girafe. Hard before a, o, u: gâteau.', kidsHint: 'G in girafe is soft and buzzy.' },
  { letter: 'h', name: 'ache', say: 'h', word: 'hibou', meaning: 'owl', imageId: 'owl', hint: 'H is silent in French: "hibou" sounds like "ibou".', kidsHint: 'H is a quiet letter. Hibou says "ibou"!' },
  { letter: 'i', name: 'i', say: 'i', word: 'igloo', meaning: 'igloo', imageId: 'igloo', hint: 'Smile wide and say "ee", short and clean: i.', kidsHint: 'Big smile: i, i, igloo!' },
  { letter: 'j', name: 'ji', say: 'j', word: 'jus', meaning: 'juice', imageId: 'juice', hint: 'J sounds like the s in "measure", never like English j.', kidsHint: 'J buzzes softly: j, j, jus!' },
  { letter: 'k', name: 'ka', say: 'k', word: 'koala', meaning: 'koala', imageId: 'koala', hint: 'Like English k. It is rare in French words.', kidsHint: 'K for koala!' },
  { letter: 'l', name: 'elle', say: 'l', word: 'lion', meaning: 'lion', imageId: 'lion', hint: 'A light l with the tongue tip behind the top teeth.', kidsHint: 'L for lion. Roar!' },
  { letter: 'm', name: 'emme', say: 'm', word: 'maison', meaning: 'house', imageId: 'house', hint: 'Like English m. The name is "emme".', kidsHint: 'Hum: mmm, maison!' },
  { letter: 'n', name: 'enne', say: 'n', word: 'nuage', meaning: 'cloud', imageId: 'cloud', hint: 'Like English n. The name is "enne".', kidsHint: 'N for nuage, a fluffy cloud.' },
  { letter: 'o', name: 'o', say: 'o', word: 'orange', meaning: 'orange', imageId: 'orange', hint: 'Round your lips: o. One pure sound, no "ow" at the end.', kidsHint: 'Round lips: o, o, orange!' },
  { letter: 'p', name: 'pé', say: 'p', word: 'pomme', meaning: 'apple', imageId: 'apple', hint: 'Like English p but with almost no puff of air.', kidsHint: 'Pop your lips: p, p, pomme!' },
  { letter: 'q', name: 'ku', say: 'q', word: 'quatre', meaning: 'four', imageId: 'num4', hint: 'Q almost always comes with u, and "qu" sounds like k: quatre, qui.', kidsHint: 'Q and u say k: quatre!' },
  { letter: 'r', name: 'erre', say: 'r', word: 'renard', meaning: 'fox', imageId: 'fox', hint: 'The French r comes from the back of the throat, like a soft gargle.', kidsHint: 'R is a little growl in your throat: renard!' },
  { letter: 's', name: 'esse', say: 's', word: 'soleil', meaning: 'sun', imageId: 'sun', hint: 'Like English s. Between two vowels it buzzes like z: maison.', kidsHint: 'Hiss like a snake: s, soleil!' },
  { letter: 't', name: 'té', say: 't', word: 'tortue', meaning: 'turtle', imageId: 'turtle', hint: 'Tongue against the back of the top teeth, with no puff of air.', kidsHint: 'Tap your tongue: t, t, tortue!' },
  { letter: 'u', name: 'u', say: 'u', word: 'lune', meaning: 'moon', imageId: 'moon', hint: 'Say "ee", then round your lips without moving your tongue: u. English has no such sound.', kidsHint: 'Say ee, then make a kiss shape: u, lune!' },
  { letter: 'v', name: 'vé', say: 'v', word: 'vache', meaning: 'cow', imageId: 'cow', hint: 'Like English v. The name is "vé".', kidsHint: 'Buzz: vvv, vache. Moo!' },
  { letter: 'w', name: 'double vé', say: 'w', word: 'wagon', meaning: 'train car', imageId: 'train', hint: 'Called "double vé". In most French words it sounds like v: wagon.', kidsHint: 'W is "double vé": wagon!' },
  { letter: 'x', name: 'ixe', say: 'x', word: 'taxi', meaning: 'taxi', imageId: 'taxi', hint: 'Usually "ks" as in taxi. At the end of a word it is often silent: deux.', kidsHint: 'X says ks in taxi!' },
  { letter: 'y', name: 'i grec', say: 'y', word: 'yeux', meaning: 'eyes', imageId: 'eye', hint: 'Called "i grec" (Greek i). It sounds like i, or like y in "yes" before a vowel: yeux.', kidsHint: 'Y is "i grec": yeux, your eyes!' },
  { letter: 'z', name: 'zède', say: 'z', word: 'zèbre', meaning: 'zebra', imageId: 'zebra', hint: 'Like English z. The name is "zède".', kidsHint: 'Buzz like a bee: z, zèbre!' },
];

/** A French sound spelled with an accent or with more than one letter. */
export interface FrSound {
  grapheme: string;
  ipa: string;
  /** What the device voice reads to model the sound. */
  say: string;
  word: string;
  meaning: string;
  imageId: string;
  /** More words with the sound (all checked: they really contain it). */
  examples: string[];
  hint: string;
  kidsHint: string;
}

export const SOUNDS: readonly FrSound[] = [
  // Accents
  { grapheme: 'é', ipa: 'e', say: 'é', word: 'étoile', meaning: 'star', imageId: 'star', examples: ['été', 'bébé', 'café'], hint: 'é (accent aigu) is a closed "ay" with no glide: été, café.', kidsHint: 'é is a big smile sound: é, étoile!' },
  { grapheme: 'è', ipa: 'ɛ', say: 'è', word: 'mère', meaning: 'mother', imageId: 'mum', examples: ['père', 'frère', 'fête'], hint: 'è (accent grave) and ê are open, like e in "bed": mère, fête.', kidsHint: 'è opens your mouth more: è, mère!' },
  { grapheme: 'ç', ipa: 's', say: 'ça', word: 'garçon', meaning: 'boy', imageId: 'boy', examples: ['ça', 'leçon', 'français'], hint: 'The little tail (cédille) makes c soft: ç always sounds like s. garçon, ça va.', kidsHint: 'C with a tail says s: garçon!' },
  // Vowel teams
  { grapheme: 'ou', ipa: 'u', say: 'ou', word: 'bouche', meaning: 'mouth', imageId: 'mouth', examples: ['nous', 'rouge', 'loup'], hint: 'ou sounds like "oo" in "food": bouche, rouge.', kidsHint: 'o and u say "oo": bouche!' },
  { grapheme: 'oi', ipa: 'wa', say: 'oi', word: 'oiseau', meaning: 'bird', imageId: 'bird', examples: ['moi', 'trois', 'noir'], hint: 'oi sounds like "wa": oiseau, moi, trois.', kidsHint: 'o and i say "wa": oiseau!' },
  { grapheme: 'au', ipa: 'o', say: 'au', word: 'jaune', meaning: 'yellow', imageId: 'yellow', examples: ['chaud', 'auto', 'aussi'], hint: 'au sounds like a pure o: jaune, chaud.', kidsHint: 'a and u say o: jaune!' },
  { grapheme: 'eau', ipa: 'o', say: 'eau', word: 'gâteau', meaning: 'cake', imageId: 'cake', examples: ['eau', 'bateau', 'chapeau'], hint: 'eau is three letters and one sound, o: gâteau, bateau, and the word eau (water).', kidsHint: 'e, a, u together say o: gâteau!' },
  { grapheme: 'ai', ipa: 'ɛ', say: 'ai', word: 'lait', meaning: 'milk', imageId: 'milk', examples: ['maison', 'j\'aime', 'fraise'], hint: 'ai sounds like è: lait, maison, fraise.', kidsHint: 'a and i say è: lait!' },
  { grapheme: 'eu', ipa: 'ø', say: 'eu', word: 'feu', meaning: 'fire', imageId: 'fire', examples: ['deux', 'bleu', 'jeu'], hint: 'eu: say é with rounded lips. feu, bleu, deux.', kidsHint: 'Round lips: eu, feu!' },
  // Nasal vowels
  { grapheme: 'an', ipa: 'ɑ̃', say: 'an', word: 'éléphant', meaning: 'elephant', imageId: 'elephant', examples: ['maman', 'enfant', 'blanc'], hint: 'Nasal vowel: an and en sound the same. Let air through your nose and do not say the n: maman, enfant.', kidsHint: 'Say it through your nose: an, éléphant!' },
  { grapheme: 'on', ipa: 'ɔ̃', say: 'on', word: 'bonbon', meaning: 'sweet', imageId: 'candy', examples: ['maison', 'ballon', 'non'], hint: 'Nasal on: round lips, air through the nose, no n: bonbon, maison.', kidsHint: 'Round and nosey: on, bonbon!' },
  { grapheme: 'in', ipa: 'ɛ̃', say: 'in', word: 'lapin', meaning: 'rabbit', imageId: 'rabbit', examples: ['pain', 'vin', 'jardin'], hint: 'Nasal in (also spelled ain, ein, im): lapin, pain. No n sound at the end.', kidsHint: 'A nosey sound: in, lapin!' },
  // Consonant teams
  { grapheme: 'ch', ipa: 'ʃ', say: 'chat', word: 'chat', meaning: 'cat', imageId: 'cat', examples: ['chien', 'chapeau', 'vache'], hint: 'ch sounds like English "sh": chat, chapeau.', kidsHint: 'ch says shh: chat!' },
  { grapheme: 'gn', ipa: 'ɲ', say: 'montagne', word: 'montagne', meaning: 'mountain', imageId: 'mountain', examples: ['champignon', 'ligne', 'Espagne'], hint: 'gn sounds like "ny" in "canyon": montagne, champignon.', kidsHint: 'g and n say "ny": montagne!' },
  { grapheme: 'ill', ipa: 'j', say: 'fille', word: 'fille', meaning: 'girl', imageId: 'girl', examples: ['famille', 'papillon', 'oreille'], hint: 'ill often sounds like y in "yes": fille, famille. Watch out: ville and mille keep the l.', kidsHint: 'ill says y: fille!' },
];

/** A French word with its meaning, gender (for nouns) and a picture where one fits. */
export interface FrWord {
  fr: string;
  en: string;
  /** Gender of a noun: masculine (le, un) or feminine (la, une). */
  g?: 'm' | 'f';
  imageId?: string;
  /** Plural noun (les, des). */
  pl?: boolean;
}

export interface WordSet {
  key: string;
  title: string;
  kidsTitle: string;
  description: string;
  imageId: string;
  words: FrWord[];
}

const w = (fr: string, en: string, imageId?: string, g?: 'm' | 'f'): FrWord => ({ fr, en, ...(g ? { g } : {}), ...(imageId ? { imageId } : {}) });

export const GREETINGS: WordSet = {
  key: 'greetings',
  title: 'Hello and goodbye',
  kidsTitle: 'Bonjour!',
  description: 'Greet people, say please and thank you, and say goodbye.',
  imageId: 'heart',
  words: [
    w('bonjour', 'hello / good morning'),
    w('salut', 'hi / bye (with friends)'),
    w('au revoir', 'goodbye'),
    w('merci', 'thank you'),
    w("s'il vous plaît", 'please (polite)'),
    w('oui', 'yes'),
    w('non', 'no'),
    w('pardon', 'sorry / excuse me'),
    w('bonsoir', 'good evening'),
    w('bonne nuit', 'good night'),
    w('à bientôt', 'see you soon'),
    w('de rien', "you're welcome"),
  ],
};

export const NUMBERS: WordSet = {
  key: 'numbers',
  title: 'Numbers 1 to 10',
  kidsTitle: 'Un, deux, trois!',
  description: 'Count from one to ten.',
  imageId: 'num3',
  words: [
    w('un', 'one', 'num1'),
    w('deux', 'two', 'num2'),
    w('trois', 'three', 'num3'),
    w('quatre', 'four', 'num4'),
    w('cinq', 'five', 'num5'),
    w('six', 'six', 'num6'),
    w('sept', 'seven', 'num7'),
    w('huit', 'eight', 'num8'),
    w('neuf', 'nine', 'num9'),
    w('dix', 'ten', 'num10'),
  ],
};

export const NUMBERS_TEEN: WordSet = {
  key: 'numbers2',
  title: 'Numbers 11 to 20',
  kidsTitle: 'Numbers 11 to 20',
  description: 'Count on to twenty: onze, douze, treize...',
  imageId: 'num10',
  words: [
    w('onze', 'eleven'),
    w('douze', 'twelve'),
    w('treize', 'thirteen'),
    w('quatorze', 'fourteen'),
    w('quinze', 'fifteen'),
    w('seize', 'sixteen'),
    w('dix-sept', 'seventeen'),
    w('dix-huit', 'eighteen'),
    w('dix-neuf', 'nineteen'),
    w('vingt', 'twenty'),
  ],
};

export const COLOURS: WordSet = {
  key: 'colours',
  title: 'Colours',
  kidsTitle: 'Les couleurs',
  description: 'Name the colours of the rainbow and more.',
  imageId: 'rainbow',
  words: [
    w('rouge', 'red', 'red'),
    w('bleu', 'blue', 'blue'),
    w('vert', 'green', 'green'),
    w('jaune', 'yellow', 'yellow'),
    w('noir', 'black', 'black'),
    w('blanc', 'white', 'white'),
    w('rose', 'pink'),
    w('orange', 'orange'),
    w('violet', 'purple'),
    w('gris', 'grey'),
    w('marron', 'brown'),
  ],
};

export const ANIMALS: WordSet = {
  key: 'animals',
  title: 'Animals',
  kidsTitle: 'Les animaux',
  description: 'Pets, farm animals and the zoo.',
  imageId: 'cat',
  words: [
    w('chat', 'cat', 'cat', 'm'),
    w('chien', 'dog', 'dog', 'm'),
    w('oiseau', 'bird', 'bird', 'm'),
    w('poisson', 'fish', 'fish', 'm'),
    w('cheval', 'horse', 'horse', 'm'),
    w('vache', 'cow', 'cow', 'f'),
    w('lapin', 'rabbit', 'rabbit', 'm'),
    w('souris', 'mouse', 'mouse', 'f'),
    w('canard', 'duck', 'duck', 'm'),
    w('grenouille', 'frog', 'frog', 'f'),
    w('ours', 'bear', 'bear', 'm'),
    w('singe', 'monkey', 'monkey', 'm'),
  ],
};

export const FOOD: WordSet = {
  key: 'food',
  title: 'Food and drink',
  kidsTitle: 'Miam miam!',
  description: 'Fruit, breakfast and things to drink.',
  imageId: 'croissant',
  words: [
    w('pomme', 'apple', 'apple', 'f'),
    w('banane', 'banana', 'banana', 'f'),
    w('fraise', 'strawberry', 'strawberry', 'f'),
    w('pain', 'bread', 'bread', 'm'),
    w('fromage', 'cheese', 'cheese', 'm'),
    w('lait', 'milk', 'milk', 'm'),
    w('eau', 'water', 'water', 'f'),
    w('œuf', 'egg', 'egg', 'm'),
    w('gâteau', 'cake', 'cake', 'm'),
    w('croissant', 'croissant', 'croissant', 'm'),
    w('carotte', 'carrot', 'carrot', 'f'),
    w('chocolat', 'chocolate', 'chocolate', 'm'),
  ],
};

export const FAMILY: WordSet = {
  key: 'family',
  title: 'Family and people',
  kidsTitle: 'Ma famille',
  description: 'Talk about the people in your family.',
  imageId: 'mum',
  words: [
    w('maman', 'mum', 'mum', 'f'),
    w('papa', 'dad', 'dad', 'm'),
    w('bébé', 'baby', 'baby', 'm'),
    w('garçon', 'boy', 'boy', 'm'),
    w('fille', 'girl / daughter', 'girl', 'f'),
    w('grand-mère', 'grandmother', 'grandma', 'f'),
    w('grand-père', 'grandfather', 'grandpa', 'm'),
    w('homme', 'man', 'man', 'm'),
    w('femme', 'woman / wife', 'woman', 'f'),
    w('frère', 'brother', undefined, 'm'),
    w('sœur', 'sister', undefined, 'f'),
  ],
};

export const BODY: WordSet = {
  key: 'body',
  title: 'The body',
  kidsTitle: 'Mon corps',
  description: 'Eyes, nose, hands and feet.',
  imageId: 'hand',
  words: [
    w('nez', 'nose', 'nose', 'm'),
    w('bouche', 'mouth', 'mouth', 'f'),
    w('oreille', 'ear', 'ear', 'f'),
    w('main', 'hand', 'hand', 'f'),
    w('pied', 'foot', 'foot', 'm'),
    w('dent', 'tooth', 'tooth', 'f'),
    { fr: 'yeux', en: 'eyes', imageId: 'eye', g: 'm', pl: true },
  ],
};

export const THINGS: WordSet = {
  key: 'things',
  title: 'Things around me',
  kidsTitle: 'Mes affaires',
  description: 'School things and things at home.',
  imageId: 'book',
  words: [
    w('livre', 'book', 'book', 'm'),
    w('stylo', 'pen', 'pen', 'm'),
    w('crayon', 'pencil', 'pencil', 'm'),
    w('sac', 'bag', 'bag', 'm'),
    w('chaise', 'chair', 'chair', 'f'),
    w('table', 'table', 'table', 'f'),
    w('lit', 'bed', 'bed', 'm'),
    w('porte', 'door', 'door', 'f'),
    w('clé', 'key', 'key', 'f'),
    w('téléphone', 'phone', 'phone', 'm'),
    w('chapeau', 'hat', 'hat', 'm'),
    w('chaussure', 'shoe', 'shoe', 'f'),
  ],
};

export const TRAVEL: WordSet = {
  key: 'travel',
  title: 'Getting around',
  kidsTitle: 'En route!',
  description: 'Transport and places in town.',
  imageId: 'map_pin',
  words: [
    w('voiture', 'car', 'car', 'f'),
    w('vélo', 'bike', 'bike', 'm'),
    w('bus', 'bus', 'bus', 'm'),
    w('train', 'train', 'train', 'm'),
    w('avion', 'plane', 'plane', 'm'),
    w('bateau', 'boat', 'boat', 'm'),
    w('hôtel', 'hotel', 'hotel', 'm'),
    w('école', 'school', 'school', 'f'),
    w('hôpital', 'hospital', 'hospital', 'm'),
    w('aéroport', 'airport', 'airport', 'm'),
    w('magasin', 'shop', 'shop', 'm'),
    w('billet', 'ticket', 'ticket', 'm'),
  ],
};

export const NATURE: WordSet = {
  key: 'nature',
  title: 'Weather and nature',
  kidsTitle: 'Dehors',
  description: 'Sun, rain, trees and flowers.',
  imageId: 'sun',
  words: [
    w('soleil', 'sun', 'sun', 'm'),
    w('nuage', 'cloud', 'cloud', 'm'),
    w('pluie', 'rain', 'rain', 'f'),
    w('neige', 'snow', 'snow', 'f'),
    w('arbre', 'tree', 'tree', 'm'),
    w('fleur', 'flower', 'flower', 'f'),
    w('étoile', 'star', 'star', 'f'),
    w('lune', 'moon', 'moon', 'f'),
    w('montagne', 'mountain', 'mountain', 'f'),
    w('plage', 'beach', 'beach', 'f'),
  ],
};

export const DAYS: WordSet = {
  key: 'days',
  title: 'Days of the week',
  kidsTitle: 'Les jours',
  description: 'Monday to Sunday, and today, tomorrow, yesterday.',
  imageId: 'calendar',
  words: [
    w('lundi', 'Monday'),
    w('mardi', 'Tuesday'),
    w('mercredi', 'Wednesday'),
    w('jeudi', 'Thursday'),
    w('vendredi', 'Friday'),
    w('samedi', 'Saturday'),
    w('dimanche', 'Sunday'),
    w("aujourd'hui", 'today'),
    w('demain', 'tomorrow'),
    w('hier', 'yesterday'),
  ],
};

export const ARTICLE: Record<'m' | 'f', { def: string; indef: string }> = { m: { def: 'le', indef: 'un' }, f: { def: 'la', indef: 'une' } };
const VOWEL_START = /^[aeiouyéèêàâîôûœh]/i;

/** "le chat", "la pomme", "l'oiseau", "les yeux". */
export function withDef(word: FrWord): string {
  if (word.pl) return `les ${word.fr}`;
  if (!word.g) return word.fr;
  if (VOWEL_START.test(word.fr)) return `l'${word.fr}`;
  return `${ARTICLE[word.g].def} ${word.fr}`;
}

/** "un chat", "une pomme", "des yeux". */
export function withIndef(word: FrWord): string {
  if (word.pl) return `des ${word.fr}`;
  if (!word.g) return word.fr;
  return `${ARTICLE[word.g].indef} ${word.fr}`;
}

/** English with "the": "the cat". */
export function enDef(word: FrWord): string {
  return word.g ? `the ${word.en}` : word.en;
}
