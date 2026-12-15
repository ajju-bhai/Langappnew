/**
 * Tamil source tables shared by the kids, young learner and adult Tamil courses.
 * Everything here is plain data; the level files turn it into lessons with the shared builders.
 * Instructions are written in English (the learners' language); everything the learner reads, hears or says is Tamil
 * in Tamil script. Romanised spellings are given so learners can check themselves and type on any keyboard.
 */

/** One letter of the Tamil alphabet: a vowel (உயிர் எழுத்து) or a consonant (மெய் எழுத்து, shown with its "a"). */
export interface TaLetter {
  letter: string;
  /** How the letter is said, in English letters. */
  roman: string;
  /** Text passed to Tamil text to speech for the letter. */
  say: string;
  /** A Tamil word that starts with (or clearly shows) the letter. */
  word: string;
  /** The word in English letters. */
  wordRoman: string;
  meaning: string;
  imageId: string;
  /** Short tip for teens and adults. */
  hint: string;
  /** Even shorter tip for kids. */
  kidsHint: string;
}

const L = (letter: string, roman: string, word: string, wordRoman: string, meaning: string, imageId: string, hint: string, kidsHint: string): TaLetter => ({ letter, roman, say: letter, word, wordRoman, meaning, imageId, hint, kidsHint });

export const VOWELS: readonly TaLetter[] = [
  L('அ', 'a', 'அம்மா', 'amma', 'mother', 'mum', 'A short "a", like the u in "sun". It is also hidden inside every consonant: க is "ka".', 'A short a: a, a, அம்மா!'),
  L('ஆ', 'aa', 'ஆடு', 'aadu', 'goat', 'goat', 'A long "aa", like the a in "father". Hold it twice as long as அ.', 'Open wide and long: aa, ஆடு!'),
  L('இ', 'i', 'இதயம்', 'idhayam', 'heart', 'heart', 'A short "i", like the i in "sit".', 'A quick little i: இதயம்!'),
  L('ஈ', 'ii', 'ஈ', 'ii', 'fly (a small insect)', 'insect', 'A long "ee", like the ee in "see". The letter on its own is also a word: ஈ, a fly.', 'Smile and hold it: ee, a little ஈ!'),
  L('உ', 'u', 'உடை', 'udai', 'dress, clothes', 'dress', 'A short "u", like the u in "put". At the end of a word it is very light, almost swallowed.', 'Little round lips: u, உடை!'),
  L('ஊ', 'uu', 'ஊதா', 'oodhaa', 'purple', 'purple', 'A long "oo", like the oo in "food".', 'Long and round: oo, ஊதா!'),
  L('எ', 'e', 'எலி', 'eli', 'mouse, rat', 'mouse', 'A short "e", like the e in "pet". Tamil has a short எ and a long ஏ.', 'A quick e: எலி, squeak!'),
  L('ஏ', 'ee', 'ஏழு', 'ezhu', 'seven', 'num7', 'A long "ay", like the a in "café", with no glide at the end. Hold it longer than எ.', 'A long e: ஏழு, seven!'),
  L('ஐ', 'ai', 'ஐந்து', 'aindhu', 'five', 'num5', 'Said "ai", like the i in "ice".', 'Say ai like "eye": ஐந்து, five!'),
  L('ஒ', 'o', 'ஒன்பது', 'onbadhu', 'nine', 'num9', 'A short "o", like the o in "hot" said quickly.', 'A quick o: ஒன்பது, nine!'),
  L('ஓ', 'oo', 'ஓடு', 'oodu', 'run!', 'run', 'A long "o", like the o in "go", with no "w" at the end.', 'Round and long: oo, ஓடு! Run!'),
  L('ஔ', 'au', 'ஔவை', 'avvai', 'Avvai, a famous Tamil poet', 'grandma', 'Said "au", like the ow in "cow". It is rare; you meet it in a few words like ஔவை, the old poet.', 'ஔ says au: ஔவை paatti!'),
];

export const CONSONANTS: readonly TaLetter[] = [
  L('க', 'ka', 'கப்பல்', 'kappal', 'ship', 'ship', 'Like k in "skin". Between vowels it softens to a g or h sound: மகன் is "magan".', 'K for கப்பல், a big ship!'),
  L('ங', 'nga', 'சங்கு', 'sangu', 'conch shell', 'shell', 'The "ng" in "sing". It never starts a word; you hear it before க: சங்கு.', 'ங is a hum: ng, சங்கு!'),
  L('ச', 'cha', 'சிங்கம்', 'singam', 'lion', 'lion', 'At the start of a word most people say "s"; after ட் or a doubled ச்ச it is "ch": பச்சை is "pachchai".', 'ச for சிங்கம். Roar!'),
  L('ஞ', 'nya', 'ஞாயிறு', 'nyaayiru', 'sun, Sunday', 'sun', 'A "ny" sound, like the ny in "canyon". You hear it most before ச: மஞ்சள்.', 'ஞ says ny: ஞாயிறு, the sun!'),
  L('ட', 'ta', 'மிட்டாய்', 'mittaai', 'sweets', 'candy', 'A hard t: curl your tongue back and tap the roof of your mouth. Between vowels it sounds like a d: படம் is "padam".', 'Curl your tongue: ட, மிட்டாய்!'),
  L('ண', 'na', 'கண்', 'kan', 'eye', 'eye', 'An n with the tongue curled back, like ட. It is found inside and at the end of words.', 'Curl your tongue and hum: ண, கண்!'),
  L('த', 'tha', 'தக்காளி', 'thakkaali', 'tomato', 'tomato', 'A soft t: tongue on the back of your top teeth. Between vowels it sounds like the th in "this".', 'Tongue on your teeth: த, தக்காளி!'),
  L('ந', 'na', 'நாய்', 'naay', 'dog', 'dog', 'An n with the tongue on the teeth. It is mostly found at the start of a word.', 'ந for நாய். Woof!'),
  L('ப', 'pa', 'பந்து', 'pandhu', 'ball', 'ball', 'Like p in "spin". Between vowels it can soften to a b: பாபு.', 'Lips together: ப, பந்து!'),
  L('ம', 'ma', 'மரம்', 'maram', 'tree', 'tree', 'Like m in "man".', 'Hum: ம, மரம்!'),
  L('ய', 'ya', 'யானை', 'yaanai', 'elephant', 'elephant', 'Like y in "yes".', 'ய for யானை, a big elephant!'),
  L('ர', 'ra', 'ரயில்', 'rayil', 'train', 'train', 'A light tap of the tongue, like the tt in American "butter". Not the rolled ற.', 'Tap your tongue: ர, ரயில்! Choo choo!'),
  L('ல', 'la', 'பலூன்', 'baloon', 'balloon', 'balloon', 'Like l in "leaf", tongue behind the top teeth.', 'ல for பலூன், pop!'),
  L('வ', 'va', 'வாத்து', 'vaaththu', 'duck', 'duck', 'Between v and w: lips close but do not touch.', 'வ for வாத்து. Quack!'),
  L('ழ', 'zha', 'மழை', 'mazhai', 'rain', 'rain', 'A sound found almost only in Tamil and Malayalam: curl your tongue far back and say an r without touching the roof of your mouth. Written "zh".', 'Curl your tongue right back: ழ, மழை!'),
  L('ள', 'la', 'பள்ளி', 'palli', 'school', 'school', 'An l with the tongue curled back, like ட. Not the same as ல.', 'Curl your tongue: ள, பள்ளி!'),
  L('ற', 'ra', 'பறவை', 'paravai', 'bird', 'bird', 'A stronger, trilled r. Doubled (ற்ற) it sounds like "tr": வெற்றி is "vetri".', 'A strong r: ற, பறவை, fly!'),
  L('ன', 'na', 'மீன்', 'meen', 'fish', 'fish', 'An n with the tongue just behind the teeth. It never starts a word and often ends one: மீன்.', 'ன ends lots of words: மீன்!'),
];

export const LETTERS: readonly TaLetter[] = [...VOWELS, ...CONSONANTS];

/** A vowel sign shown on க, or the pulli (dot) that removes the vowel. `grapheme` is what the learner sees. */
export interface TaSound {
  grapheme: string;
  /** The sign on its own, for explanations. */
  sign: string;
  roman: string;
  say: string;
  word: string;
  wordRoman: string;
  meaning: string;
  imageId: string;
  /** More words with the sign (all checked: they really contain it). */
  examples: string[];
  hint: string;
  kidsHint: string;
}

export const SOUNDS: readonly TaSound[] = [
  { grapheme: 'கா', sign: 'ா', roman: 'kaa', say: 'கா', word: 'பால்', wordRoman: 'paal', meaning: 'milk', imageId: 'milk', examples: ['நாய்', 'யானை', 'வாத்து'], hint: 'ா (long aa) is a hook after the letter: க + ா = கா (kaa).', kidsHint: 'A hook after the letter says aa: பால்!' },
  { grapheme: 'கி', sign: 'ி', roman: 'ki', say: 'கி', word: 'கிளி', wordRoman: 'kili', meaning: 'parrot', imageId: 'parrot', examples: ['சிங்கம்', 'எலி', 'பள்ளி'], hint: 'ி (short i) is a loop joined to the top of the letter: கி is "ki".', kidsHint: 'A little loop on top says i: கிளி!' },
  { grapheme: 'கீ', sign: 'ீ', roman: 'kii', say: 'கீ', word: 'மீன்', wordRoman: 'meen', meaning: 'fish', imageId: 'fish', examples: ['தீ', 'வீடு', 'கீரை'], hint: 'ீ (long ii) is the loop with a curl: கீ is "kee". Hold it longer than கி.', kidsHint: 'A loop with a curl says ee: மீன்!' },
  { grapheme: 'கு', sign: 'ு', roman: 'ku', say: 'கு', word: 'குதிரை', wordRoman: 'kudhirai', meaning: 'horse', imageId: 'horse', examples: ['பசு', 'சங்கு', 'குரங்கு'], hint: 'ு (short u) changes the shape of the letter itself: on க it is a hook going down, கு. The shape is different for each letter, so learn them by sight.', kidsHint: 'A tail at the bottom says u: குதிரை!' },
  { grapheme: 'கூ', sign: 'ூ', roman: 'kuu', say: 'கூ', word: 'பூ', wordRoman: 'poo', meaning: 'flower', imageId: 'flower', examples: ['பூனை', 'கூடை', 'சூரியன்'], hint: 'ூ (long uu) also changes the letter, with a longer tail or loop: கூ is "koo".', kidsHint: 'A longer tail says oo: பூ!' },
  { grapheme: 'கெ', sign: 'ெ', roman: 'ke', say: 'கெ', word: 'செருப்பு', wordRoman: 'seruppu', meaning: 'sandal', imageId: 'shoe', examples: ['பெண்', 'நெருப்பு', 'மெது'], hint: 'ெ (short e) is a curl written BEFORE the letter but said after it: கெ is "ke".', kidsHint: 'One curl in front says e: செருப்பு!' },
  { grapheme: 'கே', sign: 'ே', roman: 'kee', say: 'கே', word: 'கேக்', wordRoman: 'kek', meaning: 'cake', imageId: 'cake', examples: ['தேன்', 'பேனா', 'மேசை'], hint: 'ே (long ee) is a curl with a loop, also written before the letter: கே is "kay".', kidsHint: 'A curl with a loop in front says ay: கேக்!' },
  { grapheme: 'கை', sign: 'ை', roman: 'kai', say: 'கை', word: 'கை', wordRoman: 'kai', meaning: 'hand', imageId: 'hand', examples: ['பை', 'யானை', 'மழை'], hint: 'ை (ai) is a double curl before the letter: கை is "kai", and it also means hand.', kidsHint: 'A double curl in front says ai: கை, my hand!' },
  { grapheme: 'கொ', sign: 'ொ', roman: 'ko', say: 'கொ', word: 'கொடி', wordRoman: 'kodi', meaning: 'flag', imageId: 'flag', examples: ['பொம்மை', 'தொப்பி', 'மொழி'], hint: 'ொ (short o) wraps the letter: a curl before and a hook after. கொ is "ko".', kidsHint: 'A curl in front and a hook after say o: கொடி!' },
  { grapheme: 'கோ', sign: 'ோ', roman: 'koo', say: 'கோ', word: 'கோழி', wordRoman: 'koozhi', meaning: 'hen', imageId: 'hen', examples: ['தோசை', 'ரோஜா', 'போ'], hint: 'ோ (long oo) is the looped curl before and the hook after: கோ is "koh".', kidsHint: 'A loop in front and a hook after say oo: கோழி!' },
  { grapheme: 'கௌ', sign: 'ௌ', roman: 'kau', say: 'கௌ', word: 'பௌர்ணமி', wordRoman: 'paurnami', meaning: 'full moon', imageId: 'moon', examples: ['மௌனம்', 'வௌவால்', 'கௌரவம்'], hint: 'ௌ (au) is a curl before the letter and ள after it: கௌ is "kau". It is rare.', kidsHint: 'A curl in front and ள after say au: பௌர்ணமி, the full moon!' },
  { grapheme: 'க்', sign: '்', roman: 'k', say: 'க்', word: 'பல்', wordRoman: 'pal', meaning: 'tooth', imageId: 'tooth', examples: ['கண்', 'மரம்', 'மீன்'], hint: '் (pulli, a dot on top) takes the vowel away: க் is just "k". Tamil uses it all the time, at the end of words and when two consonants meet: பல், கப்பல்.', kidsHint: 'A dot on top means no a: பல்!' },
];

/** A Tamil word with its romanised spelling, meaning, and a picture where one fits. `n` marks a thing you can own. */
export interface TaWord {
  ta: string;
  roman: string;
  en: string;
  imageId?: string;
  /** A noun that fits "இது என் ___" (this is my ___). */
  n?: boolean;
}

export interface WordSet {
  key: string;
  title: string;
  kidsTitle: string;
  description: string;
  imageId: string;
  words: TaWord[];
}

const w = (ta: string, roman: string, en: string, imageId?: string, n?: boolean): TaWord => ({ ta, roman, en, ...(imageId ? { imageId } : {}), ...(n ? { n } : {}) });

export const GREETINGS: WordSet = {
  key: 'greetings',
  title: 'Hello and goodbye',
  kidsTitle: 'வணக்கம்!',
  description: 'Greet people, say thank you, yes and no, and say goodbye.',
  imageId: 'heart',
  words: [
    w('வணக்கம்', 'vanakkam', 'hello'),
    w('நன்றி', 'nandri', 'thank you'),
    w('ஆமாம்', 'aamaam', 'yes'),
    w('இல்லை', 'illai', 'no'),
    w('சரி', 'sari', 'okay'),
    w('மன்னிக்கவும்', 'mannikkavum', 'sorry, excuse me'),
    w('தயவுசெய்து', 'dhayavuseydhu', 'please'),
    w('போய் வருகிறேன்', 'poi varugiren', 'goodbye (I will go and come back)'),
    w('மீண்டும் சந்திப்போம்', 'meendum sandhippom', 'see you again'),
    w('காலை வணக்கம்', 'kaalai vanakkam', 'good morning'),
    w('இனிய இரவு', 'iniya iravu', 'good night'),
    w('நல்வரவு', 'nalvaravu', 'welcome'),
  ],
};

export const NUMBERS: WordSet = {
  key: 'numbers',
  title: 'Numbers 1 to 10',
  kidsTitle: 'ஒன்று, இரண்டு, மூன்று!',
  description: 'Count from one to ten.',
  imageId: 'num3',
  words: [
    w('ஒன்று', 'ondru', 'one', 'num1'),
    w('இரண்டு', 'irandu', 'two', 'num2'),
    w('மூன்று', 'moondru', 'three', 'num3'),
    w('நான்கு', 'naangu', 'four', 'num4'),
    w('ஐந்து', 'aindhu', 'five', 'num5'),
    w('ஆறு', 'aaru', 'six', 'num6'),
    w('ஏழு', 'ezhu', 'seven', 'num7'),
    w('எட்டு', 'ettu', 'eight', 'num8'),
    w('ஒன்பது', 'onbadhu', 'nine', 'num9'),
    w('பத்து', 'paththu', 'ten', 'num10'),
  ],
};

export const NUMBERS_TEEN: WordSet = {
  key: 'numbers2',
  title: 'Numbers 11 to 20',
  kidsTitle: 'Numbers 11 to 20',
  description: 'Count on to twenty: பதினொன்று, பன்னிரண்டு, பதின்மூன்று...',
  imageId: 'num10',
  words: [
    w('பதினொன்று', 'padhinondru', 'eleven'),
    w('பன்னிரண்டு', 'pannirandu', 'twelve'),
    w('பதின்மூன்று', 'padhinmoondru', 'thirteen'),
    w('பதினான்கு', 'padhinaangu', 'fourteen'),
    w('பதினைந்து', 'padhinaindhu', 'fifteen'),
    w('பதினாறு', 'padhinaaru', 'sixteen'),
    w('பதினேழு', 'padhinezhu', 'seventeen'),
    w('பதினெட்டு', 'padhinettu', 'eighteen'),
    w('பத்தொன்பது', 'paththonbadhu', 'nineteen'),
    w('இருபது', 'irubadhu', 'twenty'),
  ],
};

export const COLOURS: WordSet = {
  key: 'colours',
  title: 'Colours',
  kidsTitle: 'நிறங்கள்',
  description: 'Name the colours of the rainbow and more.',
  imageId: 'rainbow',
  words: [
    w('சிவப்பு', 'sivappu', 'red', 'red'),
    w('நீலம்', 'neelam', 'blue', 'blue'),
    w('பச்சை', 'pachchai', 'green', 'green'),
    w('மஞ்சள்', 'manjal', 'yellow', 'yellow'),
    w('கருப்பு', 'karuppu', 'black', 'black'),
    w('வெள்ளை', 'vellai', 'white', 'white'),
    w('ஊதா', 'oodhaa', 'purple', 'purple'),
    w('ஆரஞ்சு', 'aaranju', 'orange'),
    w('இளஞ்சிவப்பு', 'ilanjivappu', 'pink'),
    w('பழுப்பு', 'pazhuppu', 'brown'),
    w('சாம்பல்', 'saambal', 'grey'),
  ],
};

export const ANIMALS: WordSet = {
  key: 'animals',
  title: 'Animals',
  kidsTitle: 'விலங்குகள்',
  description: 'Pets, farm animals and the zoo.',
  imageId: 'elephant',
  words: [
    w('பூனை', 'poonai', 'cat', 'cat', true),
    w('நாய்', 'naay', 'dog', 'dog', true),
    w('பறவை', 'paravai', 'bird', 'bird', true),
    w('மீன்', 'meen', 'fish', 'fish', true),
    w('குதிரை', 'kudhirai', 'horse', 'horse', true),
    w('பசு', 'pasu', 'cow', 'cow', true),
    w('முயல்', 'muyal', 'rabbit', 'rabbit', true),
    w('யானை', 'yaanai', 'elephant', 'elephant'),
    w('சிங்கம்', 'singam', 'lion', 'lion'),
    w('குரங்கு', 'kurangu', 'monkey', 'monkey'),
    w('மயில்', 'mayil', 'peacock', 'peacock'),
    w('கிளி', 'kili', 'parrot', 'parrot', true),
  ],
};

export const FOOD: WordSet = {
  key: 'food',
  title: 'Food and drink',
  kidsTitle: 'உணவு',
  description: 'Fruit, everyday food and things to drink.',
  imageId: 'mango',
  words: [
    w('ஆப்பிள்', 'aappil', 'apple', 'apple'),
    w('வாழைப்பழம்', 'vaazhaippazham', 'banana', 'banana'),
    w('மாம்பழம்', 'maambazham', 'mango', 'mango'),
    w('திராட்சை', 'thiraatchai', 'grapes', 'grapes'),
    w('ரொட்டி', 'rotti', 'bread', 'bread'),
    w('சாதம்', 'saadham', 'cooked rice', 'rice'),
    w('பால்', 'paal', 'milk', 'milk'),
    w('தண்ணீர்', 'thanneer', 'water', 'water'),
    w('முட்டை', 'muttai', 'egg', 'egg'),
    w('தேநீர்', 'theneer', 'tea', 'tea'),
    w('மிட்டாய்', 'mittaai', 'sweets', 'candy'),
    w('கேரட்', 'kerat', 'carrot', 'carrot'),
  ],
};

export const FAMILY: WordSet = {
  key: 'family',
  title: 'Family and people',
  kidsTitle: 'என் குடும்பம்',
  description: 'Talk about the people in your family.',
  imageId: 'mum',
  words: [
    w('அம்மா', 'amma', 'mother', 'mum', true),
    w('அப்பா', 'appa', 'father', 'dad', true),
    w('குழந்தை', 'kuzhandhai', 'baby, child', 'baby', true),
    w('பையன்', 'paiyan', 'boy', 'boy'),
    w('சிறுமி', 'sirumi', 'girl', 'girl'),
    w('பாட்டி', 'paatti', 'grandmother', 'grandma', true),
    w('தாத்தா', 'thaaththaa', 'grandfather', 'grandpa', true),
    w('ஆண்', 'aan', 'man', 'man'),
    w('பெண்', 'pen', 'woman', 'woman'),
    w('அண்ணன்', 'annan', 'older brother', undefined, true),
    w('அக்கா', 'akkaa', 'older sister', undefined, true),
    w('தம்பி', 'thambi', 'younger brother', undefined, true),
  ],
};

export const BODY: WordSet = {
  key: 'body',
  title: 'My body',
  kidsTitle: 'என் உடல்',
  description: 'Name the parts of your face and body.',
  imageId: 'hand',
  words: [
    w('மூக்கு', 'mookku', 'nose', 'nose'),
    w('வாய்', 'vaai', 'mouth', 'mouth'),
    w('காது', 'kaadhu', 'ear', 'ear'),
    w('கை', 'kai', 'hand', 'hand'),
    w('கால்', 'kaal', 'leg, foot', 'foot'),
    w('பல்', 'pal', 'tooth', 'tooth'),
    w('கண்', 'kan', 'eye', 'eye'),
  ],
};

export const THINGS: WordSet = {
  key: 'things',
  title: 'Things around me',
  kidsTitle: 'என் பொருட்கள்',
  description: 'School things and things at home.',
  imageId: 'book',
  words: [
    w('புத்தகம்', 'puththagam', 'book', 'book', true),
    w('பேனா', 'penaa', 'pen', 'pen', true),
    w('பென்சில்', 'pensil', 'pencil', 'pencil', true),
    w('பை', 'pai', 'bag', 'bag', true),
    w('நாற்காலி', 'naarkaali', 'chair', 'chair', true),
    w('மேசை', 'mesai', 'table', 'table', true),
    w('படுக்கை', 'padukkai', 'bed', 'bed', true),
    w('கதவு', 'kadhavu', 'door', 'door'),
    w('சாவி', 'saavi', 'key', 'key', true),
    w('தொலைபேசி', 'tholaipesi', 'phone', 'phone', true),
    w('தொப்பி', 'thoppi', 'hat, cap', 'hat', true),
    w('செருப்பு', 'seruppu', 'sandals, shoes', 'shoe', true),
  ],
};

export const TRAVEL: WordSet = {
  key: 'travel',
  title: 'Getting around',
  kidsTitle: 'பயணம்',
  description: 'Transport and places in town.',
  imageId: 'map_pin',
  words: [
    w('கார்', 'kaar', 'car', 'car', true),
    w('சைக்கிள்', 'saikkil', 'bicycle', 'bike', true),
    w('பேருந்து', 'perundhu', 'bus', 'bus'),
    w('ரயில்', 'rayil', 'train', 'train'),
    w('விமானம்', 'vimaanam', 'plane', 'plane'),
    w('படகு', 'padagu', 'boat', 'boat'),
    w('விடுதி', 'vidudhi', 'hotel, lodge', 'hotel'),
    w('பள்ளி', 'palli', 'school', 'school'),
    w('மருத்துவமனை', 'maruththuvamanai', 'hospital', 'hospital'),
    w('விமான நிலையம்', 'vimaana nilaiyam', 'airport', 'airport'),
    w('கடை', 'kadai', 'shop', 'shop', true),
    w('பயணச்சீட்டு', 'payanachchittu', 'ticket', 'ticket', true),
  ],
};

export const NATURE: WordSet = {
  key: 'nature',
  title: 'Weather and nature',
  kidsTitle: 'வெளியே',
  description: 'Sun, rain, trees and flowers.',
  imageId: 'sun',
  words: [
    w('சூரியன்', 'sooriyan', 'sun', 'sun'),
    w('மேகம்', 'megam', 'cloud', 'cloud'),
    w('மழை', 'mazhai', 'rain', 'rain'),
    w('பனி', 'pani', 'snow, dew', 'snow'),
    w('மரம்', 'maram', 'tree', 'tree'),
    w('பூ', 'poo', 'flower', 'flower'),
    w('நட்சத்திரம்', 'natchaththiram', 'star', 'star'),
    w('நிலா', 'nilaa', 'moon', 'moon'),
    w('மலை', 'malai', 'mountain, hill', 'mountain'),
    w('நெருப்பு', 'neruppu', 'fire', 'fire'),
  ],
};

export const DAYS: WordSet = {
  key: 'days',
  title: 'Days of the week',
  kidsTitle: 'நாட்கள்',
  description: 'Sunday to Saturday, and today and tomorrow.',
  imageId: 'calendar',
  words: [
    w('ஞாயிறு', 'nyaayiru', 'Sunday'),
    w('திங்கள்', 'thingal', 'Monday'),
    w('செவ்வாய்', 'sevvaai', 'Tuesday'),
    w('புதன்', 'budhan', 'Wednesday'),
    w('வியாழன்', 'viyaazhan', 'Thursday'),
    w('வெள்ளி', 'velli', 'Friday'),
    w('சனி', 'sani', 'Saturday'),
    w('இன்று', 'indru', 'today'),
    w('நாளை', 'naalai', 'tomorrow'),
    w('நேற்று', 'netru', 'yesterday'),
  ],
};

/** "my" in Tamil is என், the same for every noun. */
export const MY = 'என்';
