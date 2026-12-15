/**
 * Hindi source tables shared by the kids, young learner and adult Hindi courses.
 * Everything here is plain data; the level files turn it into lessons with the shared builders.
 * Instructions are written in English (the learners' language); everything the learner reads, hears or says is Hindi
 * in Devanagari. Romanised spellings are given so learners can check themselves and type on any keyboard.
 */

/** One letter of the Devanagari varnamala (a vowel, a consonant or one of the three joined letters). */
export interface HiLetter {
  letter: string;
  /** How the letter is said, in English letters. */
  roman: string;
  /** Text passed to Hindi text to speech for the letter. */
  say: string;
  /** A Hindi word that starts with (or clearly shows) the letter. */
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

const L = (letter: string, roman: string, word: string, wordRoman: string, meaning: string, imageId: string, hint: string, kidsHint: string): HiLetter => ({ letter, roman, say: letter, word, wordRoman, meaning, imageId, hint, kidsHint });

export const VOWELS: readonly HiLetter[] = [
  L('अ', 'a', 'अनानास', 'anaanaas', 'pineapple', 'pineapple', 'A short "uh", like the u in "sun". It is also hidden inside every consonant: क is "ka".', 'A short a: a, a, अनानास!'),
  L('आ', 'aa', 'आम', 'aam', 'mango', 'mango', 'A long "aa", like the a in "father". Hold it twice as long as अ.', 'Open wide and long: aa, आम!'),
  L('इ', 'i', 'इंजन', 'injan', 'engine', 'train', 'A short "i", like the i in "sit".', 'A quick little i: इंजन, choo choo!'),
  L('ई', 'ee', 'ईंट', 'eent', 'brick', 'brick', 'A long "ee", like the ee in "see". Short इ and long ई change the meaning of words.', 'Smile and hold it: ee, ईंट!'),
  L('उ', 'u', 'उल्लू', 'ullu', 'owl', 'owl', 'A short "u", like the u in "put".', 'Little round lips: u, उल्लू!'),
  L('ऊ', 'oo', 'ऊन', 'oon', 'wool', 'yarn', 'A long "oo", like the oo in "food".', 'Long and round: oo, ऊन!'),
  L('ऋ', 'ri', 'ऋषि', 'rishi', 'sage (wise man)', 'man', 'Said "ri" in Hindi. It comes from Sanskrit and is found in a few words like ऋषि.', 'ऋ says ri: ऋषि!'),
  L('ए', 'e', 'एक', 'ek', 'one', 'num1', 'A pure "ay" with no glide, like the e in "café".', 'ए says e: एक, one!'),
  L('ऐ', 'ai', 'ऐनक', 'ainak', 'glasses', 'glasses', 'An open "ae", like the a in "bat", a little longer.', 'Open your mouth more: ai, ऐनक!'),
  L('ओ', 'o', 'ओठ', 'oth', 'lips', 'lip', 'A pure "o", like the o in "go" but with no "w" at the end.', 'Round lips: o, ओठ!'),
  L('औ', 'au', 'औरत', 'aurat', 'woman', 'woman', 'An open "aw", like the o in "hot" said long.', 'Wide and round: au, औरत!'),
  L('अं', 'an', 'अंगूर', 'angoor', 'grapes', 'grapes', 'The dot (anusvara) adds a nasal n or m sound: अंगूर is "angoor".', 'The dot says n: अंगूर!'),
];

export const CONSONANTS: readonly HiLetter[] = [
  L('क', 'ka', 'कछुआ', 'kachhua', 'turtle', 'turtle', 'Like k in "skin", with no puff of air.', 'K for कछुआ, a slow turtle!'),
  L('ख', 'kha', 'खरगोश', 'khargosh', 'rabbit', 'rabbit', 'k with a puff of air: kh. Hold a hand in front of your mouth and feel it.', 'Puff of air: kha, खरगोश!'),
  L('ग', 'ga', 'गाय', 'gaay', 'cow', 'cow', 'Like g in "go".', 'ग for गाय. Moo!'),
  L('घ', 'gha', 'घर', 'ghar', 'house', 'house', 'g with a breathy puff: gh.', 'A breathy g: घर, my house!'),
  L('ङ', 'nga', 'शङ्ख', 'shankh', 'conch shell', 'shell', 'The "ng" in "sing". It never starts a word; you hear it before क, ख, ग and घ.', 'ङ is a hum: ng, शङ्ख!'),
  L('च', 'cha', 'चम्मच', 'chammach', 'spoon', 'spoon', 'Like ch in "chin", but with no puff of air.', 'च for चम्मच, a spoon!'),
  L('छ', 'chha', 'छतरी', 'chhatri', 'umbrella', 'umbrella', 'ch with a puff of air: chh.', 'Puff: chha, छतरी!'),
  L('ज', 'ja', 'जहाज़', 'jahaaz', 'ship', 'ship', 'Like j in "jam".', 'ज for जहाज़, a big ship!'),
  L('झ', 'jha', 'झंडा', 'jhanda', 'flag', 'flag', 'j with a breathy puff: jh.', 'A breathy j: झंडा, wave the flag!'),
  L('ञ', 'nya', 'पञ्जा', 'panja', 'palm, paw', 'hand', 'A "ny" sound, like the ny in "canyon". You hear it before च and ज.', 'ञ says ny: पञ्जा!'),
  L('ट', 'ta', 'टमाटर', 'tamaatar', 'tomato', 'tomato', 'A hard t: curl your tongue back and tap the roof of your mouth.', 'Curl your tongue: ट, टमाटर!'),
  L('ठ', 'tha', 'ठंड', 'thand', 'cold', 'snow', 'The curled ट with a puff of air.', 'Curl and puff: ठंड, brr!'),
  L('ड', 'da', 'डॉक्टर', 'doctor', 'doctor', 'doctor', 'A hard d: curl your tongue back, like ट.', 'Curl your tongue: ड, डॉक्टर!'),
  L('ढ', 'dha', 'ढोल', 'dhol', 'drum', 'drum', 'The curled ड with a breathy puff.', 'Boom boom: ढ, ढोल!'),
  L('ण', 'na', 'मणि', 'mani', 'jewel', 'gem', 'An n with the tongue curled back. It is found inside words, not at the start.', 'Curl your tongue and hum: ण, मणि!'),
  L('त', 'ta', 'तरबूज़', 'tarbooz', 'watermelon', 'watermelon', 'A soft t: tongue on the back of your top teeth. Not the same as ट.', 'Tongue on your teeth: त, तरबूज़!'),
  L('थ', 'tha', 'थैला', 'thaila', 'bag', 'bag', 'The soft त with a puff of air. Not the th of "this".', 'Teeth and puff: थ, थैला!'),
  L('द', 'da', 'दरवाज़ा', 'darvaaza', 'door', 'door', 'A soft d: tongue on the back of your top teeth. Not the same as ड.', 'Tongue on your teeth: द, दरवाज़ा!'),
  L('ध', 'dha', 'धूप', 'dhoop', 'sunshine', 'sun', 'The soft द with a breathy puff.', 'A breathy d: धूप, sunshine!'),
  L('न', 'na', 'नाव', 'naav', 'boat', 'boat', 'Like n in "net".', 'न for नाव, a little boat!'),
  L('प', 'pa', 'पंखा', 'pankha', 'fan', 'fan', 'Like p in "spin", with no puff of air.', 'Lips together: प, पंखा!'),
  L('फ', 'pha', 'फूल', 'phool', 'flower', 'flower', 'p with a puff of air. Many people say it like f: phool or fool.', 'Pop and puff: फ, फूल!'),
  L('ब', 'ba', 'बकरी', 'bakri', 'goat', 'goat', 'Like b in "bat".', 'ब for बकरी. Meh!'),
  L('भ', 'bha', 'भालू', 'bhaalu', 'bear', 'bear', 'b with a breathy puff: bh.', 'A breathy b: भालू, a big bear!'),
  L('म', 'ma', 'मछली', 'machhli', 'fish', 'fish', 'Like m in "man".', 'Hum: म, मछली!'),
  L('य', 'ya', 'यात्रा', 'yaatra', 'journey', 'suitcase', 'Like y in "yes".', 'य for यात्रा. Pack your bag!'),
  L('र', 'ra', 'रोटी', 'roti', 'flatbread', 'bread', 'A light tap of the tongue, like the tt in American "butter".', 'Tap your tongue: र, रोटी!'),
  L('ल', 'la', 'लाल', 'laal', 'red', 'red', 'Like l in "leaf".', 'ल for लाल, red!'),
  L('व', 'va', 'वन', 'van', 'forest', 'tree', 'Between v and w: lips close but do not touch.', 'व for वन, lots of trees!'),
  L('श', 'sha', 'शेर', 'sher', 'lion', 'lion', 'Like sh in "shop".', 'Shh: श, शेर! Roar!'),
  L('ष', 'sha', 'धनुष', 'dhanush', 'bow', 'bow', 'Also "sh", said with the tongue curled back. Most people say it like श.', 'ष also says sh: धनुष!'),
  L('स', 'sa', 'सेब', 'seb', 'apple', 'apple', 'Like s in "sun".', 'Hiss: स, सेब!'),
  L('ह', 'ha', 'हाथी', 'haathi', 'elephant', 'elephant', 'Like h in "hat". Unlike French, Hindi always says its h.', 'Huff: ह, हाथी!'),
  L('क्ष', 'ksha', 'कक्षा', 'kaksha', 'classroom', 'school', 'Two letters joined: क + ष = क्ष, said "ksh".', 'क and ष hold hands: क्ष, कक्षा!'),
  L('त्र', 'tra', 'त्रिशूल', 'trishool', 'trident', 'trident', 'Two letters joined: त + र = त्र, said "tr".', 'त and र hold hands: त्र!'),
  L('ज्ञ', 'gya', 'ज्ञान', 'gyaan', 'knowledge', 'book', 'Two letters joined: ज + ञ = ज्ञ. In Hindi it is said "gy": ज्ञान is "gyaan".', 'ज्ञ says gy: ज्ञान!'),
];

export const LETTERS: readonly HiLetter[] = [...VOWELS, ...CONSONANTS];

/** A vowel sign (matra) shown on क, or a special mark. `grapheme` is what the learner sees on the card. */
export interface HiSound {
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

export const SOUNDS: readonly HiSound[] = [
  { grapheme: 'का', sign: 'ा', roman: 'kaa', say: 'का', word: 'नाक', wordRoman: 'naak', meaning: 'nose', imageId: 'nose', examples: ['आम', 'नाव', 'काला'], hint: 'ा (aa matra) is a standing line after the letter: क + ा = का (kaa).', kidsHint: 'A stick after the letter says aa: नाक!' },
  { grapheme: 'कि', sign: 'ि', roman: 'ki', say: 'कि', word: 'दिल', wordRoman: 'dil', meaning: 'heart', imageId: 'heart', examples: ['किताब', 'दिन', 'मिठाई'], hint: 'ि (short i) is written BEFORE the letter but said after it: कि is "ki".', kidsHint: 'A hook in front says i: दिल!' },
  { grapheme: 'की', sign: 'ी', roman: 'kee', say: 'की', word: 'पानी', wordRoman: 'paani', meaning: 'water', imageId: 'water', examples: ['चीनी', 'तीन', 'लड़की'], hint: 'ी (long ee) comes after the letter: की is "kee". Hold it longer than कि.', kidsHint: 'A hook after says ee: पानी!' },
  { grapheme: 'कु', sign: 'ु', roman: 'ku', say: 'कु', word: 'कुत्ता', wordRoman: 'kutta', meaning: 'dog', imageId: 'dog', examples: ['गुलाब', 'सुबह', 'मुझे'], hint: 'ु (short u) hangs under the letter: कु is "ku".', kidsHint: 'A little tail below says u: कुत्ता!' },
  { grapheme: 'कू', sign: 'ू', roman: 'koo', say: 'कू', word: 'जूता', wordRoman: 'joota', meaning: 'shoe', imageId: 'shoe', examples: ['फूल', 'दूध', 'भालू'], hint: 'ू (long oo) also hangs under the letter, facing the other way: कू is "koo".', kidsHint: 'The other tail says oo: जूता!' },
  { grapheme: 'के', sign: 'े', roman: 'ke', say: 'के', word: 'केला', wordRoman: 'kela', meaning: 'banana', imageId: 'banana', examples: ['सेब', 'शेर', 'मेज़'], hint: 'े (e matra) is one stroke on top: के is "ke".', kidsHint: 'One flag on top says e: केला!' },
  { grapheme: 'कै', sign: 'ै', roman: 'kai', say: 'कै', word: 'पैर', wordRoman: 'pair', meaning: 'foot', imageId: 'foot', examples: ['थैला', 'बैंगनी', 'है'], hint: 'ै (ai matra) is two strokes on top: कै is "kai", an open "ae".', kidsHint: 'Two flags on top say ai: पैर!' },
  { grapheme: 'को', sign: 'ो', roman: 'ko', say: 'को', word: 'मोर', wordRoman: 'mor', meaning: 'peacock', imageId: 'peacock', examples: ['रोटी', 'दो', 'ढोल'], hint: 'ो (o matra) is a standing line with one stroke on top: को is "ko".', kidsHint: 'A stick with a flag says o: मोर!' },
  { grapheme: 'कौ', sign: 'ौ', roman: 'kau', say: 'कौ', word: 'दौड़', wordRoman: 'daud', meaning: 'race, run', imageId: 'run', examples: ['औरत', 'नौ', 'चौदह'], hint: 'ौ (au matra) is a standing line with two strokes on top: कौ is "kau".', kidsHint: 'A stick with two flags says au: दौड़!' },
  { grapheme: 'कं', sign: 'ं', roman: 'kan', say: 'कं', word: 'बंदर', wordRoman: 'bandar', meaning: 'monkey', imageId: 'monkey', examples: ['पंखा', 'झंडा', 'अंगूर'], hint: 'ं (anusvara) is a dot on top. It adds an n or m sound: बंदर is "bandar".', kidsHint: 'A dot on top says n: बंदर!' },
  { grapheme: 'कँ', sign: 'ँ', roman: 'kan (through the nose)', say: 'कँ', word: 'चाँद', wordRoman: 'chaand', meaning: 'moon', imageId: 'moon', examples: ['माँ', 'हाँ', 'आँख'], hint: 'ँ (chandrabindu, moon and dot) makes the vowel go through your nose without a full n: चाँद, माँ, हाँ.', kidsHint: 'The moon and dot: say it through your nose, चाँद!' },
  { grapheme: 'ड़', sign: 'ड़', roman: 'ra (flapped)', say: 'ड़', word: 'पेड़', wordRoman: 'ped', meaning: 'tree', imageId: 'tree', examples: ['लड़का', 'घोड़ा', 'बड़ा'], hint: 'ड with a dot (ड़) is a quick flap: curl the tongue back and flick it forward. पेड़, लड़का.', kidsHint: 'ड with a dot is a flick of the tongue: पेड़!' },
];

/** A Hindi word with its romanised spelling, meaning, gender (for nouns) and a picture where one fits. */
export interface HiWord {
  hi: string;
  roman: string;
  en: string;
  /** Gender of a noun: masculine (मेरा, अच्छा) or feminine (मेरी, अच्छी). */
  g?: 'm' | 'f';
  imageId?: string;
}

export interface WordSet {
  key: string;
  title: string;
  kidsTitle: string;
  description: string;
  imageId: string;
  words: HiWord[];
}

const w = (hi: string, roman: string, en: string, imageId?: string, g?: 'm' | 'f'): HiWord => ({ hi, roman, en, ...(g ? { g } : {}), ...(imageId ? { imageId } : {}) });

export const GREETINGS: WordSet = {
  key: 'greetings',
  title: 'Hello and goodbye',
  kidsTitle: 'नमस्ते!',
  description: 'Greet people, say thank you, yes and no, and say goodbye.',
  imageId: 'heart',
  words: [
    w('नमस्ते', 'namaste', 'hello / goodbye'),
    w('धन्यवाद', 'dhanyavaad', 'thank you'),
    w('शुक्रिया', 'shukriya', 'thanks'),
    w('हाँ', 'haan', 'yes'),
    w('नहीं', 'nahin', 'no'),
    w('जी', 'ji', 'yes (polite)'),
    w('माफ़ कीजिए', 'maaf kijiye', 'sorry / excuse me'),
    w('कृपया', 'kripya', 'please'),
    w('ठीक है', 'theek hai', 'okay'),
    w('फिर मिलेंगे', 'phir milenge', 'see you again'),
    w('शुभ रात्रि', 'shubh raatri', 'good night'),
    w('स्वागत है', 'svaagat hai', 'welcome'),
  ],
};

export const NUMBERS: WordSet = {
  key: 'numbers',
  title: 'Numbers 1 to 10',
  kidsTitle: 'एक, दो, तीन!',
  description: 'Count from one to ten.',
  imageId: 'num3',
  words: [
    w('एक', 'ek', 'one', 'num1'),
    w('दो', 'do', 'two', 'num2'),
    w('तीन', 'teen', 'three', 'num3'),
    w('चार', 'chaar', 'four', 'num4'),
    w('पाँच', 'paanch', 'five', 'num5'),
    w('छह', 'chhah', 'six', 'num6'),
    w('सात', 'saat', 'seven', 'num7'),
    w('आठ', 'aath', 'eight', 'num8'),
    w('नौ', 'nau', 'nine', 'num9'),
    w('दस', 'das', 'ten', 'num10'),
  ],
};

export const NUMBERS_TEEN: WordSet = {
  key: 'numbers2',
  title: 'Numbers 11 to 20',
  kidsTitle: 'Numbers 11 to 20',
  description: 'Count on to twenty: ग्यारह, बारह, तेरह...',
  imageId: 'num10',
  words: [
    w('ग्यारह', 'gyaarah', 'eleven'),
    w('बारह', 'baarah', 'twelve'),
    w('तेरह', 'terah', 'thirteen'),
    w('चौदह', 'chaudah', 'fourteen'),
    w('पंद्रह', 'pandrah', 'fifteen'),
    w('सोलह', 'solah', 'sixteen'),
    w('सत्रह', 'satrah', 'seventeen'),
    w('अठारह', 'athaarah', 'eighteen'),
    w('उन्नीस', 'unnees', 'nineteen'),
    w('बीस', 'bees', 'twenty'),
  ],
};

export const COLOURS: WordSet = {
  key: 'colours',
  title: 'Colours',
  kidsTitle: 'रंग',
  description: 'Name the colours of the rainbow and more.',
  imageId: 'rainbow',
  words: [
    w('लाल', 'laal', 'red', 'red'),
    w('नीला', 'neela', 'blue', 'blue'),
    w('हरा', 'hara', 'green', 'green'),
    w('पीला', 'peela', 'yellow', 'yellow'),
    w('काला', 'kaala', 'black', 'black'),
    w('सफ़ेद', 'safed', 'white', 'white'),
    w('गुलाबी', 'gulaabi', 'pink'),
    w('नारंगी', 'naarangi', 'orange'),
    w('बैंगनी', 'baingani', 'purple'),
    w('भूरा', 'bhoora', 'brown'),
    w('सलेटी', 'saleti', 'grey'),
  ],
};

export const ANIMALS: WordSet = {
  key: 'animals',
  title: 'Animals',
  kidsTitle: 'जानवर',
  description: 'Pets, farm animals and the zoo.',
  imageId: 'elephant',
  words: [
    w('बिल्ली', 'billi', 'cat', 'cat', 'f'),
    w('कुत्ता', 'kutta', 'dog', 'dog', 'm'),
    w('चिड़िया', 'chidiya', 'bird', 'bird', 'f'),
    w('मछली', 'machhli', 'fish', 'fish', 'f'),
    w('घोड़ा', 'ghoda', 'horse', 'horse', 'm'),
    w('गाय', 'gaay', 'cow', 'cow', 'f'),
    w('खरगोश', 'khargosh', 'rabbit', 'rabbit', 'm'),
    w('हाथी', 'haathi', 'elephant', 'elephant', 'm'),
    w('शेर', 'sher', 'lion', 'lion', 'm'),
    w('बंदर', 'bandar', 'monkey', 'monkey', 'm'),
    w('मोर', 'mor', 'peacock', 'peacock', 'm'),
    w('तोता', 'tota', 'parrot', 'parrot', 'm'),
  ],
};

export const FOOD: WordSet = {
  key: 'food',
  title: 'Food and drink',
  kidsTitle: 'खाना',
  description: 'Fruit, everyday food and things to drink.',
  imageId: 'mango',
  words: [
    w('सेब', 'seb', 'apple', 'apple', 'm'),
    w('केला', 'kela', 'banana', 'banana', 'm'),
    w('आम', 'aam', 'mango', 'mango', 'm'),
    w('अंगूर', 'angoor', 'grapes', 'grapes', 'm'),
    w('रोटी', 'roti', 'flatbread', 'bread', 'f'),
    w('चावल', 'chaaval', 'rice', 'rice', 'm'),
    w('दूध', 'doodh', 'milk', 'milk', 'm'),
    w('पानी', 'paani', 'water', 'water', 'm'),
    w('अंडा', 'anda', 'egg', 'egg', 'm'),
    w('चाय', 'chaay', 'tea', 'tea', 'f'),
    w('मिठाई', 'mithaai', 'sweets', 'candy', 'f'),
    w('गाजर', 'gaajar', 'carrot', 'carrot', 'f'),
  ],
};

export const FAMILY: WordSet = {
  key: 'family',
  title: 'Family and people',
  kidsTitle: 'मेरा परिवार',
  description: 'Talk about the people in your family.',
  imageId: 'mum',
  words: [
    w('माँ', 'maan', 'mother', 'mum', 'f'),
    w('पापा', 'paapa', 'dad', 'dad', 'm'),
    w('बच्चा', 'bachcha', 'baby, child', 'baby', 'm'),
    w('लड़का', 'ladka', 'boy', 'boy', 'm'),
    w('लड़की', 'ladki', 'girl', 'girl', 'f'),
    w('दादी', 'daadi', 'grandmother (dad\'s mother)', 'grandma', 'f'),
    w('दादा', 'daada', 'grandfather (dad\'s father)', 'grandpa', 'm'),
    w('आदमी', 'aadmi', 'man', 'man', 'm'),
    w('औरत', 'aurat', 'woman', 'woman', 'f'),
    w('भाई', 'bhaai', 'brother', undefined, 'm'),
    w('बहन', 'bahan', 'sister', undefined, 'f'),
  ],
};

export const BODY: WordSet = {
  key: 'body',
  title: 'The body',
  kidsTitle: 'मेरा शरीर',
  description: 'Eyes, nose, hands and feet.',
  imageId: 'hand',
  words: [
    w('नाक', 'naak', 'nose', 'nose', 'f'),
    w('मुँह', 'munh', 'mouth', 'mouth', 'm'),
    w('कान', 'kaan', 'ear', 'ear', 'm'),
    w('हाथ', 'haath', 'hand', 'hand', 'm'),
    w('पैर', 'pair', 'foot', 'foot', 'm'),
    w('दाँत', 'daant', 'tooth', 'tooth', 'm'),
    w('आँख', 'aankh', 'eye', 'eye', 'f'),
  ],
};

export const THINGS: WordSet = {
  key: 'things',
  title: 'Things around me',
  kidsTitle: 'मेरी चीज़ें',
  description: 'School things and things at home.',
  imageId: 'book',
  words: [
    w('किताब', 'kitaab', 'book', 'book', 'f'),
    w('कलम', 'kalam', 'pen', 'pen', 'f'),
    w('पेंसिल', 'pensil', 'pencil', 'pencil', 'f'),
    w('बस्ता', 'basta', 'school bag', 'bag', 'm'),
    w('कुर्सी', 'kursi', 'chair', 'chair', 'f'),
    w('मेज़', 'mez', 'table', 'table', 'f'),
    w('बिस्तर', 'bistar', 'bed', 'bed', 'm'),
    w('दरवाज़ा', 'darvaaza', 'door', 'door', 'm'),
    w('चाबी', 'chaabi', 'key', 'key', 'f'),
    w('फ़ोन', 'phon', 'phone', 'phone', 'm'),
    w('टोपी', 'topi', 'cap, hat', 'hat', 'f'),
    w('जूता', 'joota', 'shoe', 'shoe', 'm'),
  ],
};

export const TRAVEL: WordSet = {
  key: 'travel',
  title: 'Getting around',
  kidsTitle: 'चलो!',
  description: 'Transport and places in town.',
  imageId: 'map_pin',
  words: [
    w('गाड़ी', 'gaadi', 'car', 'car', 'f'),
    w('साइकिल', 'saaikil', 'bicycle', 'bike', 'f'),
    w('बस', 'bas', 'bus', 'bus', 'f'),
    w('रेलगाड़ी', 'relgaadi', 'train', 'train', 'f'),
    w('हवाई जहाज़', 'havaai jahaaz', 'plane', 'plane', 'm'),
    w('नाव', 'naav', 'boat', 'boat', 'f'),
    w('होटल', 'hotal', 'hotel', 'hotel', 'm'),
    w('स्कूल', 'skool', 'school', 'school', 'm'),
    w('अस्पताल', 'aspataal', 'hospital', 'hospital', 'm'),
    w('हवाई अड्डा', 'havaai adda', 'airport', 'airport', 'm'),
    w('दुकान', 'dukaan', 'shop', 'shop', 'f'),
    w('टिकट', 'tikat', 'ticket', 'ticket', 'm'),
  ],
};

export const NATURE: WordSet = {
  key: 'nature',
  title: 'Weather and nature',
  kidsTitle: 'बाहर',
  description: 'Sun, rain, trees and flowers.',
  imageId: 'sun',
  words: [
    w('सूरज', 'sooraj', 'sun', 'sun', 'm'),
    w('बादल', 'baadal', 'cloud', 'cloud', 'm'),
    w('बारिश', 'baarish', 'rain', 'rain', 'f'),
    w('बर्फ़', 'barf', 'snow, ice', 'snow', 'f'),
    w('पेड़', 'ped', 'tree', 'tree', 'm'),
    w('फूल', 'phool', 'flower', 'flower', 'm'),
    w('तारा', 'taara', 'star', 'star', 'm'),
    w('चाँद', 'chaand', 'moon', 'moon', 'm'),
    w('पहाड़', 'pahaad', 'mountain', 'mountain', 'm'),
    w('आग', 'aag', 'fire', 'fire', 'f'),
  ],
};

export const DAYS: WordSet = {
  key: 'days',
  title: 'Days of the week',
  kidsTitle: 'दिन',
  description: 'Monday to Sunday, and today and tomorrow.',
  imageId: 'calendar',
  words: [
    w('सोमवार', 'somvaar', 'Monday'),
    w('मंगलवार', 'mangalvaar', 'Tuesday'),
    w('बुधवार', 'budhvaar', 'Wednesday'),
    w('गुरुवार', 'guruvaar', 'Thursday'),
    w('शुक्रवार', 'shukravaar', 'Friday'),
    w('शनिवार', 'shanivaar', 'Saturday'),
    w('रविवार', 'ravivaar', 'Sunday'),
    w('आज', 'aaj', 'today'),
    w('कल', 'kal', 'tomorrow or yesterday'),
    w('अभी', 'abhi', 'now'),
  ],
};

/** "my": मेरा before a masculine noun, मेरी before a feminine one. */
export const MY: Record<'m' | 'f', string> = { m: 'मेरा', f: 'मेरी' };

/** "मेरा कुत्ता", "मेरी बिल्ली"; words with no gender stay as they are. */
export function withMy(word: HiWord): string {
  return word.g ? `${MY[word.g]} ${word.hi}` : word.hi;
}

/** Roman spelling with "mera"/"meri". */
export function withMyRoman(word: HiWord): string {
  return word.g ? `${word.g === 'm' ? 'mera' : 'meri'} ${word.roman}` : word.roman;
}

/** English with "my": "my dog". */
export function enMy(word: HiWord): string {
  return word.g ? `my ${word.en}` : word.en;
}
