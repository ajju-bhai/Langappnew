/**
 * Japanese source tables shared by the kids, young learner and adult Japanese courses.
 * Everything here is plain data; the level files turn it into lessons with the shared builders.
 * Instructions are in English (the learners' language). What the learner reads, hears or says is Japanese: hiragana
 * first, then katakana, then a first handful of kanji. While learners are new, sentences are written in kana with a
 * space between words, as in children's books. Romaji (Japanese in English letters) is given so learners can check
 * themselves and type on any keyboard; the kanji spelling is accepted wherever a word has one.
 */

/** One kana letter with a picture word that starts with it (or clearly shows it). */
export interface JaKana {
  kana: string;
  /** How it is said, in romaji. */
  roman: string;
  /** Sound key: two kana that are said the same (お and を) share it. */
  sound: string;
  word: string;
  wordRoman: string;
  meaning: string;
  imageId: string;
  hint: string;
  kidsHint: string;
}

const K = (kana: string, roman: string, word: string, wordRoman: string, meaning: string, imageId: string, hint?: string, kidsHint?: string, sound?: string): JaKana => ({
  kana,
  roman,
  sound: sound ?? roman,
  word,
  wordRoman,
  meaning,
  imageId,
  hint: hint ?? `Said "${roman}", short and clear, with no stress.`,
  kidsHint: kidsHint ?? `${kana} says ${roman}: ${word}!`,
});

export const HIRAGANA: readonly JaKana[] = [
  K('あ', 'a', 'あめ', 'ame', 'rain', 'rain', 'Like the a in "father", but short. Japanese has only five vowels: a, i, u, e, o.', 'Open wide: a, あめ, rain!'),
  K('い', 'i', 'いぬ', 'inu', 'dog', 'dog', 'Like the ee in "see", but short.', 'Smile: i, いぬ. Woof!'),
  K('う', 'u', 'うし', 'ushi', 'cow', 'cow', 'Like the oo in "food", short, with lips not very round.', 'u, うし. Moo!'),
  K('え', 'e', 'えんぴつ', 'enpitsu', 'pencil', 'pencil', 'Like the e in "pet".', 'e, えんぴつ, a pencil!'),
  K('お', 'o', 'おかあさん', 'okaasan', 'mother', 'mum', 'Like the o in "hot", said with round lips.', 'Round lips: o, おかあさん!'),
  K('か', 'ka', 'かさ', 'kasa', 'umbrella', 'umbrella'),
  K('き', 'ki', 'きりん', 'kirin', 'giraffe', 'giraffe'),
  K('く', 'ku', 'くま', 'kuma', 'bear', 'bear'),
  K('け', 'ke', 'けいと', 'keito', 'wool, yarn', 'yarn'),
  K('こ', 'ko', 'こども', 'kodomo', 'child', 'kid'),
  K('さ', 'sa', 'さかな', 'sakana', 'fish', 'fish'),
  K('し', 'shi', 'しろ', 'shiro', 'white', 'white', 'Said "shi", like "she". Not "si".', 'し says shi: しろ, white!'),
  K('す', 'su', 'すいか', 'suika', 'watermelon', 'watermelon', 'Said "su". At the end of です and ます the u is almost silent: "des", "mas".'),
  K('せ', 'se', 'せんせい', 'sensei', 'teacher', 'teacher'),
  K('そ', 'so', 'そら', 'sora', 'sky', 'cloud'),
  K('た', 'ta', 'たまご', 'tamago', 'egg', 'egg'),
  K('ち', 'chi', 'ちょうちょ', 'chouchou', 'butterfly', 'butterfly', 'Said "chi", like "cheese". Not "ti".', 'ち says chi: ちょうちょ!'),
  K('つ', 'tsu', 'つき', 'tsuki', 'moon', 'moon', 'Said "tsu", like the ts in "cats" plus u. Not "tu".', 'つ says tsu: つき, the moon!'),
  K('て', 'te', 'て', 'te', 'hand', 'hand', 'Said "te". On its own it is also a word: て, hand.', 'て is a hand! Wave!'),
  K('と', 'to', 'とら', 'tora', 'tiger', 'tiger'),
  K('な', 'na', 'なし', 'nashi', 'pear', 'pear'),
  K('に', 'ni', 'にわとり', 'niwatori', 'chicken', 'hen'),
  K('ぬ', 'nu', 'ぬいぐるみ', 'nuigurumi', 'soft toy', 'teddy', 'Said "nu". Do not mix it up with め (me): ぬ has a little loop at the end.', 'ぬ has a curly tail: ぬいぐるみ!'),
  K('ね', 'ne', 'ねこ', 'neko', 'cat', 'cat', 'Said "ne". It looks like れ and わ; ね ends in a loop.', 'ね, ねこ. Meow!'),
  K('の', 'no', 'のみもの', 'nomimono', 'drink', 'drink', 'Said "no". It is also the little word for "of" or "my": わたしの, my.'),
  K('は', 'ha', 'はな', 'hana', 'flower', 'flower', 'Said "ha". When it is the little word after a topic (わたしは), it is said "wa".', 'は, はな, a flower!'),
  K('ひ', 'hi', 'ひこうき', 'hikouki', 'plane', 'plane', 'Said "hi", like "he".'),
  K('ふ', 'fu', 'ふね', 'fune', 'ship', 'ship', 'Between f and h: blow softly through lips that do not touch your teeth.', 'Blow softly: fu, ふね!'),
  K('へ', 'he', 'へび', 'hebi', 'snake', 'snake', 'Said "he". As the little word for "to" (a place), it is said "e".'),
  K('ほ', 'ho', 'ほし', 'hoshi', 'star', 'star'),
  K('ま', 'ma', 'まくら', 'makura', 'pillow', 'bed'),
  K('み', 'mi', 'みかん', 'mikan', 'mandarin orange', 'orange'),
  K('む', 'mu', 'むし', 'mushi', 'bug', 'bug'),
  K('め', 'me', 'めがね', 'megane', 'glasses', 'glasses', 'Said "me" (like "meh"). Like ぬ, but with no loop at the end.'),
  K('も', 'mo', 'もり', 'mori', 'forest', 'tree'),
  K('や', 'ya', 'やま', 'yama', 'mountain', 'mountain'),
  K('ゆ', 'yu', 'ゆき', 'yuki', 'snow', 'snow'),
  K('よ', 'yo', 'ようふく', 'youfuku', 'clothes', 'shirt'),
  K('ら', 'ra', 'らいおん', 'raion', 'lion', 'lion', 'The Japanese r is a light tap of the tongue, between r, l and d.', 'Tap your tongue: ra, らいおん!'),
  K('り', 'ri', 'りんご', 'ringo', 'apple', 'apple', 'A light tap: "ri", almost "li".'),
  K('る', 'ru', 'くるま', 'kuruma', 'car', 'car', 'A light tap: "ru". It looks like ろ but has a little loop.', 'る has a loop: くるま, a car!'),
  K('れ', 're', 'れもん', 'remon', 'lemon', 'lemon'),
  K('ろ', 'ro', 'ふろ', 'furo', 'bath', 'bath', 'A light tap: "ro". Like る without the loop.'),
  K('わ', 'wa', 'わらう', 'warau', 'to laugh', 'happy'),
  K('を', 'o (wo)', 'ほんを よむ', 'hon o yomu', 'read a book', 'read', 'Said "o", like お. It is only ever used as the little word that marks what you act on: ほんを よむ, read a book.', 'を is a helper: ほんを よむ!', 'o'),
  K('ん', 'n', 'ほん', 'hon', 'book', 'book', 'Just "n", a beat of its own. It never starts a word: ほん (hon), book.', 'ん ends words: ほん!'),
];

export const KATAKANA: readonly JaKana[] = [
  K('ア', 'a', 'アイスクリーム', 'aisukuriimu', 'ice cream', 'ice_cream', 'Katakana ア is said like hiragana あ. Katakana is used for words from other languages.'),
  K('イ', 'i', 'イルカ', 'iruka', 'dolphin', 'dolphin'),
  K('ウ', 'u', 'ウサギ', 'usagi', 'rabbit', 'rabbit'),
  K('エ', 'e', 'エアメール', 'eameeru', 'airmail', 'letter'),
  K('オ', 'o', 'オレンジ', 'orenji', 'orange', 'orange'),
  K('カ', 'ka', 'カメラ', 'kamera', 'camera', 'camera'),
  K('キ', 'ki', 'キー', 'kii', 'key', 'key'),
  K('ク', 'ku', 'クッキー', 'kukkii', 'cookie', 'cookie', 'Said "ku". It looks like ケ (ke) and タ (ta); ク has no extra line.'),
  K('ケ', 'ke', 'ケーキ', 'keeki', 'cake', 'cake'),
  K('コ', 'ko', 'コーヒー', 'koohii', 'coffee', 'coffee'),
  K('サ', 'sa', 'サンドイッチ', 'sandoicchi', 'sandwich', 'sandwich'),
  K('シ', 'shi', 'シマウマ', 'shimauma', 'zebra', 'zebra', 'Said "shi". シ and ツ look alike: the dots of シ sit on the left and the long stroke sweeps up; ツ has its dots on top and the stroke sweeps down.', 'シ: dots on the side. シマウマ!'),
  K('ス', 'su', 'スプーン', 'supuun', 'spoon', 'spoon'),
  K('セ', 'se', 'セーター', 'seetaa', 'sweater', 'shirt'),
  K('ソ', 'so', 'ソックス', 'sokkusu', 'socks', 'sock', 'Said "so". ソ and ン look alike: the long stroke of ソ goes down from the top; ン sweeps up from the bottom.'),
  K('タ', 'ta', 'タクシー', 'takushii', 'taxi', 'taxi'),
  K('チ', 'chi', 'チーズ', 'chiizu', 'cheese', 'cheese'),
  K('ツ', 'tsu', 'ツリー', 'tsurii', 'Christmas tree', 'tree', 'Said "tsu". The dots sit on top and the long stroke sweeps down from the top right.', 'ツ: dots on top. ツリー!'),
  K('テ', 'te', 'テーブル', 'teeburu', 'table', 'table'),
  K('ト', 'to', 'トマト', 'tomato', 'tomato', 'tomato'),
  K('ナ', 'na', 'バナナ', 'banana', 'banana', 'banana'),
  K('ニ', 'ni', 'ニンジン', 'ninjin', 'carrot', 'carrot'),
  K('ヌ', 'nu', 'カヌー', 'kanuu', 'canoe', 'boat'),
  K('ネ', 'ne', 'ネズミ', 'nezumi', 'mouse', 'mouse'),
  K('ノ', 'no', 'ノート', 'nooto', 'notebook', 'book'),
  K('ハ', 'ha', 'ハンバーガー', 'hanbaagaa', 'burger', 'burger'),
  K('ヒ', 'hi', 'ヒツジ', 'hitsuji', 'sheep', 'sheep'),
  K('フ', 'fu', 'フライドポテト', 'furaidopoteto', 'chips, fries', 'fries'),
  K('ヘ', 'he', 'ヘビ', 'hebi', 'snake', 'snake', 'Katakana ヘ looks almost the same as hiragana へ. Both say "he".'),
  K('ホ', 'ho', 'ホテル', 'hoteru', 'hotel', 'hotel'),
  K('マ', 'ma', 'マンゴー', 'mangoo', 'mango', 'mango'),
  K('ミ', 'mi', 'ミルク', 'miruku', 'milk', 'milk'),
  K('ム', 'mu', 'ドラム', 'doramu', 'drum', 'drum'),
  K('メ', 'me', 'メール', 'meeru', 'email', 'email'),
  K('モ', 'mo', 'モップ', 'moppu', 'mop', 'mop'),
  K('ヤ', 'ya', 'ヤギ', 'yagi', 'goat', 'goat'),
  K('ユ', 'yu', 'ユニコーン', 'yunikoon', 'unicorn', 'unicorn'),
  K('ヨ', 'yo', 'ヨット', 'yotto', 'yacht', 'ship'),
  K('ラ', 'ra', 'ラーメン', 'raamen', 'ramen noodles', 'soup'),
  K('リ', 'ri', 'リンゴ', 'ringo', 'apple', 'apple'),
  K('ル', 'ru', 'ルビー', 'rubii', 'ruby', 'gem'),
  K('レ', 're', 'レモン', 'remon', 'lemon', 'lemon'),
  K('ロ', 'ro', 'ロボット', 'robotto', 'robot', 'robot'),
  K('ワ', 'wa', 'ワンピース', 'wanpiisu', 'dress', 'dress'),
  K('ン', 'n', 'パン', 'pan', 'bread', 'bread', 'Just "n". Like hiragana ん, it never starts a word.'),
];

export const KANA: readonly JaKana[] = [...HIRAGANA, ...KATAKANA];

/** Two dots (てんてん), the little circle (まる), small letters and the long-vowel line, each with a picture word. */
export interface JaSound {
  grapheme: string;
  roman: string;
  /** What the voice reads: the sound itself, or the word where the sign is silent on its own. */
  say: string;
  word: string;
  wordRoman: string;
  meaning: string;
  imageId: string;
  /** More words that show it (all checked). */
  examples: string[];
  hint: string;
  kidsHint: string;
}

export const SOUNDS: readonly JaSound[] = [
  { grapheme: 'が', roman: 'ga', say: 'が', word: 'がっこう', wordRoman: 'gakkou', meaning: 'school', imageId: 'school', examples: ['かぎ', 'めがね', 'りんご'], hint: 'Two little dots (てんてん) make a sound voiced: か ka becomes が ga, さ sa becomes ざ za, た ta becomes だ da, は ha becomes ば ba.', kidsHint: 'Two little dots: か becomes が. がっこう!' },
  { grapheme: 'ぞ', roman: 'zo', say: 'ぞ', word: 'ぞう', wordRoman: 'zou', meaning: 'elephant', imageId: 'elephant', examples: ['みず', 'かぜ', 'ちず'], hint: 'そ so with two dots is ぞ zo. The whole さ row becomes ざ じ ず ぜ ぞ (za ji zu ze zo).', kidsHint: 'そ with two dots says zo: ぞう!' },
  { grapheme: 'で', roman: 'de', say: 'で', word: 'でんしゃ', wordRoman: 'densha', meaning: 'train', imageId: 'train', examples: ['だれ', 'まど', 'でんわ'], hint: 'て te with two dots is で de. The た row becomes だ ぢ づ で ど (da ji zu de do).', kidsHint: 'て with two dots says de: でんしゃ!' },
  { grapheme: 'ぶ', roman: 'bu', say: 'ぶ', word: 'ぶどう', wordRoman: 'budou', meaning: 'grapes', imageId: 'grapes', examples: ['へび', 'かばん', 'ぼうし'], hint: 'ふ fu with two dots is ぶ bu. The は row becomes ば び ぶ べ ぼ (ba bi bu be bo).', kidsHint: 'ふ with two dots says bu: ぶどう!' },
  { grapheme: 'ぱ', roman: 'pa', say: 'ぱ', word: 'ぱんだ', wordRoman: 'panda', meaning: 'panda', imageId: 'panda', examples: ['さんぽ', 'えんぴつ', 'ぴかぴか'], hint: 'A little circle (まる) is only used on the は row: ぱ ぴ ぷ ぺ ぽ (pa pi pu pe po).', kidsHint: 'A little circle makes p: ぱんだ!' },
  { grapheme: 'ぽ', roman: 'po', say: 'ぽ', word: 'たんぽぽ', wordRoman: 'tanpopo', meaning: 'dandelion', imageId: 'sunflower', examples: ['さんぽ', 'しっぽ', 'ぽかぽか'], hint: 'ほ ho with the circle is ぽ po.', kidsHint: 'ほ with a circle says po: たんぽぽ!' },
  { grapheme: 'っ', roman: '(pause)', say: 'きって', word: 'きって', wordRoman: 'kitte', meaning: 'stamp', imageId: 'letter', examples: ['がっこう', 'ねっこ', 'ろけっと'], hint: 'A small っ is not said on its own. It means a tiny pause that doubles the next sound: きて (kite, come) but きって (kitte, stamp).', kidsHint: 'A little っ means wait a tiny bit: ki-tte!' },
  { grapheme: 'しゃ', roman: 'sha', say: 'しゃ', word: 'しゃしん', wordRoman: 'shashin', meaning: 'photo', imageId: 'camera', examples: ['でんしゃ', 'じてんしゃ', 'かいしゃ'], hint: 'A small ゃ, ゅ or ょ after an i-letter joins with it into one beat: し + ゃ = しゃ (sha).', kidsHint: 'し and a little ゃ make one sound: sha!' },
  { grapheme: 'ちゃ', roman: 'cha', say: 'ちゃ', word: 'おちゃ', wordRoman: 'ocha', meaning: 'green tea', imageId: 'tea', examples: ['あかちゃん', 'ちゃいろ', 'おもちゃ'], hint: 'ち + small ゃ = ちゃ (cha). Compare ちや (chi-ya, two beats) with ちゃ (cha, one beat).', kidsHint: 'ち and a little ゃ make cha: おちゃ!' },
  { grapheme: 'きょ', roman: 'kyo', say: 'きょ', word: 'きょうりゅう', wordRoman: 'kyouryuu', meaning: 'dinosaur', imageId: 'dino', examples: ['きょう', 'とうきょう', 'べんきょう'], hint: 'き + small ょ = きょ (kyo), as in とうきょう (Tokyo).', kidsHint: 'き and a little ょ make kyo: きょうりゅう! Roar!' },
  { grapheme: 'ぎゅ', roman: 'gyu', say: 'ぎゅ', word: 'ぎゅうにゅう', wordRoman: 'gyuunyuu', meaning: 'milk', imageId: 'milk', examples: ['ぎゅう', 'りゅう', 'じゅう'], hint: 'ぎ + small ゅ = ぎゅ (gyu). ぎゅうにゅう has two of these joined sounds: gyuu-nyuu.', kidsHint: 'ぎ and a little ゅ make gyu: ぎゅうにゅう!' },
  { grapheme: 'ー', roman: '(long)', say: 'ケーキ', word: 'ケーキ', wordRoman: 'keeki', meaning: 'cake', imageId: 'cake', examples: ['コーヒー', 'ラーメン', 'スプーン'], hint: 'In katakana, a line ー makes the sound before it long: ケーキ is ke-e-ki. In hiragana a vowel letter does the same job: おかあさん (o-ka-a-san).', kidsHint: 'The long line ー says hold it: ke-e-ki!' },
];

/** A first kanji: picture-like characters with a reading in kana. */
export interface JaKanji {
  kanji: string;
  reading: string;
  roman: string;
  meaning: string;
  imageId: string;
  hint: string;
  kidsHint: string;
}

const J = (kanji: string, reading: string, roman: string, meaning: string, imageId: string, hint: string, kidsHint: string): JaKanji => ({ kanji, reading, roman, meaning, imageId, hint, kidsHint });

export const KANJI: readonly JaKanji[] = [
  J('一', 'いち', 'ichi', 'one', 'num1', 'One line is one.', 'One line: いち!'),
  J('二', 'に', 'ni', 'two', 'num2', 'Two lines are two. The bottom line is longer.', 'Two lines: に!'),
  J('三', 'さん', 'san', 'three', 'num3', 'Three lines are three.', 'Three lines: さん!'),
  J('人', 'ひと', 'hito', 'person', 'man', 'A person walking, legs apart. In words it is often read じん: にほんじん, a Japanese person.', 'A person walking: ひと!'),
  J('口', 'くち', 'kuchi', 'mouth', 'mouth', 'An open mouth, drawn as a square.', 'An open mouth: くち!'),
  J('目', 'め', 'me', 'eye', 'eye', 'An eye stood on its end.', 'An eye: め!'),
  J('手', 'て', 'te', 'hand', 'hand', 'A hand with its fingers.', 'A hand: て!'),
  J('日', 'ひ', 'hi', 'sun, day', 'sun', 'The sun. It also means day: 日曜日 (にちようび), Sunday, where it is read にち.', 'The sun: ひ!'),
  J('月', 'つき', 'tsuki', 'moon, month', 'moon', 'The moon. It also means month and Monday: 月曜日 (げつようび).', 'The moon: つき!'),
  J('山', 'やま', 'yama', 'mountain', 'mountain', 'Three peaks: a mountain. As in ふじさん, 富士山.', 'Three peaks: やま!'),
  J('川', 'かわ', 'kawa', 'river', 'water', 'Water flowing in three lines: a river.', 'Water flowing: かわ, a river!'),
  J('木', 'き', 'ki', 'tree', 'tree', 'A tree with its branches and roots. Two trees, 林, make a wood.', 'A tree: き!'),
  J('火', 'ひ', 'hi', 'fire', 'fire', 'Flames with sparks flying. Also Tuesday: 火曜日 (かようび).', 'A fire: ひ!'),
  J('水', 'みず', 'mizu', 'water', 'water', 'Water splashing. Also Wednesday: 水曜日 (すいようび).', 'Splashing water: みず!'),
];

/** A Japanese word in kana, its romaji, meaning, kanji spelling where it has one, and a picture where one fits. */
export interface JaWord {
  ja: string;
  roman: string;
  en: string;
  imageId?: string;
  /** A noun that fits "これは わたしの ___ です" (this is my ___). */
  n?: boolean;
  kanji?: string;
  /** Other romaji people type for it. */
  alt?: string[];
}

export interface WordSet {
  key: string;
  title: string;
  kidsTitle: string;
  description: string;
  imageId: string;
  words: JaWord[];
}

const w = (ja: string, roman: string, en: string, imageId?: string, n?: boolean, kanji?: string, alt?: string[]): JaWord => ({
  ja,
  roman,
  en,
  ...(imageId ? { imageId } : {}),
  ...(n ? { n } : {}),
  ...(kanji ? { kanji } : {}),
  ...(alt ? { alt } : {}),
});

export const GREETINGS: WordSet = {
  key: 'greetings',
  title: 'Hello and goodbye',
  kidsTitle: 'こんにちは!',
  description: 'Greet people, say thank you, yes and no, and say goodbye.',
  imageId: 'heart',
  words: [
    w('こんにちは', 'konnichiwa', 'hello', undefined, false, undefined, ['konichiwa']),
    w('ありがとう', 'arigatou', 'thank you', undefined, false, undefined, ['arigato']),
    w('はい', 'hai', 'yes'),
    w('いいえ', 'iie', 'no'),
    w('すみません', 'sumimasen', 'excuse me, sorry'),
    w('おねがいします', 'onegaishimasu', 'please', undefined, false, 'お願いします'),
    w('さようなら', 'sayounara', 'goodbye', undefined, false, undefined, ['sayonara']),
    w('またね', 'mata ne', 'see you'),
    w('おはよう', 'ohayou', 'good morning', undefined, false, undefined, ['ohayo']),
    w('こんばんは', 'konbanwa', 'good evening', undefined, false, undefined, ['kombanwa']),
    w('おやすみ', 'oyasumi', 'good night'),
    w('ようこそ', 'youkoso', 'welcome', undefined, false, undefined, ['yokoso']),
  ],
};

export const NUMBERS: WordSet = {
  key: 'numbers',
  title: 'Numbers 1 to 10',
  kidsTitle: 'いち、に、さん!',
  description: 'Count from one to ten.',
  imageId: 'num3',
  words: [
    w('いち', 'ichi', 'one', 'num1', false, '一'),
    w('に', 'ni', 'two', 'num2', false, '二'),
    w('さん', 'san', 'three', 'num3', false, '三'),
    w('よん', 'yon', 'four', 'num4', false, '四'),
    w('ご', 'go', 'five', 'num5', false, '五'),
    w('ろく', 'roku', 'six', 'num6', false, '六'),
    w('なな', 'nana', 'seven', 'num7', false, '七'),
    w('はち', 'hachi', 'eight', 'num8', false, '八'),
    w('きゅう', 'kyuu', 'nine', 'num9', false, '九', ['kyu']),
    w('じゅう', 'juu', 'ten', 'num10', false, '十', ['ju']),
  ],
};

export const NUMBERS_TEEN: WordSet = {
  key: 'numbers2',
  title: 'Numbers 11 to 20',
  kidsTitle: 'Numbers 11 to 20',
  description: 'Count on to twenty: ten-one, ten-two... Japanese numbers are built like sums.',
  imageId: 'num10',
  words: [
    w('じゅういち', 'juuichi', 'eleven', undefined, false, '十一'),
    w('じゅうに', 'juuni', 'twelve', undefined, false, '十二'),
    w('じゅうさん', 'juusan', 'thirteen', undefined, false, '十三'),
    w('じゅうよん', 'juuyon', 'fourteen', undefined, false, '十四'),
    w('じゅうご', 'juugo', 'fifteen', undefined, false, '十五'),
    w('じゅうろく', 'juuroku', 'sixteen', undefined, false, '十六'),
    w('じゅうなな', 'juunana', 'seventeen', undefined, false, '十七'),
    w('じゅうはち', 'juuhachi', 'eighteen', undefined, false, '十八'),
    w('じゅうきゅう', 'juukyuu', 'nineteen', undefined, false, '十九'),
    w('にじゅう', 'nijuu', 'twenty', undefined, false, '二十'),
  ],
};

export const COLOURS: WordSet = {
  key: 'colours',
  title: 'Colours',
  kidsTitle: 'いろ',
  description: 'Name the colours of the rainbow and more.',
  imageId: 'rainbow',
  words: [
    w('あか', 'aka', 'red', 'red', false, '赤'),
    w('あお', 'ao', 'blue', 'blue', false, '青'),
    w('みどり', 'midori', 'green', 'green', false, '緑'),
    w('きいろ', 'kiiro', 'yellow', 'yellow', false, '黄色'),
    w('くろ', 'kuro', 'black', 'black', false, '黒'),
    w('しろ', 'shiro', 'white', 'white', false, '白'),
    w('むらさき', 'murasaki', 'purple', 'purple', false, '紫'),
    w('オレンジ', 'orenji', 'orange'),
    w('ピンク', 'pinku', 'pink'),
    w('ちゃいろ', 'chairo', 'brown', undefined, false, '茶色'),
    w('はいいろ', 'haiiro', 'grey', undefined, false, '灰色'),
  ],
};

export const ANIMALS: WordSet = {
  key: 'animals',
  title: 'Animals',
  kidsTitle: 'どうぶつ',
  description: 'Pets, farm animals and the zoo.',
  imageId: 'panda',
  words: [
    w('ねこ', 'neko', 'cat', 'cat', true, '猫'),
    w('いぬ', 'inu', 'dog', 'dog', true, '犬'),
    w('とり', 'tori', 'bird', 'bird', true, '鳥'),
    w('さかな', 'sakana', 'fish', 'fish', true, '魚'),
    w('うま', 'uma', 'horse', 'horse', true, '馬'),
    w('うし', 'ushi', 'cow', 'cow', false, '牛'),
    w('うさぎ', 'usagi', 'rabbit', 'rabbit', true),
    w('ぞう', 'zou', 'elephant', 'elephant', false, '象', ['zo']),
    w('ライオン', 'raion', 'lion', 'lion'),
    w('さる', 'saru', 'monkey', 'monkey', false, '猿'),
    w('パンダ', 'panda', 'panda', 'panda'),
    w('ペンギン', 'pengin', 'penguin', 'penguin'),
  ],
};

export const FOOD: WordSet = {
  key: 'food',
  title: 'Food and drink',
  kidsTitle: 'たべもの',
  description: 'Fruit, everyday food and things to drink.',
  imageId: 'rice',
  words: [
    w('りんご', 'ringo', 'apple', 'apple'),
    w('バナナ', 'banana', 'banana', 'banana'),
    w('みかん', 'mikan', 'mandarin orange', 'orange'),
    w('ぶどう', 'budou', 'grapes', 'grapes', false, undefined, ['budo']),
    w('パン', 'pan', 'bread', 'bread'),
    w('ごはん', 'gohan', 'cooked rice, a meal', 'rice', false, 'ご飯'),
    w('ぎゅうにゅう', 'gyuunyuu', 'milk', 'milk', false, '牛乳', ['gyunyu']),
    w('みず', 'mizu', 'water', 'water', false, '水'),
    w('たまご', 'tamago', 'egg', 'egg', false, '卵'),
    w('おちゃ', 'ocha', 'green tea', 'tea', false, 'お茶'),
    w('ケーキ', 'keeki', 'cake', 'cake', false, undefined, ['keki']),
    w('ラーメン', 'raamen', 'ramen noodles', 'soup', false, undefined, ['ramen']),
  ],
};

export const FAMILY: WordSet = {
  key: 'family',
  title: 'Family and people',
  kidsTitle: 'かぞく',
  description: 'Talk about the people in your family.',
  imageId: 'mum',
  words: [
    w('おかあさん', 'okaasan', 'mother', 'mum', true, 'お母さん', ['okasan']),
    w('おとうさん', 'otousan', 'father', 'dad', true, 'お父さん', ['otosan']),
    w('あかちゃん', 'akachan', 'baby', 'baby', false, '赤ちゃん'),
    w('おとこのこ', 'otoko no ko', 'boy', 'boy', false, '男の子', ['otokonoko']),
    w('おんなのこ', 'onna no ko', 'girl', 'girl', false, '女の子', ['onnanoko']),
    w('おばあさん', 'obaasan', 'grandmother', 'grandma', true, 'お祖母さん', ['obasan']),
    w('おじいさん', 'ojiisan', 'grandfather', 'grandpa', true, 'お祖父さん', ['ojisan']),
    w('おとこのひと', 'otoko no hito', 'man', 'man', false, '男の人', ['otokonohito']),
    w('おんなのひと', 'onna no hito', 'woman', 'woman', false, '女の人', ['onnanohito']),
    w('あに', 'ani', 'my older brother', undefined, false, '兄'),
    w('あね', 'ane', 'my older sister', undefined, false, '姉'),
    w('おとうと', 'otouto', 'my younger brother', undefined, false, '弟', ['ototo']),
  ],
};

export const BODY: WordSet = {
  key: 'body',
  title: 'My body',
  kidsTitle: 'からだ',
  description: 'Name the parts of your face and body.',
  imageId: 'hand',
  words: [
    w('はな', 'hana', 'nose', 'nose', false, '鼻'),
    w('くち', 'kuchi', 'mouth', 'mouth', false, '口'),
    w('みみ', 'mimi', 'ear', 'ear', false, '耳'),
    w('て', 'te', 'hand', 'hand', false, '手'),
    w('あし', 'ashi', 'leg, foot', 'foot', false, '足'),
    w('は', 'ha', 'tooth', 'tooth', false, '歯'),
    w('め', 'me', 'eye', 'eye', false, '目'),
  ],
};

export const THINGS: WordSet = {
  key: 'things',
  title: 'Things around me',
  kidsTitle: 'もちもの',
  description: 'School things and things at home.',
  imageId: 'book',
  words: [
    w('ほん', 'hon', 'book', 'book', true, '本'),
    w('ペン', 'pen', 'pen', 'pen', true),
    w('えんぴつ', 'enpitsu', 'pencil', 'pencil', true, '鉛筆', ['empitsu']),
    w('かばん', 'kaban', 'bag', 'bag', true),
    w('いす', 'isu', 'chair', 'chair', true),
    w('つくえ', 'tsukue', 'desk', 'table', true, '机'),
    w('ベッド', 'beddo', 'bed', 'bed', true),
    w('ドア', 'doa', 'door', 'door'),
    w('かぎ', 'kagi', 'key', 'key', true),
    w('でんわ', 'denwa', 'phone', 'phone', true, '電話'),
    w('ぼうし', 'boushi', 'hat, cap', 'hat', true, '帽子', ['boshi']),
    w('くつ', 'kutsu', 'shoes', 'shoe', true, '靴'),
  ],
};

export const TRAVEL: WordSet = {
  key: 'travel',
  title: 'Getting around',
  kidsTitle: 'のりもの',
  description: 'Transport and places in town.',
  imageId: 'train',
  words: [
    w('くるま', 'kuruma', 'car', 'car', true, '車'),
    w('じてんしゃ', 'jitensha', 'bicycle', 'bike', true, '自転車'),
    w('バス', 'basu', 'bus', 'bus'),
    w('でんしゃ', 'densha', 'train', 'train', false, '電車'),
    w('ひこうき', 'hikouki', 'plane', 'plane', false, '飛行機', ['hikoki']),
    w('ふね', 'fune', 'boat, ship', 'boat', false, '船'),
    w('ホテル', 'hoteru', 'hotel', 'hotel'),
    w('がっこう', 'gakkou', 'school', 'school', false, '学校', ['gakko']),
    w('びょういん', 'byouin', 'hospital', 'hospital', false, '病院', ['byoin']),
    w('くうこう', 'kuukou', 'airport', 'airport', false, '空港', ['kuko']),
    w('みせ', 'mise', 'shop', 'shop', false, '店'),
    w('きっぷ', 'kippu', 'ticket', 'ticket', true, '切符'),
  ],
};

export const NATURE: WordSet = {
  key: 'nature',
  title: 'Weather and nature',
  kidsTitle: 'そと',
  description: 'Sun, rain, trees and flowers.',
  imageId: 'sun',
  words: [
    w('たいよう', 'taiyou', 'sun', 'sun', false, '太陽', ['taiyo']),
    w('くも', 'kumo', 'cloud', 'cloud', false, '雲'),
    w('あめ', 'ame', 'rain', 'rain', false, '雨'),
    w('ゆき', 'yuki', 'snow', 'snow', false, '雪'),
    w('き', 'ki', 'tree', 'tree', false, '木'),
    w('はな', 'hana', 'flower', 'flower', false, '花'),
    w('ほし', 'hoshi', 'star', 'star', false, '星'),
    w('つき', 'tsuki', 'moon', 'moon', false, '月'),
    w('やま', 'yama', 'mountain', 'mountain', false, '山'),
    w('ひ', 'hi', 'fire', 'fire', false, '火'),
  ],
};

export const DAYS: WordSet = {
  key: 'days',
  title: 'Days of the week',
  kidsTitle: 'ようび',
  description: 'Sunday to Saturday, and today and tomorrow. Each day is named after a kanji you know: sun, moon, fire, water, tree...',
  imageId: 'calendar',
  words: [
    w('にちようび', 'nichiyoubi', 'Sunday', undefined, false, '日曜日', ['nichiyobi']),
    w('げつようび', 'getsuyoubi', 'Monday', undefined, false, '月曜日', ['getsuyobi']),
    w('かようび', 'kayoubi', 'Tuesday', undefined, false, '火曜日', ['kayobi']),
    w('すいようび', 'suiyoubi', 'Wednesday', undefined, false, '水曜日', ['suiyobi']),
    w('もくようび', 'mokuyoubi', 'Thursday', undefined, false, '木曜日', ['mokuyobi']),
    w('きんようび', 'kinyoubi', 'Friday', undefined, false, '金曜日', ['kinyobi']),
    w('どようび', 'doyoubi', 'Saturday', undefined, false, '土曜日', ['doyobi']),
    w('きょう', 'kyou', 'today', undefined, false, '今日', ['kyo']),
    w('あした', 'ashita', 'tomorrow', undefined, false, '明日'),
    w('きのう', 'kinou', 'yesterday', undefined, false, '昨日', ['kino']),
  ],
};

/** "my" in Japanese: わたしの, the same for every noun. */
export const MY = 'わたしの';
