import type { ExerciseDraft } from '../../types';
import { ex, lesson, question, turn, unit, type UnitDraft } from '../en/builders';
import { withImage } from '../en/kids/helpers';

/**
 * First conversations and first grammar, in the polite です and ます style that every learner needs first. Adults
 * also learn the formal set phrases for meeting people and for shops; teens get the friendly versions too. While
 * learners are new, sentences are written in kana with a space between words, as in children's books. Typed answers
 * accept kana, kanji or romaji, with or without spaces.
 */

const q = (prompt: string, answer: string, distractors: string[], pos = 0) => question(prompt, answer, distractors, pos);

// ------------------------------------------------------------------ teens and adults

function introductions(adult: boolean): UnitDraft {
  const greet = adult ? 'よろしく おねがいします。' : 'よろしく。';
  return unit({ title: 'Introduce yourself', description: 'Say hello, give your name and age, and ask how someone is.', objectives: ['Say your name', 'Say your age', 'Ask how someone is'], skills: ['speaking', 'listening', 'vocabulary'], imageId: 'heart' }, [
    lesson({ title: 'わたしは ... です', objectives: ['Say and ask names'], skill: 'speaking', words: ['はじめまして', 'わたし', 'なまえ'] }, [
      ex.grammarNote('Saying your name', `- **はじめまして。** Nice to meet you (said the first time you meet).\n- **わたしは ユキです。** I am Yuki. (Word for word: *as for me, Yuki is.*)\n- **おなまえは?** Your name? (polite)\n- **${greet}** ${adult ? 'Please treat me well: the polite way to end an introduction.' : 'A friendly "good to know you", to end an introduction.'}\n\n**は** is said "wa" here. It marks the topic: what you are talking about. **です** (desu, the u almost silent) ends a polite sentence, like "is" or "am".${adult ? '\n\nJapanese often drops "I" and "you" once it is clear who you mean, and avoids あなた (you) with people you know: use their name with **さん**, as in **たなかさん**.' : '\n\nAfter someone\'s name, add **さん** (san) to be polite: **ユキさん**. Never use it for yourself.'}`),
      ex.mcAnswer('How do you say "I am Tom"?', 'わたしは トムです。', ['トムは わたしです。', 'わたしの トムです。'], 0),
      ex.cloze('___ ハナです。', 'わたしは', ['わたしは', 'わたしの', 'おなまえは'], 'I am Hana.'),
      ex.mcAnswer('What does "はじめまして" mean?', 'Nice to meet you', ['Goodbye', 'Thank you'], 1),
      ex.tiles('I am Ken.', ['わたしは', 'ケンです。'], ['わたしの', 'さん']),
      ex.soundPick('はじめまして', ['はじめまして', 'おはよう', 'ありがとう'], 'Which do you hear?'),
      ex.mcAnswer('Your new classmate is called Sato. How do you say his name politely?', 'さとうさん', ['さとうです', 'わたしさん'], 2),
      ex.typeAnswer('Write "nice to meet you" in Japanese (kana or romaji).', ['はじめまして', 'hajimemashite', '初めまして']),
      ex.dictation('わたしは ミアです。', ['わたしは ミアです。', 'watashi wa mia desu', 'watashiwa mia desu', '私はミアです']),
      ex.speakSentence('はじめまして、わたしは アンナです。', { display: 'はじめまして、わたしは アンナです。', translation: 'Nice to meet you, I am Anna.', acceptAlso: ['初めまして、私はアンナです', 'はじめまして私はアンナです'] }),
      ex.speakSentence(greet, { display: greet, translation: adult ? 'Pleased to meet you.' : 'Good to know you.', audioFirst: true, acceptAlso: adult ? ['よろしくお願いします'] : ['宜しく'] }),
    ]),
    lesson({ title: 'Age and how you are', objectives: ['Say your age', 'Ask how someone is'], skill: 'speaking', words: ['さい', 'げんき'] }, [
      ex.grammarNote('Age and how you are', `- **じゅうろくさいです。** I am sixteen. Add **さい** (sai, years old) to the number.\n- Watch out: 1, 8 and 10 change a little: **いっさい**, **はっさい**, **じゅっさい**, and 20 is **はたち**.\n- **おげんきですか。** How are you? (Are you well?) **か** at the end makes a question.\n- **はい、げんきです。** Yes, I am well.\n- **${adult ? 'たなかさんは?' : 'ケンくんは?'}** And you? (${adult ? 'Mr or Ms Tanaka' : 'Ken'}?)${adult ? '' : '\n\nFriends often say just **げんき?** and answer **うん、げんき!** (yeah, good!).'}`),
      ex.mcAnswer('How do you say "I am fifteen"?', 'じゅうごさいです。', ['じゅうごです さい。', 'ごさいです。'], 2),
      ex.cloze('わたしは じゅうよん___ です。', 'さい', ['さい', 'さん', 'です'], 'I am fourteen.'),
      ex.mcAnswer('How do you make "げんきです" (I am well) into a question?', 'げんきですか。', ['げんきですね。', 'げんきは です。'], 0),
      ex.mcAnswer('Someone asks "おげんきですか。" What is a good answer?', 'はい、げんきです。', ['わたしは トムです。', 'じゅっさいです。'], 1),
      ex.tiles('How are you?', ['おげんき', 'ですか。'], ['です。', 'さい']),
      ex.listening([{ speaker: 'ケン', text: 'こんにちは! わたしは ケンです。じゅうよんさいです。' }, { speaker: 'ハナ', text: 'こんにちは、ケンさん! わたしは ハナです。じゅうごさいです。' }], [q('How old is Ken?', '14', ['15', '4']), q('What is the girl called?', 'Hana', ['Ken', 'Yuki'], 1)]),
      ex.typeAnswer('Write "I am twenty" (kana or romaji). Remember the special word for twenty!', ['はたちです', 'hatachi desu', 'にじゅっさいです', 'nijussai desu', 'はたち', 'hatachi']),
      ex.dictation('はい、げんきです。', ['はい、げんきです。', 'hai genki desu', 'はい元気です']),
      ex.speakSentence('おげんきですか。', { display: 'おげんきですか。', translation: 'How are you?', acceptAlso: ['お元気ですか'] }),
      ex.conversation(adult ? 'Meeting a colleague' : 'Meeting a new friend', [
        turn.npc(adult ? 'はじめまして。やまだです。おなまえは?' : 'こんにちは! ユイです。おなまえは?', adult ? 'Nice to meet you. I am Yamada. Your name?' : "Hi! I'm Yui. What's your name?"),
        turn.user([['わたしは サムです。', true, 'Perfect.'], ['サムさいです。', false, 'さい is for your age. Say わたしは ... です.'], ['さようなら!', false, 'That means goodbye.']]),
        turn.npc(`${greet} おげんきですか。`, adult ? 'Pleased to meet you. How are you?' : 'Good to know you. How are you?'),
        turn.user([['はい、げんきです。', true, 'Great answer.'], ['じゅうろくさいです。', false, 'They asked how you are.'], ['いいえ、サムです。', false, 'Try はい、げんきです.']]),
      ]),
    ]),
  ]);
}

function being(adult: boolean): UnitDraft {
  return unit({ title: 'Who and where from', description: 'がくせいです and ではありません, and where you are from with から.', objectives: ['Say who you are and who you are not', 'Say where you are from and where you live'], skills: ['grammar', 'speaking'], imageId: 'boy' }, [
    lesson({ title: 'がくせいです', objectives: ['Say who someone is', 'Say who someone is not'], skill: 'grammar', words: ['がくせい', 'せんせい', 'ではありません'] }, [
      ex.grammarNote('です and ではありません', `- **わたしは がくせいです。** I am a student.\n- **かれは せんせいです。** He is a teacher. **かのじょは いしゃです。** She is a doctor.\n- **わたしは せんせいでは ありません。** I am not a teacher. In everyday speech: **せんせいじゃないです**.\n\nThe word order is always *topic は ... です*. Nouns have no "a" or "the", no plural and no gender.${adult ? '\n\nかれ (he) and かのじょ (she) are fine in a textbook, but people usually use the person\'s name: **やまださんは いしゃです。**' : ''}`),
      ex.cloze('わたしは ___ です。', 'がくせい', ['がくせい', 'がっこう', 'がくせいは'], 'I am a student.'),
      ex.mcAnswer('"かのじょは せんせいです" means...', 'She is a teacher', ['He is a teacher', 'I am a teacher'], 0),
      ex.mcAnswer('How do you say "I am not a doctor"?', 'わたしは いしゃでは ありません。', ['わたしは いしゃです。', 'わたしは いしゃですか。'], 1),
      ex.mcAnswer('Which word means "teacher"?', 'せんせい', ['がくせい', 'いしゃ'], 2),
      ex.tiles('He is a student.', ['かれは', 'がくせいです。'], ['かのじょは', 'ありません']),
      ex.errorSpotting(['わたしの', 'がくせいです。'], 0, 'わたしは', 'The topic takes は: わたしは がくせいです. の means "of" or "my".'),
      ex.cloze('わたしは せんせい___ ありません。', 'では', ['では', 'です', 'から'], 'I am not a teacher.'),
      ex.typeAnswer('Write "I am a student." (kana or romaji)', ['わたしは がくせいです', 'watashi wa gakusei desu', '私は学生です', 'がくせいです', 'gakusei desu']),
      ex.speakSentence('わたしは がくせいです。', { display: 'わたしは がくせいです。', translation: 'I am a student.', acceptAlso: ['私は学生です', 'わたしはがくせいです'] }),
    ]),
    lesson({ title: 'どこから きましたか', objectives: ['Say where you are from', 'Say where you live'], skill: 'speaking', words: ['から', 'すんでいます', 'じん'] }, [
      ex.grammarNote('Where you are from', `- **インドから きました。** I come from India (word for word: *from India, came*). **から** means "from" and comes after the place.\n- **インドじんです。** I am Indian. Add **じん** (person) to a country: **にほんじん**, Japanese; **イギリスじん**, British.\n- **どこから きましたか。** Where are you from?\n- **ムンバイに すんでいます。** I live in Mumbai. **に** means "in" or "at".\n\nThe verb always comes last in Japanese, and most country names are in katakana: **アメリカ**, **フランス**, **ドイツ**. Japan is **にほん**.`),
      ex.cloze('わたしは インド___ きました。', 'から', ['から', 'は', 'の'], 'I come from India.'),
      ex.mcAnswer('How do you say "I am Japanese"?', 'にほんじんです。', ['にほんです。', 'にほんから じんです。'], 0),
      ex.mcAnswer('"どこから きましたか。" means...', 'Where are you from?', ['Where do you live?', 'Where is the station?'], 2),
      ex.cloze('とうきょうに ___。', 'すんでいます', ['すんでいます', 'きました', 'です'], 'I live in Tokyo.'),
      ex.mcAnswer('Where does the verb go in a Japanese sentence?', 'At the end', ['At the start', 'After the subject'], 1),
      ex.tiles('I live in Delhi.', ['デリーに', 'すんでいます。'], ['から', 'きました。']),
      ex.reading('あたらしい ともだち', 'こんにちは! わたしは ラヴィです。インドから きました。いま、とうきょうに すんでいます。がくせいです。ともだちは サラです。サラさんは イギリスじんです。', [q('Where is Ravi from?', 'India', ['Japan', 'Britain']), q('Where does Ravi live now?', 'Tokyo', ['India', 'London'], 2), q('What does Ravi do?', 'He is a student', ['He is a teacher', 'He is a doctor'], 1)]),
      ex.dictation('インドから きました。', ['インドから きました。', 'indo kara kimashita', 'インドから来ました']),
      ex.speakSentence('わたしは インドから きました。', { display: 'わたしは インドから きました。', translation: 'I come from India.', acceptAlso: ['私はインドから来ました', 'インドから来ました'] }),
    ]),
  ]);
}

function likesAndNo(adult: boolean): UnitDraft {
  const notLike = adult ? 'すきでは ありません' : 'すきじゃないです';
  return unit({ title: 'Likes and dislikes', description: '___が すきです, and how to say you do not like something.', objectives: ['Say what you like', `Say what you do not like with ${notLike}`], skills: ['grammar', 'speaking'], imageId: 'heart' }, [
    lesson({ title: '___が すきです', objectives: ['Say what you like and do not like', 'Ask what someone likes'], skill: 'grammar', words: ['すき', 'だいすき', 'きらい'] }, [
      ex.grammarNote('I like...', `- **すしが すきです。** I like sushi. (*Sushi is liked.*) The thing you like takes **が**.\n- **ねこが だいすきです。** I love cats.\n- **コーヒーが ${notLike}。** I do not like coffee.${adult ? ' **すきじゃないです** is the everyday way to say it.' : ' **すきでは ありません** is the more formal way.'}\n- **なにが すきですか。** What do you like?\n\n**きらいです** (I hate it) is strong; most people say **あまり すきじゃないです** (I don't really like it).`),
      ex.cloze('わたしは いぬ___ すきです。', 'が', ['が', 'を', 'から'], 'I like dogs.'),
      ex.mcAnswer('How do you say "I love cats"?', 'ねこが だいすきです。', ['ねこが すきじゃないです。', 'ねこは ねこです。'], 0),
      ex.mcAnswer(`"コーヒーが ${notLike}" means...`, 'I do not like coffee', ['I like coffee', 'I love coffee'], 1),
      ex.mcAnswer('How do you ask "What do you like?"', 'なにが すきですか。', ['なにが すきです。', 'すきが なにですか。'], 2),
      ex.tiles('I like music.', ['おんがくが', 'すきです。'], ['おんがくを', 'きらい']),
      ex.errorSpotting(['わたしは', 'すしを', 'すきです。'], 1, 'すしが', 'With すき, the thing you like takes が: すしが すきです.'),
      ex.listening([{ speaker: 'エマ', text: 'わたしは ねこが だいすきです。いぬも すきです。' }, { speaker: 'ソラ', text: 'ぼくは いぬが すきです。でも、ねこは あまり すきじゃないです。' }], [q('What does Emma love?', 'cats', ['dogs', 'fish']), q('What does Sora not really like?', 'cats', ['dogs', 'music'], 1)]),
      ex.typeAnswer('Write "I like sushi." (kana or romaji)', ['すしが すきです', 'sushi ga suki desu', '寿司が好きです', 'すしがすきです']),
      ex.dictation('ねこが すきです。', ['ねこが すきです。', 'neko ga suki desu', '猫が好きです']),
      ex.speakSentence('すしが だいすきです。', { display: 'すしが だいすきです。', translation: 'I love sushi.', acceptAlso: ['寿司が大好きです', 'すしが大好きです'] }),
    ]),
  ]);
}

function verbs(adult: boolean): UnitDraft {
  return unit({ title: 'Everyday verbs', description: 'たべます, のみます, いきます, みます, よみます, and saying you do not with ません.', objectives: ['Say what you do every day', 'Use を and へ', 'Say what you do not do with ません'], skills: ['grammar', 'speaking'], imageId: 'read' }, [
    lesson({ title: 'パンを たべます', objectives: ['Use polite verbs', 'Mark what you act on with を'], skill: 'grammar', words: ['たべます', 'のみます', 'いきます', 'みます', 'よみます'] }, [
      ex.grammarNote('Polite verbs', `Polite verbs end in **ます** (masu, the u almost silent). They are the same for I, you, he, she, we and they.\n\n- **パンを たべます。** I eat bread. The thing you act on takes **を** (said "o").\n- **みずを のみます。** I drink water.\n- **ほんを よみます。** I read a book. **テレビを みます。** I watch TV.\n- **がっこうへ いきます。** I go to school. **へ** (said "e") means "to" a place.\n- Not doing it? Change ます to **ません**: **にくを たべません。** I do not eat meat.${adult ? '\n\nThe same form covers "will" too: **あした いきます** means "I will go tomorrow".' : ''}`),
      ex.cloze('まいあさ パン___ たべます。', 'を', ['を', 'が', 'へ'], 'Every morning I eat bread.'),
      ex.cloze('がっこう___ いきます。', 'へ', ['へ', 'を', 'が'], 'I go to school.'),
      ex.mcAnswer('"ほんを よみます" means...', 'I read a book', ['I buy a book', 'I watch a book'], 0),
      ex.mcAnswer('How do you say "I do not drink coffee"?', 'コーヒーを のみません。', ['コーヒーを のみます。', 'コーヒーが のみです。'], 1),
      ex.mcAnswer('Which verb means "watch, see"?', 'みます', ['よみます', 'いきます'], 2),
      ex.tiles('I drink tea.', ['おちゃを', 'のみます。'], ['おちゃが', 'たべます。']),
      ex.errorSpotting(['わたしは', 'みずを', 'たべます。'], 2, 'のみます。', 'You drink water: みずを のみます.'),
      ex.typeAnswer('Write "I eat rice." (kana or romaji)', ['ごはんを たべます', 'gohan o tabemasu', 'gohan wo tabemasu', 'ご飯を食べます', 'ごはんをたべます']),
      ex.dictation('テレビを みます。', ['テレビを みます。', 'terebi o mimasu', 'テレビを見ます']),
      ex.speakSentence('まいにち ほんを よみます。', { display: 'まいにち ほんを よみます。', translation: 'I read a book every day.', acceptAlso: ['毎日本を読みます'] }),
    ]),
  ]);
}

function questions(adult: boolean): UnitDraft {
  return unit({ title: 'Asking questions', description: 'Add か to ask, and use なん, どこ, だれ and いつ.', objectives: ['Ask yes or no questions with か', 'Ask what, where, who and when'], skills: ['grammar', 'speaking'], imageId: 'book' }, [
    lesson({ title: 'これは なんですか', objectives: ['Ask questions with か', 'Use question words'], skill: 'grammar', words: ['なん', 'どこ', 'だれ', 'いつ', 'これ'] }, [
      ex.grammarNote('Questions', `To ask a question, add **か** at the end. The word order does not change.\n\n- **がくせいですか。** Are you a student? **はい、そうです。** Yes, I am.\n- **これは なんですか。** What is this? **これは ほんです。** This is a book.\n- **トイレは どこですか。** Where is the toilet?\n- **あの ひとは だれですか。** Who is that person?\n- **テストは いつですか。** When is the test?\n\n**これ** is this (near me), **それ** that (near you), **あれ** that (over there).${adult ? '\n\n**すみません** (excuse me) is the polite way to start any question to a stranger.' : ''}`),
      ex.cloze('これは なん___ か。', 'です', ['です', 'が', 'を'], 'What is this?'),
      ex.mcAnswer('"トイレは どこですか" means...', 'Where is the toilet?', ['What is the toilet?', 'When is the toilet?'], 0),
      ex.mcAnswer('Which word means "who"?', 'だれ', ['どこ', 'いつ'], 1),
      ex.mcAnswer('How do you say "Are you a teacher?"', 'せんせいですか。', ['せんせいです。', 'せんせいは だれ。'], 2),
      ex.mcAnswer('"それ" means...', 'that (near you)', ['this (near me)', 'where'], 0),
      ex.tiles('When is the test?', ['テストは', 'いつですか。'], ['どこですか。', 'テストを']),
      ex.conversation('At the station', [
        turn.npc('すみません、えきは どこですか。', 'Excuse me, where is the station?'),
        turn.user([['あそこです。', true, 'Right: "over there".'], ['えきです。', false, 'They know it is a station. Say where: あそこです.'], ['はい、げんきです。', false, 'That answers "how are you".']]),
        turn.npc('ありがとう ございます!', 'Thank you very much!'),
        turn.user([['どういたしまして。', true, 'Perfect: "you are welcome".'], ['さようなら、えき。', false, 'Try どういたしまして, "you are welcome".']]),
      ]),
      ex.typeAnswer('Write "What is this?" (kana or romaji)', ['これは なんですか', 'kore wa nan desu ka', 'korewa nandesuka', 'これは何ですか']),
      ex.dictation('トイレは どこですか。', ['トイレは どこですか。', 'toire wa doko desu ka']),
      ex.speakSentence('すみません、えきは どこですか。', { display: 'すみません、えきは どこですか。', translation: 'Excuse me, where is the station?', acceptAlso: ['すみません駅はどこですか', '駅はどこですか'] }),
    ]),
  ]);
}

function ordering(adult: boolean): UnitDraft {
  return unit({ title: adult ? 'In a café or shop' : 'Buying a snack', description: '___を ください, いくらですか, and numbers for prices.', objectives: ['Ask for something with ください', 'Ask the price'], skills: ['speaking', 'listening'], imageId: 'shop' }, [
    lesson({ title: '___を ください', objectives: ['Order food and drink', 'Ask how much it costs'], skill: 'speaking', words: ['ください', 'いくら', 'えん'] }, [
      ex.grammarNote('Please give me...', `- **コーヒーを ください。** A coffee, please.\n- **これを ください。** This one, please (pointing).\n- **いくらですか。** How much is it? **ごひゃく えんです。** It is 500 yen.\n- **ありがとう ございます。** Thank you very much.${adult ? '\n\n**___を おねがいします** is another polite way to order: **おみずを おねがいします**, water, please. Shops greet you with **いらっしゃいませ** (welcome): you do not need to answer it.' : '\n\nShops greet you with **いらっしゃいませ!** (welcome!). A nod is enough.'}\n\nUseful numbers: **ひゃく** 100, **にひゃく** 200, **さんびゃく** 300, **ごひゃく** 500, **せん** 1,000.`),
      ex.cloze('おちゃ___ ください。', 'を', ['を', 'が', 'は'], 'Green tea, please.'),
      ex.mcAnswer('How do you ask "How much is it?"', 'いくらですか。', ['なんですか。', 'どこですか。'], 0),
      ex.mcAnswer('"ごひゃく えんです" means...', 'It is 500 yen', ['It is 5 yen', 'It is 50 yen'], 1),
      ex.mcAnswer('A shop worker says "いらっしゃいませ!" What does it mean?', 'Welcome!', ['Goodbye!', 'How much?'], 2),
      ex.tiles('This one, please.', ['これを', 'ください。'], ['それが', 'いくら']),
      ex.listening([{ speaker: 'てんいん', text: 'いらっしゃいませ!' }, { speaker: 'ミナ', text: 'ケーキを ください。いくらですか。' }, { speaker: 'てんいん', text: 'さんびゃく えんです。' }], [q('What does Mina buy?', 'a cake', ['a coffee', 'bread']), q('How much is it?', '300 yen', ['100 yen', '500 yen'], 2)]),
      ex.typeAnswer('Write "Water, please." (kana or romaji)', ['みずを ください', 'mizu o kudasai', 'mizu wo kudasai', '水をください', 'おみずを ください', 'omizu o kudasai', 'おみずを おねがいします', 'omizu o onegaishimasu']),
      ex.dictation('いくらですか。', ['いくらですか。', 'ikura desu ka']),
      ex.speakSentence('コーヒーを ください。', { display: 'コーヒーを ください。', translation: 'A coffee, please.', acceptAlso: ['コーヒーを下さい', 'コーヒーをください'] }),
      ex.conversation(adult ? 'At a café' : 'At the shop', [
        turn.npc('いらっしゃいませ!', 'Welcome!'),
        turn.user([['おちゃを ください。', true, 'Nice and polite.'], ['おちゃが すきです。', false, 'That says you like tea. Ask for it with ください.'], ['いらっしゃいませ!', false, 'That is what the shop says. Ask for something.']]),
        turn.npc('はい。ひゃく ごじゅう えんです。', 'Sure. That is 150 yen.'),
        turn.user([['ありがとう ございます。', true, 'Great.'], ['いくらですか。', false, 'They just told you: 150 yen.']]),
      ]),
    ]),
  ]);
}

function hobbies(): UnitDraft {
  return unit({ title: 'Free time', description: 'Talk about hobbies and what you do after school.', objectives: ['Say your hobby', 'Say what you do at the weekend'], skills: ['speaking', 'vocabulary'], imageId: 'guitar' }, [
    lesson({ title: 'しゅみは ... です', objectives: ['Talk about hobbies'], skill: 'speaking', words: ['しゅみ', 'サッカー', 'ゲーム', 'おんがく'] }, [
      ex.grammarNote('Hobbies', '- **しゅみは なんですか。** What is your hobby?\n- **しゅみは サッカーです。** My hobby is football.\n- **しゅうまつ、ゲームを します。** At the weekend I play games. **します** means "do".\n- **ギターを ひきます。** I play the guitar. **おんがくを ききます。** I listen to music.\n\nMany hobby words are borrowed and written in katakana: **サッカー**, **テニス**, **ゲーム**, **ダンス**.'),
      ex.cloze('しゅみは ___ です。', 'テニス', ['テニス', 'たべます', 'ください'], 'My hobby is tennis.'),
      ex.mcAnswer('"しゅうまつ、ゲームを します" means...', 'At the weekend I play games', ['I buy games every day', 'I do not like games'], 0),
      ex.mcAnswer('Which verb goes with music? おんがくを ...', 'ききます', ['たべます', 'ひきます'], 1),
      ex.tiles('My hobby is dance.', ['しゅみは', 'ダンスです。'], ['ダンスを', 'します。']),
      ex.mcAnswer('How do you ask "What is your hobby?"', 'しゅみは なんですか。', ['しゅみは どこですか。', 'なにを ください。'], 2),
      ex.typeAnswer('Write "My hobby is football." (kana or romaji)', ['しゅみは サッカーです', 'shumi wa sakkaa desu', 'shumi wa sakka desu', '趣味はサッカーです']),
      ex.dictation('ギターを ひきます。', ['ギターを ひきます。', 'gitaa o hikimasu', 'ギターを弾きます']),
      ex.speakSentence('しゅみは おんがくです。', { display: 'しゅみは おんがくです。', translation: 'My hobby is music.', acceptAlso: ['趣味は音楽です'] }),
    ]),
  ]);
}

function directions(): UnitDraft {
  return unit({ title: 'Finding your way', description: 'Ask where things are and follow simple directions.', objectives: ['Ask where a place is', 'Understand right, left and straight on'], skills: ['listening', 'speaking'], imageId: 'map_pin' }, [
    lesson({ title: 'みぎ、ひだり、まっすぐ', objectives: ['Ask the way', 'Follow directions'], skill: 'listening', words: ['みぎ', 'ひだり', 'まっすぐ', 'えき'] }, [
      ex.grammarNote('Asking the way', '- **すみません、えきは どこですか。** Excuse me, where is the station?\n- **まっすぐ いって ください。** Go straight on, please.\n- **みぎに まがって ください。** Turn right, please. **ひだり** is left.\n- **ちかいです。** It is near. **とおいです。** It is far.\n- **あそこです。** It is over there.'),
      ex.mcAnswer('"みぎに まがって ください" means...', 'Turn right, please', ['Turn left, please', 'Go straight on, please'], 0),
      ex.mcAnswer('Which word means "left"?', 'ひだり', ['みぎ', 'まっすぐ'], 1),
      ex.cloze('___ いって ください。', 'まっすぐ', ['まっすぐ', 'どこ', 'えき'], 'Go straight on, please.'),
      ex.mcAnswer('How do you say "It is near"?', 'ちかいです。', ['とおいです。', 'あそこです。'], 2),
      ex.listening([{ speaker: 'あなた', text: 'すみません、ホテルは どこですか。' }, { speaker: 'おとこのひと', text: 'まっすぐ いって、ひだりに まがって ください。ちかいですよ。' }], [q('Where does the person want to go?', 'the hotel', ['the station', 'the airport']), q('Which way after going straight?', 'left', ['right', 'back'], 1), q('Is it far?', 'No, it is near', ['Yes, very far', 'They do not know'], 0)]),
      ex.typeAnswer('Write "Where is the station?" (kana or romaji)', ['えきは どこですか', 'eki wa doko desu ka', '駅はどこですか']),
      ex.dictation('ひだりに まがって ください。', ['ひだりに まがって ください。', 'hidari ni magatte kudasai', '左に曲がってください']),
      ex.speakSentence('すみません、ホテルは どこですか。', { display: 'すみません、ホテルは どこですか。', translation: 'Excuse me, where is the hotel?', acceptAlso: ['すみませんホテルはどこですか'] }),
    ]),
  ]);
}

function time(): UnitDraft {
  return unit({ title: 'The time', description: 'Ask and tell the time.', objectives: ['Ask the time', 'Say the time'], skills: ['listening', 'speaking'], imageId: 'clock' }, [
    lesson({ title: 'いま なんじですか', objectives: ['Ask and tell the time'], skill: 'listening', words: ['なんじ', 'じ', 'はん', 'いま'] }, [
      ex.grammarNote('Telling the time', '- **いま なんじですか。** What time is it now?\n- **さんじです。** It is three o\'clock. Add **じ** (o\'clock) to the number.\n- **さんじはんです。** It is half past three. **はん** means half.\n- Watch out: 4 o\'clock is **よじ**, 7 is **しちじ** and 9 is **くじ**.\n- **ごぜん** is a.m. and **ごご** is p.m.: **ごご にじ**, 2 p.m.'),
      ex.mcAnswer('"いま なんじですか" means...', 'What time is it now?', ['Where are you now?', 'Who is it now?'], 0),
      ex.mcAnswer('How do you say "four o\'clock"?', 'よじ', ['よんじ', 'しじ'], 1),
      ex.mcAnswer('"ろくじはん" is...', '6:30', ['6:00', '6:15'], 2),
      ex.cloze('いま くじ___ です。', 'はん', ['はん', 'さい', 'えん'], 'It is half past nine.'),
      ex.listening([{ speaker: 'ユミ', text: 'すみません、いま なんじですか。' }, { speaker: 'たかし', text: 'ごご にじはんです。' }], [q('What time is it?', '2:30 p.m.', ['2:00 p.m.', '12:30 p.m.'])]),
      ex.typeAnswer('Write "It is three o\'clock." (kana or romaji)', ['さんじです', 'sanji desu', 'san ji desu', '三時です']),
      ex.dictation('しちじです。', ['しちじです。', 'shichiji desu', '七時です']),
      ex.speakSentence('いま なんじですか。', { display: 'いま なんじですか。', translation: 'What time is it now?', acceptAlso: ['今何時ですか'] }),
    ]),
  ]);
}

export function proSentenceUnits(adult: boolean): UnitDraft[] {
  const shared = [introductions(adult), being(adult), likesAndNo(adult), verbs(adult), questions(adult)];
  return adult ? [...shared, ordering(true), directions(), time()] : [...shared, hobbies(), ordering(false)];
}

// ------------------------------------------------------------------ kids

function kidsHello(): UnitDraft {
  return unit({ title: 'こんにちは!', description: 'Say hello, thank you, bye-bye and your name.', objectives: ['Say こんにちは and バイバイ', 'Say your name'], skills: ['speaking', 'listening'], imageId: 'kid' }, [
    lesson({ title: 'こんにちは、バイバイ', objectives: ['Say hello, thank you and bye-bye'], skill: 'speaking', words: ['こんにちは', 'ありがとう', 'バイバイ'] }, [
      withImage(ex.grammarNote('Hello!', '**こんにちは!** means hello. Give a little bow!\n\n**ありがとう!** means thank you.\n\n**バイバイ!** means bye-bye.'), 'kid'),
      ex.soundPick('こんにちは', ['こんにちは', 'バイバイ', 'ありがとう'], 'Which word do you hear?'),
      ex.soundPick('ありがとう', ['バイバイ', 'ありがとう', 'こんにちは'], 'Which word do you hear?'),
      ex.soundPick('バイバイ', ['ありがとう', 'こんにちは', 'バイバイ'], 'Which word do you hear?'),
      ex.speakWord('こんにちは', { display: 'こんにちは!', imageId: 'kid', acceptAlso: ['konnichiwa', '今日は'] }),
      ex.speakWord('ありがとう', { display: 'ありがとう!', imageId: 'heart', acceptAlso: ['arigatou', 'arigato', '有難う'] }),
      ex.speakWord('バイバイ', { display: 'バイバイ!', acceptAlso: ['baibai', 'bye bye', 'ばいばい'] }),
    ]),
    lesson({ title: 'わたしは ...', objectives: ['Say your name'], skill: 'speaking', words: ['わたし', 'ぼく'] }, [
      withImage(ex.grammarNote('My name', '**わたしは ユイです。** I am Yui.\n\nBoys often say **ぼく** for "I": **ぼくは ケンです。**\n\n**おなまえは?** What is your name?'), 'boy'),
      ex.soundPick('わたしは ハナです。', ['わたしは ハナです。', 'わたしは ユキです。', 'わたしは ミナです。'], 'Who is it?'),
      withImage(ex.mcAnswer('The girl says her name. What does she say?', 'わたしは エマです。', ['バイバイ、エマ。', 'ありがとう、エマ。'], 0), 'girl'),
      ex.speakSentence('わたしは ユイです。', { display: 'わたしは ユイです。', acceptAlso: ['私はユイです', 'ぼくはユイです'] }),
      ex.speakSentence('おなまえは?', { display: 'おなまえは?', audioFirst: true, acceptAlso: ['お名前は'] }),
      ex.conversation('Hello, friend!', [
        turn.npc('こんにちは! わたしは さくらです。', "Hello! I'm Sakura."),
        turn.user([['こんにちは、さくらちゃん! わたしは サムです。', true, 'Super!'], ['バイバイ!', false, 'That means bye-bye.']]),
        turn.npc('バイバイ、サムくん!', 'Bye, Sam!'),
        turn.user([['バイバイ!', true, 'Well done!'], ['こんにちは!', false, 'Sakura is leaving. Say bye-bye.']]),
      ]),
    ]),
  ]);
}

function kidsKore(): UnitDraft {
  const items: Array<[string, string]> = [['ねこ', 'cat'], ['りんご', 'apple'], ['いぬ', 'dog'], ['はな', 'flower'], ['いえ', 'house'], ['さかな', 'fish']];
  const words = items.map(([w]) => w);
  const ex1: ExerciseDraft[] = [withImage(ex.grammarNote('これは ...', '**これは ねこです!** This is a cat.\n\n**これは りんごです!** This is an apple.\n\nSay **これは** (this), the word, and **です** at the end.'), 'cat')];
  items.forEach(([w, img], i) => ex1.push(withImage(ex.cloze('これは ___ です。', w, [w, ...words.filter((x) => x !== w).slice(i % 3, (i % 3) + 2)]), img)));
  ex1.push(ex.speakSentence('これは ねこです。', { display: 'これは ねこです!', imageId: 'cat', acceptAlso: ['これは猫です', 'kore wa neko desu'] }));
  const ex2: ExerciseDraft[] = items.map(([w, img], i) => ex.listenTap(`これは ${w}です。`, img, items.filter((x) => x[1] !== img).map((x) => x[1]).slice(i % 3, (i % 3) + 2), i % 3));
  ex2.push(ex.speakSentence('これは はなです。', { display: 'これは はなです!', imageId: 'flower', acceptAlso: ['これは花です', 'kore wa hana desu'] }));
  return unit({ title: 'これは なに?', description: 'Say what things are with これは ... です.', objectives: ['Say これは ... です', 'Find the picture you hear'], skills: ['speaking', 'listening'], imageId: 'cat' }, [
    lesson({ title: 'これは ねこです!', objectives: ['Say これは ... です'], skill: 'vocabulary', words: ['これ'] }, ex1),
    lesson({ title: 'What is it?', objectives: ['Listen and find the picture'], skill: 'listening' }, ex2),
  ]);
}

function kidsSuki(): UnitDraft {
  return unit({ title: 'だいすき!', description: 'Say what you like to eat.', objectives: ['Say ... が すき', 'Understand what friends like'], skills: ['speaking', 'listening'], imageId: 'apple' }, [
    lesson({ title: 'りんごが すき!', objectives: ['Say what you like'], skill: 'speaking', words: ['すき', 'だいすき'] }, [
      withImage(ex.grammarNote('I like', '**... が すき!** means *I like...*\n\n**りんごが すき!** I like apples.\n\n**バナナが だいすき!** I love bananas!'), 'heart'),
      ex.listenTap('りんごが すき!', 'apple', ['banana', 'grapes'], 0),
      ex.listenTap('バナナが すき!', 'banana', ['milk', 'apple'], 1),
      ex.listenTap('ぶどうが すき!', 'grapes', ['apple', 'cake'], 2),
      ex.listenTap('ぎゅうにゅうが すき!', 'milk', ['water', 'egg'], 1),
      withImage(ex.mcAnswer('Tom likes bananas. He says...', 'バナナが すき!', ['バナナ、バイバイ!', 'これは ねこです。'], 0), 'banana'),
      ex.speakSentence('りんごが だいすき!', { display: 'りんごが だいすき!', imageId: 'apple', acceptAlso: ['りんごが大好き', 'ringo ga daisuki'] }),
      ex.speakSentence('ケーキが すき!', { display: 'ケーキが すき!', imageId: 'cake', acceptAlso: ['ケーキが好き', 'keeki ga suki'] }),
    ]),
  ]);
}

function kidsGenki(): UnitDraft {
  return unit({ title: 'げんき?', description: 'Say how you feel.', objectives: ['Ask げんき?', 'Say how you feel'], skills: ['speaking', 'listening'], imageId: 'happy' }, [
    lesson({ title: 'げんき!', objectives: ['Say how you feel'], skill: 'speaking', words: ['げんき', 'うれしい', 'かなしい'] }, [
      withImage(ex.grammarNote('How are you?', '**げんき?** How are you?\n\n**うん、げんき!** Yes, I\'m fine!\n\n**うれしい!** I\'m happy!\n\n**かなしい。** I\'m sad.'), 'happy'),
      ex.listenTap('うれしい!', 'happy', ['sad', 'angry'], 0),
      ex.listenTap('かなしい。', 'sad', ['happy', 'angry'], 1),
      ex.soundPick('うん、げんき!', ['うん、げんき!', 'バイバイ!', 'ありがとう!'], 'What do you hear?'),
      withImage(ex.mcAnswer('Your friend is sad. Which word?', 'かなしい', ['うれしい', 'こんにちは'], 2), 'sad'),
      ex.conversation('げんき?', [
        turn.npc('こんにちは! げんき?', 'Hi! How are you?'),
        turn.user([['うん、げんき! ありがとう!', true, 'Super!'], ['わたしは げんきです さん。', false, 'Try: うん、げんき!']]),
      ]),
      ex.speakSentence('うん、げんき!', { display: 'うん、げんき!', imageId: 'happy', acceptAlso: ['うん元気', 'un genki', 'げんき'] }),
      ex.speakWord('うれしい', { display: 'うれしい!', imageId: 'happy', acceptAlso: ['ureshii', '嬉しい'] }),
    ]),
  ]);
}

export function kidsSentenceUnits(): UnitDraft[] {
  return [kidsHello(), kidsKore(), kidsSuki(), kidsGenki()];
}
