/**
 * German source tables shared by the kids, young learner and adult German courses.
 * Everything here is plain data; the level files turn it into lessons with the shared builders.
 * Instructions are written in English (the learners' language); everything the learner reads, hears or says is German.
 */

/** One letter of the alphabet. `say` is what the device voice is asked to read for the letter name. */
export interface DeLetter {
  letter: string;
  /** The letter name as German speakers say it, spelled out ("be", "jott"). */
  name: string;
  /** Text passed to German text to speech for the letter name. */
  say: string;
  /** A German word that starts with (or clearly shows) the letter. */
  word: string;
  meaning: string;
  imageId: string;
  /** Short tip for teens and adults. */
  hint: string;
  /** Even shorter tip for kids. */
  kidsHint: string;
}

export const ALPHABET: readonly DeLetter[] = [
  { letter: 'a', name: 'a', say: 'a', word: 'Apfel', meaning: 'apple', imageId: 'apple', hint: 'Open your mouth wide: a, as in "Apfel". One pure sound, never "ay".', kidsHint: 'Open wide: a, a, Apfel!' },
  { letter: 'b', name: 'be', say: 'b', word: 'Ball', meaning: 'ball', imageId: 'ball', hint: 'Like English b. At the end of a word it sounds like p: gelb.', kidsHint: 'Lips together, pop: b, b, Ball!' },
  { letter: 'c', name: 'ce', say: 'c', word: 'Computer', meaning: 'computer', imageId: 'computer', hint: 'Rare on its own: k in "Computer", ts in a few words. Mostly you meet it in ch, ck and sch.', kidsHint: 'C says k in Computer.' },
  { letter: 'd', name: 'de', say: 'd', word: 'Delfin', meaning: 'dolphin', imageId: 'dolphin', hint: 'Like English d. At the end of a word it sounds like t: Hund.', kidsHint: 'D for Delfin, a happy dolphin!' },
  { letter: 'e', name: 'e', say: 'e', word: 'Elefant', meaning: 'elephant', imageId: 'elephant', hint: 'Long e is like "ay" with no glide (Tee). Short e is like e in "bed" (Elefant). At the end of a word it is a soft "uh": Katze.', kidsHint: 'E for Elefant. Trumpet!' },
  { letter: 'f', name: 'ef', say: 'f', word: 'Fisch', meaning: 'fish', imageId: 'fish', hint: 'Like English f. The name is "ef".', kidsHint: 'Teeth on your lip and blow: f, Fisch!' },
  { letter: 'g', name: 'ge', say: 'g', word: 'Geschenk', meaning: 'present', imageId: 'gift', hint: 'Always hard, as in "go": Geschenk, gut. At the end of a word it sounds like k: Tag.', kidsHint: 'G for Geschenk, a present!' },
  { letter: 'h', name: 'ha', say: 'h', word: 'Hund', meaning: 'dog', imageId: 'dog', hint: 'A breathy h at the start: Hund. After a vowel it is silent and makes the vowel long: gehen, Uhr.', kidsHint: 'Breathe out: h, h, Hund. Woof!' },
  { letter: 'i', name: 'i', say: 'i', word: 'Iglu', meaning: 'igloo', imageId: 'igloo', hint: 'Smile and say "ee": Iglu. Short i is like i in "bit": Fisch.', kidsHint: 'Big smile: i, i, Iglu!' },
  { letter: 'j', name: 'jott', say: 'j', word: 'Junge', meaning: 'boy', imageId: 'boy', hint: 'J sounds like y in "yes": Junge, ja. Never like English j.', kidsHint: 'J says y: Junge!' },
  { letter: 'k', name: 'ka', say: 'k', word: 'Katze', meaning: 'cat', imageId: 'cat', hint: 'Like English k, with a little puff of air.', kidsHint: 'K for Katze. Miaow!' },
  { letter: 'l', name: 'el', say: 'l', word: 'Löwe', meaning: 'lion', imageId: 'lion', hint: 'A light, clear l with the tongue tip behind the top teeth.', kidsHint: 'L for Löwe. Roar!' },
  { letter: 'm', name: 'em', say: 'm', word: 'Maus', meaning: 'mouse', imageId: 'mouse', hint: 'Like English m. The name is "em".', kidsHint: 'Hum: mmm, Maus!' },
  { letter: 'n', name: 'en', say: 'n', word: 'Nase', meaning: 'nose', imageId: 'nose', hint: 'Like English n. The name is "en".', kidsHint: 'Touch your Nase, your nose!' },
  { letter: 'o', name: 'o', say: 'o', word: 'Oktopus', meaning: 'octopus', imageId: 'octopus', hint: 'Round your lips: o. One pure sound, no "ow" at the end.', kidsHint: 'Round lips: o, o, Oktopus!' },
  { letter: 'p', name: 'pe', say: 'p', word: 'Pinguin', meaning: 'penguin', imageId: 'penguin', hint: 'Like English p, with a puff of air.', kidsHint: 'Pop your lips: p, p, Pinguin!' },
  { letter: 'q', name: 'ku', say: 'q', word: 'Quietscheente', meaning: 'rubber duck', imageId: 'duck', hint: 'Q always comes with u, and "qu" sounds like "kv": Quietscheente, Quiz.', kidsHint: 'Q and u say kv: Quietscheente, squeak!' },
  { letter: 'r', name: 'er', say: 'r', word: 'Rakete', meaning: 'rocket', imageId: 'rocket', hint: 'The German r comes from the back of the throat, like a soft gargle. At the end of a word it softens to "a": Tür, Lehrer.', kidsHint: 'R is a little growl in your throat: Rakete!' },
  { letter: 's', name: 'es', say: 's', word: 'Sonne', meaning: 'sun', imageId: 'sun', hint: 'Before a vowel s buzzes like z: Sonne, Rose. At the end of a word it hisses: Haus.', kidsHint: 'Buzz like a bee: s, Sonne!' },
  { letter: 't', name: 'te', say: 't', word: 'Tiger', meaning: 'tiger', imageId: 'tiger', hint: 'Like English t, with a puff of air.', kidsHint: 'Tap your tongue: t, t, Tiger!' },
  { letter: 'u', name: 'u', say: 'u', word: 'Uhr', meaning: 'clock', imageId: 'clock', hint: 'Round your lips and say "oo": Uhr, gut.', kidsHint: 'Round lips: u, u, Uhr. Tick tock!' },
  { letter: 'v', name: 'fau', say: 'v', word: 'Vogel', meaning: 'bird', imageId: 'bird', hint: 'Called "fau". In most German words it sounds like f: Vogel, vier.', kidsHint: 'V says f: Vogel, a bird!' },
  { letter: 'w', name: 'we', say: 'w', word: 'Wal', meaning: 'whale', imageId: 'whale', hint: 'W sounds like English v: Wal, Wasser.', kidsHint: 'W says v: Wal, a big whale!' },
  { letter: 'x', name: 'ix', say: 'x', word: 'Taxi', meaning: 'taxi', imageId: 'taxi', hint: 'Sounds like "ks": Taxi. Rare in German words.', kidsHint: 'X says ks in Taxi!' },
  { letter: 'y', name: 'ypsilon', say: 'y', word: 'Teddy', meaning: 'teddy bear', imageId: 'teddy', hint: 'Called "ypsilon". It is rare: like i in Teddy, like ü in a few words.', kidsHint: 'Y is "ypsilon": Teddy!' },
  { letter: 'z', name: 'zett', say: 'z', word: 'Zebra', meaning: 'zebra', imageId: 'zebra', hint: 'Z always sounds like "ts", as in "cats": Zebra, zehn.', kidsHint: 'Z says ts: Zebra!' },
];

/** A German sound spelled with an umlaut, ß or more than one letter. */
export interface DeSound {
  grapheme: string;
  ipa: string;
  /** What the device voice reads to model the sound. */
  say: string;
  word: string;
  meaning: string;
  imageId: string;
  /** More words with the sound (all checked: they really contain it, in lower case). */
  examples: string[];
  hint: string;
  kidsHint: string;
}

export const SOUNDS: readonly DeSound[] = [
  // Umlauts and ß
  { grapheme: 'ä', ipa: 'ɛ', say: 'ä', word: 'Bär', meaning: 'bear', imageId: 'bear', examples: ['Käse', 'Mädchen', 'spät'], hint: 'ä sounds like e in "bed", short or long: Bär, Käse. Typed without the dots it is "ae".', kidsHint: 'ä opens your mouth: ä, Bär!' },
  { grapheme: 'ö', ipa: 'ø', say: 'ö', word: 'Brötchen', meaning: 'bread roll', imageId: 'bread', examples: ['schön', 'Löwe', 'hören'], hint: 'ö: say "ay" with rounded lips. schön, Löwe. Typed without the dots it is "oe".', kidsHint: 'Round lips and say e: ö, Brötchen!' },
  { grapheme: 'ü', ipa: 'y', say: 'ü', word: 'Tür', meaning: 'door', imageId: 'door', examples: ['grün', 'über', 'müde'], hint: 'ü: say "ee", then round your lips without moving your tongue. grün, Tür. Typed without the dots it is "ue".', kidsHint: 'Say ee, then make a kiss shape: ü, Tür!' },
  { grapheme: 'ß', ipa: 's', say: 'ß', word: 'Fuß', meaning: 'foot', imageId: 'foot', examples: ['groß', 'weiß', 'Straße'], hint: 'ß (Eszett) is a sharp s, used after a long vowel or au, ei, eu: Fuß, groß. Without it, type "ss".', kidsHint: 'ß hisses like a snake: Fuß!' },
  // Vowel teams
  { grapheme: 'ei', ipa: 'aɪ', say: 'ei', word: 'Ei', meaning: 'egg', imageId: 'egg', examples: ['drei', 'mein', 'klein'], hint: 'ei sounds like English "eye": Ei, drei, mein. Never "ee".', kidsHint: 'e and i say "eye": Ei!' },
  { grapheme: 'ie', ipa: 'iː', say: 'ie', word: 'Biene', meaning: 'bee', imageId: 'bee', examples: ['vier', 'sieben', 'Liebe'], hint: 'ie is a long "ee": Biene, vier. Tip: say the second letter.', kidsHint: 'i and e say "ee": Biene, buzz!' },
  { grapheme: 'eu', ipa: 'ɔʏ', say: 'eu', word: 'Eule', meaning: 'owl', imageId: 'owl', examples: ['neun', 'heute', 'Freund'], hint: 'eu (and äu) sounds like "oy" in "boy": Eule, neun, Häuser.', kidsHint: 'e and u say "oy": Eule, hoo hoo!' },
  { grapheme: 'au', ipa: 'aʊ', say: 'au', word: 'Haus', meaning: 'house', imageId: 'house', examples: ['blau', 'Frau', 'Baum'], hint: 'au sounds like "ow" in "how": Haus, blau, Frau.', kidsHint: 'a and u say "ow": Haus!' },
  // Consonant teams
  { grapheme: 'sch', ipa: 'ʃ', say: 'sch', word: 'Schaf', meaning: 'sheep', imageId: 'sheep', examples: ['Fisch', 'Tasche', 'schön'], hint: 'sch sounds like English "sh": Schaf, Fisch, schön.', kidsHint: 's, c and h say shh: Schaf!' },
  { grapheme: 'ch', ipa: 'x', say: 'ach', word: 'Buch', meaning: 'book', imageId: 'book', examples: ['acht', 'Milch', 'ich'], hint: 'After a, o, u and au, ch is a rough sound in the throat: Buch, acht. After other letters it is a soft hiss, like the h in "huge": ich, Milch.', kidsHint: 'ch is a little scratch in your throat: Buch!' },
  { grapheme: 'sp', ipa: 'ʃp', say: 'sp', word: 'Spinne', meaning: 'spider', imageId: 'spider', examples: ['spielen', 'sprechen', 'spät'], hint: 'At the start of a word or word part, sp sounds like "shp": Spinne, spielen.', kidsHint: 'sp says shp: Spinne!' },
  { grapheme: 'st', ipa: 'ʃt', say: 'st', word: 'Stern', meaning: 'star', imageId: 'star', examples: ['stehen', 'still', 'stark'], hint: 'At the start of a word or word part, st sounds like "sht": Stern, stehen.', kidsHint: 'st says sht: Stern, a star!' },
  { grapheme: 'pf', ipa: 'pf', say: 'pf', word: 'Pferd', meaning: 'horse', imageId: 'horse', examples: ['Apfel', 'Kopf', 'Topf'], hint: 'Say p and f together, fast: Pferd, Apfel, Kopf.', kidsHint: 'p and f together: Pferd, neigh!' },
];

export type Gender = 'm' | 'f' | 'n';

/** A German word with its meaning, gender (for nouns) and a picture where one fits. */
export interface DeWord {
  de: string;
  en: string;
  /** Gender of a noun: der (m), die (f), das (n). */
  g?: Gender;
  imageId?: string;
  /** Plural noun (die). */
  pl?: boolean;
}

export interface WordSet {
  key: string;
  title: string;
  kidsTitle: string;
  description: string;
  imageId: string;
  words: DeWord[];
}

const w = (de: string, en: string, imageId?: string, g?: Gender): DeWord => ({ de, en, ...(g ? { g } : {}), ...(imageId ? { imageId } : {}) });

export const GREETINGS: WordSet = {
  key: 'greetings',
  title: 'Hello and goodbye',
  kidsTitle: 'Hallo!',
  description: 'Greet people, say please and thank you, and say goodbye.',
  imageId: 'heart',
  words: [
    w('hallo', 'hello'),
    w('guten Morgen', 'good morning'),
    w('guten Tag', 'good day / hello (polite)'),
    w('tschüss', 'bye'),
    w('auf Wiedersehen', 'goodbye (polite)'),
    w('danke', 'thank you'),
    w('bitte', 'please / you are welcome'),
    w('ja', 'yes'),
    w('nein', 'no'),
    w('Entschuldigung', 'sorry / excuse me'),
    w('guten Abend', 'good evening'),
    w('gute Nacht', 'good night'),
  ],
};

export const NUMBERS: WordSet = {
  key: 'numbers',
  title: 'Numbers 1 to 10',
  kidsTitle: 'Eins, zwei, drei!',
  description: 'Count from one to ten.',
  imageId: 'num3',
  words: [
    w('eins', 'one', 'num1'),
    w('zwei', 'two', 'num2'),
    w('drei', 'three', 'num3'),
    w('vier', 'four', 'num4'),
    w('fünf', 'five', 'num5'),
    w('sechs', 'six', 'num6'),
    w('sieben', 'seven', 'num7'),
    w('acht', 'eight', 'num8'),
    w('neun', 'nine', 'num9'),
    w('zehn', 'ten', 'num10'),
  ],
};

export const NUMBERS_TEEN: WordSet = {
  key: 'numbers2',
  title: 'Numbers 11 to 20',
  kidsTitle: 'Numbers 11 to 20',
  description: 'Count on to twenty: elf, zwölf, dreizehn...',
  imageId: 'num10',
  words: [
    w('elf', 'eleven'),
    w('zwölf', 'twelve'),
    w('dreizehn', 'thirteen'),
    w('vierzehn', 'fourteen'),
    w('fünfzehn', 'fifteen'),
    w('sechzehn', 'sixteen'),
    w('siebzehn', 'seventeen'),
    w('achtzehn', 'eighteen'),
    w('neunzehn', 'nineteen'),
    w('zwanzig', 'twenty'),
  ],
};

export const COLOURS: WordSet = {
  key: 'colours',
  title: 'Colours',
  kidsTitle: 'Die Farben',
  description: 'Name the colours of the rainbow and more.',
  imageId: 'rainbow',
  words: [
    w('rot', 'red', 'red'),
    w('blau', 'blue', 'blue'),
    w('grün', 'green', 'green'),
    w('gelb', 'yellow', 'yellow'),
    w('schwarz', 'black', 'black'),
    w('weiß', 'white', 'white'),
    w('lila', 'purple', 'purple'),
    w('rosa', 'pink'),
    w('orange', 'orange'),
    w('grau', 'grey'),
    w('braun', 'brown'),
  ],
};

export const ANIMALS: WordSet = {
  key: 'animals',
  title: 'Animals',
  kidsTitle: 'Die Tiere',
  description: 'Pets, farm animals and the zoo.',
  imageId: 'cat',
  words: [
    w('Katze', 'cat', 'cat', 'f'),
    w('Hund', 'dog', 'dog', 'm'),
    w('Vogel', 'bird', 'bird', 'm'),
    w('Fisch', 'fish', 'fish', 'm'),
    w('Pferd', 'horse', 'horse', 'n'),
    w('Kuh', 'cow', 'cow', 'f'),
    w('Hase', 'rabbit', 'rabbit', 'm'),
    w('Maus', 'mouse', 'mouse', 'f'),
    w('Ente', 'duck', 'duck', 'f'),
    w('Frosch', 'frog', 'frog', 'm'),
    w('Bär', 'bear', 'bear', 'm'),
    w('Affe', 'monkey', 'monkey', 'm'),
  ],
};

export const FOOD: WordSet = {
  key: 'food',
  title: 'Food and drink',
  kidsTitle: 'Lecker!',
  description: 'Fruit, breakfast and things to drink.',
  imageId: 'bread',
  words: [
    w('Apfel', 'apple', 'apple', 'm'),
    w('Banane', 'banana', 'banana', 'f'),
    w('Erdbeere', 'strawberry', 'strawberry', 'f'),
    w('Brot', 'bread', 'bread', 'n'),
    w('Käse', 'cheese', 'cheese', 'm'),
    w('Milch', 'milk', 'milk', 'f'),
    w('Wasser', 'water', 'water', 'n'),
    w('Ei', 'egg', 'egg', 'n'),
    w('Kuchen', 'cake', 'cake', 'm'),
    w('Brezel', 'pretzel', undefined, 'f'),
    w('Karotte', 'carrot', 'carrot', 'f'),
    w('Schokolade', 'chocolate', 'chocolate', 'f'),
  ],
};

export const FAMILY: WordSet = {
  key: 'family',
  title: 'Family and people',
  kidsTitle: 'Meine Familie',
  description: 'Talk about the people in your family.',
  imageId: 'mum',
  words: [
    w('Mama', 'mum', 'mum', 'f'),
    w('Papa', 'dad', 'dad', 'm'),
    w('Baby', 'baby', 'baby', 'n'),
    w('Junge', 'boy', 'boy', 'm'),
    w('Mädchen', 'girl', 'girl', 'n'),
    w('Oma', 'grandma', 'grandma', 'f'),
    w('Opa', 'grandpa', 'grandpa', 'm'),
    w('Mann', 'man / husband', 'man', 'm'),
    w('Frau', 'woman / wife', 'woman', 'f'),
    w('Bruder', 'brother', undefined, 'm'),
    w('Schwester', 'sister', undefined, 'f'),
  ],
};

export const BODY: WordSet = {
  key: 'body',
  title: 'The body',
  kidsTitle: 'Mein Körper',
  description: 'Eyes, nose, hands and feet.',
  imageId: 'hand',
  words: [
    w('Nase', 'nose', 'nose', 'f'),
    w('Mund', 'mouth', 'mouth', 'm'),
    w('Ohr', 'ear', 'ear', 'n'),
    w('Hand', 'hand', 'hand', 'f'),
    w('Fuß', 'foot', 'foot', 'm'),
    w('Zahn', 'tooth', 'tooth', 'm'),
    { de: 'Augen', en: 'eyes', imageId: 'eye', g: 'n', pl: true },
  ],
};

export const THINGS: WordSet = {
  key: 'things',
  title: 'Things around me',
  kidsTitle: 'Meine Sachen',
  description: 'School things and things at home.',
  imageId: 'book',
  words: [
    w('Buch', 'book', 'book', 'n'),
    w('Kuli', 'pen', 'pen', 'm'),
    w('Bleistift', 'pencil', 'pencil', 'm'),
    w('Tasche', 'bag', 'bag', 'f'),
    w('Stuhl', 'chair', 'chair', 'm'),
    w('Tisch', 'table', 'table', 'm'),
    w('Bett', 'bed', 'bed', 'n'),
    w('Tür', 'door', 'door', 'f'),
    w('Schlüssel', 'key', 'key', 'm'),
    w('Handy', 'mobile phone', 'phone', 'n'),
    w('Hut', 'hat', 'hat', 'm'),
    w('Schuh', 'shoe', 'shoe', 'm'),
  ],
};

export const TRAVEL: WordSet = {
  key: 'travel',
  title: 'Getting around',
  kidsTitle: 'Unterwegs',
  description: 'Transport and places in town.',
  imageId: 'map_pin',
  words: [
    w('Auto', 'car', 'car', 'n'),
    w('Fahrrad', 'bike', 'bike', 'n'),
    w('Bus', 'bus', 'bus', 'm'),
    w('Zug', 'train', 'train', 'm'),
    w('Flugzeug', 'plane', 'plane', 'n'),
    w('Schiff', 'ship', 'ship', 'n'),
    w('Hotel', 'hotel', 'hotel', 'n'),
    w('Schule', 'school', 'school', 'f'),
    w('Krankenhaus', 'hospital', 'hospital', 'n'),
    w('Flughafen', 'airport', 'airport', 'm'),
    w('Geschäft', 'shop', 'shop', 'n'),
    w('Fahrkarte', 'ticket', 'ticket', 'f'),
  ],
};

export const NATURE: WordSet = {
  key: 'nature',
  title: 'Weather and nature',
  kidsTitle: 'Draußen',
  description: 'Sun, rain, trees and flowers.',
  imageId: 'sun',
  words: [
    w('Sonne', 'sun', 'sun', 'f'),
    w('Wolke', 'cloud', 'cloud', 'f'),
    w('Regen', 'rain', 'rain', 'm'),
    w('Schnee', 'snow', 'snow', 'm'),
    w('Baum', 'tree', 'tree', 'm'),
    w('Blume', 'flower', 'flower', 'f'),
    w('Stern', 'star', 'star', 'm'),
    w('Mond', 'moon', 'moon', 'm'),
    w('Berg', 'mountain', 'mountain', 'm'),
    w('Strand', 'beach', 'beach', 'm'),
  ],
};

export const DAYS: WordSet = {
  key: 'days',
  title: 'Days of the week',
  kidsTitle: 'Die Tage',
  description: 'Monday to Sunday, and today, tomorrow, yesterday.',
  imageId: 'calendar',
  words: [
    w('Montag', 'Monday'),
    w('Dienstag', 'Tuesday'),
    w('Mittwoch', 'Wednesday'),
    w('Donnerstag', 'Thursday'),
    w('Freitag', 'Friday'),
    w('Samstag', 'Saturday'),
    w('Sonntag', 'Sunday'),
    w('heute', 'today'),
    w('morgen', 'tomorrow'),
    w('gestern', 'yesterday'),
  ],
};

export const ARTICLE: Record<Gender, { def: string; indef: string }> = { m: { def: 'der', indef: 'ein' }, f: { def: 'die', indef: 'eine' }, n: { def: 'das', indef: 'ein' } };

/** "der Hund", "die Katze", "das Buch", "die Augen". */
export function withDef(word: DeWord): string {
  if (word.pl) return `die ${word.de}`;
  if (!word.g) return word.de;
  return `${ARTICLE[word.g].def} ${word.de}`;
}

/** "ein Hund", "eine Katze", "Augen". */
export function withIndef(word: DeWord): string {
  if (word.pl) return word.de;
  if (!word.g) return word.de;
  return `${ARTICLE[word.g].indef} ${word.de}`;
}

/** English with "the": "the cat". */
export function enDef(word: DeWord): string {
  return word.g ? `the ${word.en}` : word.en;
}

/** Spellings without umlauts or ß, as people type them on a keyboard that lacks them ("Tuer" for "Tür"). */
export function plainSpellings(text: string): string[] {
  const plain = text.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss');
  return plain === text ? [text] : [text, plain];
}
