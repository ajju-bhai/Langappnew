import type { ExerciseDraft } from '../../types';
import { ex, lesson, question, turn, unit, type UnitDraft } from '../en/builders';
import { withImage } from '../en/kids/helpers';

/**
 * First conversations and first grammar. Teens use "तुम" with friends; adults learn "आप" first because they need it
 * with strangers, elders, at work and when travelling. Kids get short sentences with pictures in `kidsSentenceUnits`.
 * Typed answers accept Devanagari and the common English-letter spellings.
 */

const q = (prompt: string, answer: string, distractors: string[], pos = 0) => question(prompt, answer, distractors, pos);

// ------------------------------------------------------------------ teens and adults

function introductions(adult: boolean): UnitDraft {
  const askName = adult ? 'आपका नाम क्या है?' : 'तुम्हारा नाम क्या है?';
  const askHow = adult ? 'आप कैसे हैं?' : 'तुम कैसे हो?';
  return unit({ title: 'Introduce yourself', description: 'Say hello, give your name and age, and ask how someone is.', objectives: ['Say your name', 'Say your age', 'Ask how someone is'], skills: ['speaking', 'listening', 'vocabulary'], imageId: 'heart' }, [
    lesson({ title: 'मेरा नाम ... है', objectives: ['Say and ask names'], skill: 'speaking', words: ['नमस्ते', 'नाम'] }, [
      ex.grammarNote('Saying your name', `- **नमस्ते!** Hello (and goodbye), said with your palms together.\n- **मेरा नाम रिया है।** My name is Riya.\n- **${askName}** What is your name?\n- **${adult ? 'आपसे मिलकर ख़ुशी हुई।' : 'तुमसे मिलकर अच्छा लगा।'}** Nice to meet you.\n\nHindi puts the verb at the end: *my name Riya is*. The **।** (danda) is the Hindi full stop.\n\n${adult ? 'Use **आप** (you, polite) with people you do not know, elders and at work. **तुम** is for friends and family.' : 'Use **तुम** with friends. Use **आप** with teachers, elders and people you do not know.'}`),
      ex.mcAnswer('How do you say "My name is Tom"?', 'मेरा नाम टॉम है।', ['मैं नाम टॉम है।', 'तुम्हारा नाम टॉम है।'], 0),
      ex.cloze('मेरा ___ सोफ़िया है।', 'नाम', ['नाम', 'काम', 'घर'], 'My name is Sofia.'),
      ex.mcAnswer(`What does "${askName}" mean?`, 'What is your name?', ['How are you?', 'Where are you from?'], 1),
      ex.tiles('My name is Arjun.', ['मेरा', 'नाम', 'अर्जुन', 'है।'], ['मेरी', 'हूँ']),
      ex.soundPick('नमस्ते', ['नमस्ते', 'नमक', 'नमन'], 'Which word do you hear?'),
      ex.typeAnswer('Write "hello" in Hindi (Devanagari or English letters).', ['नमस्ते', 'namaste', 'namaskar']),
      ex.dictation('मेरा नाम पूजा है।', ['मेरा नाम पूजा है।', 'mera naam pooja hai', 'mera naam puja hai', 'mera nam puja hai']),
      ex.speakSentence('नमस्ते, मेरा नाम अनु है।', { display: 'नमस्ते, मेरा नाम अनु है।', translation: 'Hello, my name is Anu.', acceptAlso: ['namaste mera naam anu hai'] }),
      ex.speakSentence(askName, { display: askName, translation: 'What is your name?', audioFirst: true }),
    ]),
    lesson({ title: 'Age and how you are', objectives: ['Say your age', 'Ask how someone is'], skill: 'speaking', words: ['साल', 'ठीक'] }, [
      ex.grammarNote('Age and how you are', `Some words change with who is speaking:\n\n- **मैं सोलह साल का हूँ।** I am sixteen (said by a boy or man).\n- **मैं सोलह साल की हूँ।** I am sixteen (said by a girl or woman).\n- **${askHow}** How are you? ${adult ? '(To a woman: **आप कैसी हैं?**)' : '(To a girl: **तुम कैसी हो?**)'}\n- **मैं ठीक हूँ, धन्यवाद।** I am fine, thank you.\n- **${adult ? 'और आप?' : 'और तुम?'}** And you?`),
      ex.mcAnswer('A boy says "I am ten". Which is right?', 'मैं दस साल का हूँ।', ['मैं दस साल की हूँ।', 'मैं दस हूँ साल।'], 2),
      ex.cloze('मैं पंद्रह साल ___ हूँ। (a girl)', 'की', ['का', 'की', 'के'], 'I am fifteen.'),
      ex.errorSpotting('मैं ठीक है।', 2, 'हूँ', 'With मैं (I), the verb is हूँ: मैं ठीक हूँ।'),
      ex.mcAnswer(`Someone asks "${askHow}". What is a good answer?`, 'मैं ठीक हूँ, धन्यवाद।', ['मेरा नाम सैम है।', 'मैं बारह साल का हूँ।'], 0),
      ex.tiles('I am twelve years old. (a boy)', ['मैं', 'बारह', 'साल', 'का', 'हूँ।'], ['की', 'है']),
      ex.listening([{ speaker: 'रोहन', text: 'नमस्ते! मेरा नाम रोहन है। मैं चौदह साल का हूँ।' }, { speaker: 'मीरा', text: 'नमस्ते रोहन! मेरा नाम मीरा है। मैं पंद्रह साल की हूँ।' }], [q('How old is Rohan?', '14', ['15', '4']), q('What is the girl called?', 'Meera', ['Rohan', 'Anu'], 1)]),
      ex.dictation('मैं ठीक हूँ।', ['मैं ठीक हूँ।', 'main theek hoon', 'main thik hun', 'main theek hun', 'mai theek hoon']),
      ex.speakSentence('मैं बीस साल का हूँ।', { display: 'मैं बीस साल का हूँ।', translation: 'I am twenty.', acceptAlso: ['मैं बीस साल की हूँ।', 'main bees saal ka hoon'] }),
      ex.conversation(adult ? 'Meeting a colleague' : 'Meeting a new friend', [
        turn.npc(adult ? 'नमस्ते! मेरा नाम प्रिया है। आपका नाम क्या है?' : 'हाय! मेरा नाम कबीर है। तुम्हारा नाम क्या है?', adult ? 'Hello! My name is Priya. What is your name?' : "Hi! I'm Kabir. What's your name?"),
        turn.user([['मेरा नाम सैम है।', true, 'Perfect.'], ['मैं सैम का हूँ।', false, 'Say मेरा नाम ... है for your name.'], ['अलविदा!', false, 'That means goodbye.']]),
        turn.npc(adult ? 'आपसे मिलकर ख़ुशी हुई। आप कैसे हैं?' : 'तुमसे मिलकर अच्छा लगा। तुम कैसे हो?', 'Nice to meet you. How are you?'),
        turn.user([['मैं ठीक हूँ, धन्यवाद।', true, 'Great answer.'], ['मैं सोलह हूँ।', false, 'They asked how you are.'], ['हाँ, नहीं।', false, 'Try मैं ठीक हूँ.']]),
      ]),
    ]),
  ]);
}

function hona(adult: boolean): UnitDraft {
  return unit({ title: 'होना: to be', description: 'मैं हूँ, तुम हो, वह है... and saying where you are from.', objectives: ['Use every form of होना', 'Say where you are from', 'Make adjectives agree'], skills: ['grammar', 'speaking'], imageId: 'boy' }, [
    lesson({ title: 'मैं हूँ, तुम हो, वह है', objectives: ['Learn the forms of होना'], skill: 'grammar', words: ['हूँ', 'है', 'हैं'] }, [
      ex.grammarNote('होना (to be)', '- **मैं हूँ** I am\n- **तुम हो** you are (friend)\n- **आप हैं** you are (polite)\n- **यह / वह है** he, she or it is (यह for someone near, वह for someone further away)\n- **हम हैं** we are\n- **वे हैं** they are\n\nThe verb comes last: **मैं छात्र हूँ।** I am a student.'),
      ex.cloze('मैं छात्र ___।', 'हूँ', ['हूँ', 'है', 'हो'], 'I am a student.'),
      ex.cloze('तुम कहाँ ___?', 'हो', ['हो', 'हूँ', 'हैं'], 'Where are you?'),
      ex.cloze('वह डॉक्टर ___।', 'है', ['हैं', 'है', 'हो'], 'She is a doctor.'),
      ex.cloze('हम भारत में ___।', 'हैं', ['हैं', 'है', 'हूँ'], 'We are in India.'),
      ex.cloze('आप बहुत अच्छे ___।', 'हैं', ['हो', 'है', 'हैं'], 'You are very kind.'),
      ex.cloze('वे दिल्ली में ___।', 'हैं', ['है', 'हैं', 'हूँ'], 'They are in Delhi.'),
      ex.mcAnswer('Which form goes with "हम" (we)?', 'हैं', ['हूँ', 'हो'], 0),
      ex.tiles('We are friends.', ['हम', 'दोस्त', 'हैं।'], ['है', 'हूँ']),
      ex.speakSentence('मैं ख़ुश हूँ।', { display: 'मैं ख़ुश हूँ।', translation: 'I am happy.', acceptAlso: ['main khush hoon'] }),
    ]),
    lesson({ title: 'Where I am from', objectives: ['Say where you are from', 'Make adjectives agree'], skill: 'speaking', words: ['से', 'अच्छा', 'अच्छी'] }, [
      ex.grammarNote('From, and words that change', `- **मैं भारत से हूँ।** I am from India. (**से** = from, after the place)\n- **वह लंदन से है।** She is from London.\n- Adjectives ending in **-ा** change: **अच्छा लड़का** (a good boy), **अच्छी लड़की** (a good girl), **अच्छे लोग** (good people).\n- No word for "a" before a job: **मैं ${adult ? 'इंजीनियर' : 'छात्र'} हूँ।** I am ${adult ? 'an engineer' : 'a student'}.`),
      ex.mcAnswer('How do you say "I am from India"?', 'मैं भारत से हूँ।', ['मैं भारत हूँ से।', 'मैं भारत में है।'], 1),
      ex.cloze('वह ___ लड़की है।', 'अच्छी', ['अच्छा', 'अच्छी', 'अच्छे'], 'She is a good girl.'),
      ex.cloze('यह ___ घर है।', 'बड़ा', ['बड़ा', 'बड़ी', 'बड़े'], 'This is a big house.'),
      ex.errorSpotting('वह अच्छा लड़की है।', 1, 'अच्छी', 'लड़की is feminine, so अच्छा becomes अच्छी.'),
      ex.typeAnswer('Write "I am from Delhi."', ['मैं दिल्ली से हूँ', 'main dilli se hoon', 'main delhi se hoon', 'main dilli se hun', 'main delhi se hun']),
      ex.reading('नई कक्षा', 'नमस्ते! मेरा नाम रवि है। मैं चेन्नई से हूँ। मैं दिल्ली में छात्र हूँ। मेरी दोस्त सारा है। वह लंदन से है।', [q('Where is Ravi from?', 'Chennai', ['Delhi', 'London']), q('Where is Sara from?', 'London', ['Chennai', 'Delhi'], 2), q('What does Ravi do?', 'He is a student', ['He is a teacher', 'He is a doctor'], 1)]),
      ex.dictation('वह भारत से है।', ['वह भारत से है।', 'vah bhaarat se hai', 'vah bharat se hai', 'woh bharat se hai', 'wo bharat se hai']),
      ex.speakSentence('मैं मुंबई से हूँ।', { display: 'मैं मुंबई से हूँ।', translation: 'I am from Mumbai.', acceptAlso: ['main mumbai se hoon'] }),
    ]),
  ]);
}

function having(adult: boolean): UnitDraft {
  const yourBook = adult ? 'आपकी' : 'तुम्हारी';
  return unit({ title: 'My and I have', description: 'मेरा, मेरी, मेरे, and मेरे पास ... है for things you have.', objectives: ['Choose मेरा, मेरी or मेरे', 'Say what you have'], skills: ['grammar', 'speaking'], imageId: 'gift' }, [
    lesson({ title: 'मेरा, मेरी, मेरे', objectives: ['Make "my" agree with the noun'], skill: 'grammar', words: ['मेरा', 'मेरी', 'मेरे'] }, [
      ex.grammarNote('My, your, his', `"My" agrees with the **thing**, not with the owner:\n\n- **मेरा भाई** my brother (masculine)\n- **मेरी बहन** my sister (feminine)\n- **मेरे दोस्त** my friends (plural)\n\nThe same goes for **तुम्हारा / तुम्हारी**, **आपका / आपकी** (your) and **उसका / उसकी** (his or her). So **उसकी किताब** is "his book" or "her book": किताब is feminine.`),
      ex.cloze('___ भाई डॉक्टर है।', 'मेरा', ['मेरा', 'मेरी', 'मेरे'], 'My brother is a doctor.'),
      ex.cloze('___ बहन छोटी है।', 'मेरी', ['मेरा', 'मेरी', 'मेरे'], 'My sister is little.'),
      ex.cloze(`क्या यह ___ किताब है?`, yourBook, adult ? ['आपका', 'आपकी', 'आपके'] : ['तुम्हारा', 'तुम्हारी', 'तुम्हारे'], 'Is this your book?'),
      ex.cloze('उसका ___ बड़ा है।', 'घर', ['घर', 'गाड़ी', 'किताब'], 'His house is big.'),
      ex.mcAnswer('"मेरी" goes before...', 'feminine nouns', ['masculine nouns', 'verbs'], 0),
      ex.mcAnswer('Which is right?', 'मेरी किताब', ['मेरा किताब', 'मेरे किताब'], 1),
      ex.tiles('My sister is a teacher.', ['मेरी', 'बहन', 'अध्यापिका', 'है।'], ['मेरा', 'हूँ']),
      ex.typeAnswer('Write "my dog" in Hindi.', ['मेरा कुत्ता', 'mera kutta']),
      ex.speakSentence('यह मेरा घर है।', { display: 'यह मेरा घर है।', translation: 'This is my house.', imageId: 'house', acceptAlso: ['yah mera ghar hai', 'ye mera ghar hai'] }),
    ]),
    lesson({ title: 'मेरे पास ... है', objectives: ['Say what you have and do not have'], skill: 'speaking', words: ['मेरे पास'] }, [
      ex.grammarNote('Saying "I have"', `Hindi has no verb "to have" for things. It says **near me is**:\n\n- **मेरे पास एक कुत्ता है।** I have a dog.\n- **${adult ? 'क्या आपके पास' : 'क्या तुम्हारे पास'} कलम है?** Do you have a pen?\n- **मेरे पास गाड़ी नहीं है।** I don't have a car.\n\nFor family, use मेरे with no पास: **मेरे दो भाई हैं।** I have two brothers.`),
      ex.mcAnswer('How do you say "I have a cat"?', 'मेरे पास एक बिल्ली है।', ['मैं एक बिल्ली हूँ।', 'मेरा एक बिल्ली है।'], 0),
      ex.cloze('मेरे ___ एक फ़ोन है।', 'पास', ['पास', 'साथ', 'नाम'], 'I have a phone.'),
      ex.cloze('क्या तुम्हारे पास कलम ___?', 'है', ['है', 'हो', 'हूँ'], 'Do you have a pen?'),
      ex.cloze('मेरे पास गाड़ी ___ है।', 'नहीं', ['नहीं', 'मत', 'ना'], "I don't have a car."),
      ex.errorSpotting('मैं पास एक साइकिल है।', 0, 'मेरे', 'Say मेरे पास (near me): मेरे पास एक साइकिल है।'),
      ex.soundPick('मेरे पास', ['मेरे पास', 'मेरा पास', 'मेरी पास'], 'Which do you hear?'),
      ex.tiles('I have a book.', ['मेरे', 'पास', 'एक', 'किताब', 'है।'], ['मैं', 'हूँ']),
      ex.listening([{ speaker: 'अनु', text: 'मेरे पास एक बिल्ली है। उसका नाम मिनी है। मेरे पास कुत्ता नहीं है।' }], [q('What pet does Anu have?', 'a cat', ['a dog', 'a fish']), q("What is the cat's name?", 'Mini', ['Anu', 'Moti'], 1)]),
      ex.dictation('मेरे पास दो कलम हैं।', ['मेरे पास दो कलम हैं।', 'mere paas do kalam hain', 'mere pas do kalam hain', 'mere paas do kalam hai']),
      ex.speakSentence('मेरे पास एक कुत्ता है।', { display: 'मेरे पास एक कुत्ता है।', translation: 'I have a dog.', imageId: 'dog', acceptAlso: ['mere paas ek kutta hai'] }),
    ]),
  ]);
}

function likesAndNo(adult: boolean): UnitDraft {
  return unit({ title: 'Likes and saying no', description: 'मुझे ... पसंद है, नहीं and मत.', objectives: ['Say what you like', 'Make a sentence negative'], skills: ['grammar', 'speaking'], imageId: 'heart' }, [
    lesson({ title: 'मुझे पसंद है', objectives: ['Talk about likes and dislikes'], skill: 'vocabulary', words: ['मुझे', 'पसंद'] }, [
      ex.grammarNote('Likes', `To say you like something, Hindi says *to me it is liked*:\n\n- **मुझे चाय पसंद है।** I like tea.\n- **मुझे आम बहुत पसंद है।** I like mangoes a lot.\n- **${adult ? 'क्या आपको' : 'क्या तुम्हें'} क्रिकेट पसंद है?** Do you like cricket?\n- For more than one thing, है becomes **हैं**: **मुझे कुत्ते पसंद हैं।** I like dogs.`),
      ex.cloze('___ चाय पसंद है।', 'मुझे', ['मुझे', 'मैं', 'मेरा'], 'I like tea.'),
      ex.cloze('मुझे आम ___ है।', 'पसंद', ['पसंद', 'पास', 'नाम'], 'I like mangoes.'),
      ex.mcAnswer('"मुझे संगीत बहुत पसंद है" means...', 'I like music a lot', ['I play music', "I don't like music"], 0),
      ex.mcAnswer('How do you ask a friend "Do you like cricket?"', 'क्या तुम्हें क्रिकेट पसंद है?', ['तुम क्रिकेट पसंद हो?', 'क्या मुझे क्रिकेट पसंद है?'], 1),
      withImage(ex.mcAnswer('You love mangoes. You say...', 'मुझे आम बहुत पसंद है।', ['मुझे आम पसंद नहीं है।', 'मेरे पास आम है।'], 0), 'mango'),
      ex.tiles('I like dogs.', ['मुझे', 'कुत्ते', 'पसंद', 'हैं।'], ['मैं', 'हूँ']),
      ex.listening([{ speaker: 'करण', text: 'मुझे क्रिकेट बहुत पसंद है। मुझे संगीत भी पसंद है, पर मुझे करेला पसंद नहीं है!' }], [q('What does Karan like a lot?', 'cricket', ['music', 'bitter gourd']), q("What doesn't he like?", 'bitter gourd', ['cricket', 'music'], 2)]),
      ex.speakSentence('मुझे आम पसंद है।', { display: 'मुझे आम पसंद है।', translation: 'I like mangoes.', imageId: 'mango', acceptAlso: ['mujhe aam pasand hai'] }),
    ]),
    lesson({ title: 'नहीं and मत', objectives: ['Make sentences negative'], skill: 'grammar', words: ['नहीं', 'मत'] }, [
      ex.grammarNote('Saying no', "Put **नहीं** just before the verb:\n\n- *मैं थका हूँ।* → **मैं थका नहीं हूँ।** I'm not tired.\n- *मुझे चाय पसंद है।* → **मुझे चाय पसंद नहीं है।** I don't like tea.\n- In speech the last है or हूँ is often dropped: **मुझे चाय पसंद नहीं।**\n- To tell someone not to do something, use **मत**: **मत जाओ!** Don't go!"),
      ex.cloze('मैं भारतीय ___ हूँ।', 'नहीं', ['नहीं', 'मत', 'ना'], 'I am not Indian.'),
      ex.cloze('मुझे कॉफ़ी पसंद ___ है।', 'नहीं', ['नहीं', 'हाँ', 'मत'], "I don't like coffee."),
      ex.mcAnswer('Make it negative: "वह घर पर है।"', 'वह घर पर नहीं है।', ['नहीं वह घर पर है।', 'वह घर पर मत है।'], 0),
      ex.mcAnswer('"मत" is used for...', 'telling someone not to do something', ['saying you are not something', 'asking a question'], 1),
      ex.errorSpotting('मुझे चाय मत पसंद है।', 2, 'नहीं', "Use नहीं to say you don't like something. मत is for telling someone not to do something."),
      ex.tiles("I'm not tired.", ['मैं', 'थका', 'नहीं', 'हूँ।'], ['मत', 'है']),
      ex.typeAnswer("Write \"I don't like tea.\"", ['मुझे चाय पसंद नहीं है', 'मुझे चाय पसंद नहीं', 'mujhe chaay pasand nahin hai', 'mujhe chai pasand nahi hai', 'mujhe chai pasand nahin hai', 'mujhe chai pasand nahi']),
      ex.dictation('वह यहाँ नहीं है।', ['वह यहाँ नहीं है।', 'vah yahaan nahin hai', 'woh yahan nahi hai', 'vah yahan nahin hai', 'wo yahan nahi hai']),
      ex.speakSentence('मुझे समझ नहीं आया।', { display: 'मुझे समझ नहीं आया।', translation: "I didn't understand.", acceptAlso: ['mujhe samajh nahin aaya'] }),
    ]),
  ]);
}

function verbs(adult: boolean): UnitDraft {
  return unit({ title: 'Everyday verbs', description: 'मैं खाता हूँ, वह रहती है: the present tense for things you do.', objectives: ['Use the present tense', 'Say where you live and what you speak'], skills: ['grammar', 'speaking'], imageId: 'house' }, [
    lesson({ title: 'मैं बोलता हूँ', objectives: ['Learn the present pattern'], skill: 'grammar', words: ['बोलना', 'रहना', 'खाना'] }, [
      ex.grammarNote('The present pattern', "Take the verb, drop **-ना**, add **-ता** (man), **-ती** (woman) or **-ते** (plural, आप or तुम), then the right form of होना:\n\n- **बोलना** (to speak) → **मैं बोलता हूँ** (I speak, man), **मैं बोलती हूँ** (woman)\n- **वह रहता है / रहती है** he lives / she lives\n- **हम खाते हैं** we eat; **आप खाते हैं** you eat\n\nThe verb goes at the end: **मैं हिंदी बोलता हूँ।** I speak Hindi."),
      ex.cloze('मैं हिंदी ___ हूँ। (a man)', 'बोलता', ['बोलता', 'बोलती', 'बोलते'], 'I speak Hindi.'),
      ex.cloze('वह दिल्ली में ___ है। (a woman)', 'रहती', ['रहता', 'रहती', 'रहते'], 'She lives in Delhi.'),
      ex.cloze('हम चाय ___ हैं।', 'पीते', ['पीता', 'पीती', 'पीते'], 'We drink tea.'),
      ex.cloze('आप कहाँ ___ हैं?', 'रहते', ['रहता', 'रहते', 'रहती'], 'Where do you live?'),
      ex.cloze('वे अंग्रेज़ी ___ हैं।', 'बोलते', ['बोलते', 'बोलता', 'बोलती'], 'They speak English.'),
      ex.mcAnswer('A woman says "I eat rice". Which is right?', 'मैं चावल खाती हूँ।', ['मैं चावल खाता हूँ।', 'मैं चावल खाते हूँ।'], 0),
      ex.tiles('He reads a book.', ['वह', 'किताब', 'पढ़ता', 'है।'], ['पढ़ती', 'हूँ']),
      ex.typeAnswer('Write "We speak Hindi."', ['हम हिंदी बोलते हैं', 'ham hindi bolte hain', 'hum hindi bolte hain', 'hum hindi bolte hai']),
      ex.speakSentence('मैं मुंबई में रहता हूँ।', { display: 'मैं मुंबई में रहता हूँ।', translation: 'I live in Mumbai.', acceptAlso: ['मैं मुंबई में रहती हूँ।', 'main mumbai mein rehta hoon'] }),
    ]),
    lesson({ title: adult ? 'My day' : 'My week', objectives: ['Use the present tense for routines'], skill: 'reading', words: ['करना', 'सुनना', 'देखना', 'खेलना'] }, [
      ex.grammarNote('More verbs', '- **काम करना** to work\n- **पढ़ना** to read, to study\n- **सुनना** to listen\n- **देखना** to watch, to see\n- **खेलना** to play\n- **सुबह** in the morning, **शाम को** in the evening, **रोज़** every day'),
      ex.mcAnswer('"मैं टीवी देखता हूँ" means...', 'I watch TV', ['I listen to the TV', 'I play TV'], 0),
      ex.cloze('वह संगीत ___ है।', 'सुनता', ['सुनता', 'सुनते', 'सुनो'], 'He listens to music.'),
      ex.cloze('हम बहुत काम ___ हैं।', 'करते', ['करता', 'करते', 'करो'], 'We work a lot.'),
      adult
        ? ex.reading('एक दिन', 'मेरा नाम अमित है। मैं पुणे में एक दफ़्तर में काम करता हूँ। सुबह मैं रेडियो सुनता हूँ। शाम को मैं अपनी पत्नी के साथ फ़िल्म देखता हूँ। रविवार को हम टेनिस खेलते हैं।', [q('Where does Amit work?', 'In an office', ['In a shop', 'At home']), q('What do they do on Sundays?', 'They play tennis', ['They watch a film', 'They work'], 1)])
        : ex.reading('मेरा हफ़्ता', 'नमस्ते, मैं ज़ोया हूँ। मैं स्कूल में पढ़ती हूँ। बुधवार को मैं बास्केटबॉल खेलती हूँ। शाम को मैं संगीत सुनती हूँ और वीडियो देखती हूँ।', [q('When does Zoya play basketball?', 'On Wednesdays', ['On Saturdays', 'Every evening']), q('What does she do in the evening?', 'Listens to music and watches videos', ['Plays basketball', 'Studies'], 2)]),
      ex.errorSpotting('आप हिंदी बोलता हैं?', 2, 'बोलते', 'With आप, use the -ते form: आप हिंदी बोलते हैं?'),
      ex.dictation('तुम क्रिकेट खेलते हो?', ['तुम क्रिकेट खेलते हो?', 'tum cricket khelte ho', 'tum kriket khelte ho']),
      ex.speakSentence(adult ? 'मैं दफ़्तर में काम करता हूँ।' : 'मैं हिंदी सीखता हूँ।', { display: adult ? 'मैं दफ़्तर में काम करता हूँ।' : 'मैं हिंदी सीखता हूँ।', translation: adult ? 'I work in an office.' : 'I am learning Hindi.', acceptAlso: adult ? ['मैं दफ़्तर में काम करती हूँ।', 'main daftar mein kaam karta hoon'] : ['मैं हिंदी सीखती हूँ।', 'main hindi seekhta hoon'] }),
    ]),
  ]);
}

function questions(adult: boolean): UnitDraft {
  return unit({ title: 'Asking questions', description: 'क्या at the start, and the question words.', objectives: ['Ask yes/no questions', 'Use कहाँ, कब, कैसे, कितना, कौन'], skills: ['grammar', 'speaking'], imageId: 'map_pin' }, [
    lesson({ title: 'क्या... ?', objectives: ['Ask yes/no questions', 'Use question words'], skill: 'grammar', words: ['क्या', 'कहाँ', 'कब'] }, [
      ex.grammarNote('Asking', `- For a yes/no question, put **क्या** at the start: **क्या ${adult ? 'आप हिंदी बोलते हैं' : 'तुम हिंदी बोलते हो'}?** Do you speak Hindi? You can also just raise your voice.\n- Question words go just before the verb: **आप कहाँ रहते हैं?** Where do you live?\n\n**क्या** what, **कहाँ** where, **कब** when, **कैसे** how, **कितना** how much, **कौन** who, **क्यों** why.`),
      ex.mcAnswer('"स्टेशन कहाँ है?" means...', 'Where is the station?', ['When is the train?', 'How is the station?'], 0),
      ex.mcAnswer('Which word asks "how much"?', 'कितना', ['कैसे', 'कब'], 2),
      ex.cloze('तुम्हारा नाम ___ है?', 'क्या', ['क्या', 'कहाँ', 'कब'], 'What is your name?'),
      ex.cloze('आप ___ रहते हैं?', 'कहाँ', ['कौन', 'कहाँ', 'कितना'], 'Where do you live?'),
      ex.cloze('यह ___ है?', 'कौन', ['कौन', 'कब', 'कहाँ'], 'Who is this?'),
      ex.tiles('Do you speak Hindi?', ['क्या', 'आप', 'हिंदी', 'बोलते', 'हैं?'], ['कहाँ', 'कब']),
      ex.soundPick('क्या आप हिंदी बोलते हैं?', ['क्या आप हिंदी बोलते हैं?', 'आप हिंदी बोलते हैं।'], 'Question or statement?'),
      ex.typeAnswer('Write "Where is the hotel?"', ['होटल कहाँ है', 'hotal kahaan hai', 'hotel kahan hai', 'hotel kahaan hai']),
      ex.speakSentence('क्या आप दोबारा बोल सकते हैं?', { display: 'क्या आप दोबारा बोल सकते हैं?', translation: 'Can you say that again?', acceptAlso: ['kya aap dobaara bol sakte hain'] }),
    ]),
  ]);
}

function ordering(adult: boolean): UnitDraft {
  return unit({ title: adult ? 'At the restaurant' : 'At the snack stall', description: 'Order food and drink, ask the price and ask for the bill.', objectives: ['Order politely with दीजिए and चाहिए', 'Understand prices'], skills: ['speaking', 'listening'], goalTags: ['travel', 'everyday'], imageId: 'tea' }, [
    lesson({ title: 'मुझे ... चाहिए', objectives: ['Order politely'], skill: 'speaking', words: ['चाहिए', 'दीजिए'] }, [
      ex.grammarNote('Ordering', "- **मुझे एक चाय चाहिए।** I want a tea.\n- **एक चाय दीजिए।** Please give me a tea. (**दीजिए** is the polite \"give\".)\n- **कितने का है?** How much is it?\n- **बिल दीजिए।** The bill, please.\n- **और कुछ?** Anything else?"),
      withImage(ex.mcAnswer('How do you ask politely for a tea?', 'एक चाय दीजिए।', ['चाय!', 'मैं चाय हूँ।'], 0), 'tea'),
      withImage(ex.mcAnswer('"बिल दीजिए" means...', 'The bill, please', ['The menu, please', 'More water, please'], 1), 'money'),
      withImage(ex.cloze('मुझे एक केला ___।', 'चाहिए', ['चाहिए', 'पसंद', 'है'], 'I want a banana.'), 'banana'),
      ex.soundPick('कितने का है?', ['कितने का है?', 'कैसे का है?', 'कब का है?'], 'Which question do you hear?'),
      ex.listening([{ speaker: 'वेटर', text: 'नमस्ते! आपको क्या चाहिए?' }, { speaker: 'ग्राहक', text: 'नमस्ते। एक चाय और दो समोसे दीजिए।' }, { speaker: 'वेटर', text: 'ठीक है। साठ रुपये हुए।' }], [q('What does the customer order?', 'A tea and two samosas', ['A coffee and two samosas', 'Two teas and a samosa']), q('How much is it?', '60 rupees', ['16 rupees', '70 rupees'], 1)]),
      ex.conversation('Ordering', [
        turn.npc('नमस्ते! आपको क्या चाहिए?', 'Hello! What would you like?'),
        turn.user([['नमस्ते। एक मसाला चाय दीजिए।', true, 'Polite and clear.'], ['चाय।', false, 'Too short. Start with नमस्ते and use दीजिए.'], ['मेरे पास चाय है।', false, 'That means you have tea.']]),
        turn.npc('यह लीजिए। और कुछ?', 'Here you are. Anything else?'),
        turn.user([['नहीं, धन्यवाद। बिल दीजिए।', true, 'Perfect.'], ['नमस्ते, अलविदा।', false, 'Ask for the bill: बिल दीजिए.'], ['हाँ, मुझे भूख है।', false, 'Then say what you would like to eat.']]),
      ]),
      ex.dictation('एक कॉफ़ी दीजिए।', ['एक कॉफ़ी दीजिए।', 'ek coffee dijiye', 'ek kofi deejiye', 'ek coffee deejiye']),
      ex.speakSentence('बिल दीजिए।', { display: 'बिल दीजिए।', translation: 'The bill, please.', acceptAlso: ['bill dijiye', 'bil deejiye'] }),
    ]),
  ]);
}

function hobbies(): UnitDraft {
  return unit({ title: 'Free time', description: 'Sports, music and what you do on holidays.', objectives: ['Say what you play and do', 'Use खेलना, बजाना and चलाना'], skills: ['vocabulary', 'speaking'], imageId: 'ball' }, [
    lesson({ title: 'मैं क्रिकेट खेलता हूँ', objectives: ['Talk about sports and hobbies'], skill: 'vocabulary', words: ['खेलना', 'बजाना', 'चलाना'] }, [
      ex.grammarNote('Free time', '- **खेलना** to play a game or sport: **मैं क्रिकेट खेलता हूँ।**\n- **बजाना** to play an instrument: **वह गिटार बजाती है।**\n- **चलाना** to ride or drive: **हम साइकिल चलाते हैं।**\n- **मुझे नाचना पसंद है।** I like dancing.\n- **छुट्टी के दिन** on a day off'),
      withImage(ex.cloze('मैं क्रिकेट ___ हूँ।', 'खेलता', ['खेलता', 'बजाता', 'पीता'], 'I play cricket.'), 'ball'),
      withImage(ex.cloze('वह गिटार ___ है।', 'बजाती', ['खेलती', 'बजाती', 'खाती'], 'She plays the guitar.'), 'guitar'),
      withImage(ex.cloze('हम साइकिल ___ हैं।', 'चलाते', ['चलाते', 'खेलते', 'बजाते'], 'We ride bikes.'), 'bike'),
      ex.mcAnswer('"मुझे तैरना पसंद है" means...', 'I like swimming', ['I like football', 'I like dancing'], 0),
      ex.listening([{ speaker: 'नीना', text: 'छुट्टी के दिन मैं अपने भाई के साथ साइकिल चलाती हूँ। रविवार को मैं पियानो बजाती हूँ।' }], [q('What does Nina do with her brother?', 'Cycling', ['Piano', 'Cricket']), q('When does she play the piano?', 'On Sundays', ['On Saturdays', 'Every day'], 1)]),
      ex.tiles('I like dancing.', ['मुझे', 'नाचना', 'पसंद', 'है।'], ['मैं', 'हूँ']),
      ex.dictation('तुम कौन सा खेल खेलते हो?', ['तुम कौन सा खेल खेलते हो?', 'tum kaun sa khel khelte ho', 'tum kaun sa khel khelte ho?']),
      ex.speakSentence('मैं फ़ुटबॉल खेलता हूँ।', { display: 'मैं फ़ुटबॉल खेलता हूँ।', translation: 'I play football.', acceptAlso: ['मैं फ़ुटबॉल खेलती हूँ।', 'main football khelta hoon'] }),
    ]),
  ]);
}

function directions(): UnitDraft {
  return unit({ title: 'Finding your way', description: 'Ask where something is and follow simple directions.', objectives: ['Ask for directions', 'Understand बाएँ, दाएँ, सीधे'], skills: ['listening', 'speaking'], goalTags: ['travel'], imageId: 'map_pin' }, [
    lesson({ title: '... कहाँ है?', objectives: ['Ask the way', 'Follow directions'], skill: 'listening', words: ['बाएँ', 'दाएँ', 'सीधे'] }, [
      ex.grammarNote('Directions', "- **माफ़ कीजिए, स्टेशन कहाँ है?** Excuse me, where is the station?\n- **बाएँ** left, **दाएँ** right, **सीधे** straight on\n- **मुड़िए** turn (polite): **दाएँ मुड़िए** turn right\n- **पास में** nearby, **दूर** far\n- **पाँच मिनट की दूरी पर है।** It's five minutes away."),
      ex.mcAnswer('"दाएँ मुड़िए" means...', 'Turn right', ['Turn left', 'Go straight on'], 0),
      ex.mcAnswer('How do you say "straight on"?', 'सीधे', ['दाएँ', 'बाएँ'], 2),
      ex.soundPick('बाएँ', ['बाएँ', 'दाएँ', 'सीधे'], 'Which direction do you hear?'),
      ex.soundPick('सीधे', ['दाएँ', 'सीधे', 'बाएँ'], 'Which direction do you hear?'),
      ex.cloze('माफ़ कीजिए, स्टेशन ___ है?', 'कहाँ', ['कहाँ', 'कौन', 'कब'], 'Excuse me, where is the station?'),
      ex.listening([{ speaker: 'यात्री', text: 'माफ़ कीजिए, पार्क होटल कहाँ है?' }, { speaker: 'महिला', text: 'सीधे जाइए, फिर बाएँ मुड़िए। दस मिनट की दूरी पर है।' }], [q('First, the traveller should go...', 'straight on', ['left', 'right']), q('Then turn...', 'left', ['right', 'back'], 0), q('How far is it?', '10 minutes', ['2 minutes', '20 minutes'], 1)]),
      ex.typeAnswer('Write "left" in Hindi.', ['बाएँ', 'बायें', 'baayen', 'baen', 'bayen', 'baayein']),
      ex.speakSentence('माफ़ कीजिए, होटल कहाँ है?', { display: 'माफ़ कीजिए, होटल कहाँ है?', translation: 'Excuse me, where is the hotel?', acceptAlso: ['maaf kijiye hotel kahaan hai'] }),
    ]),
  ]);
}

function time(): UnitDraft {
  return unit({ title: 'Time', description: 'Tell the time and say when things happen.', objectives: ['Ask and tell the time', 'Use सवा, साढ़े and पौने'], skills: ['vocabulary', 'listening'], goalTags: ['work', 'travel', 'everyday'], imageId: 'clock' }, [
    lesson({ title: 'कितने बजे हैं?', objectives: ['Tell the time'], skill: 'vocabulary', words: ['बजे', 'साढ़े', 'सवा'] }, [
      ex.grammarNote('Telling the time', "- **कितने बजे हैं?** What time is it?\n- **तीन बजे हैं।** It's three o'clock. (But **एक बजा है।** for one o'clock.)\n- **सवा आठ** quarter past eight\n- **साढ़े दो** half past two (but **डेढ़** is 1:30 and **ढाई** is 2:30)\n- **पौने नौ** quarter to nine\n- **सुबह** morning, **दोपहर** afternoon, **शाम** evening, **रात** night"),
      withImage(ex.mcAnswer('"तीन बजे हैं" means...', "It's three o'clock", ["It's half past three", "It's three minutes"], 0), 'clock'),
      ex.mcAnswer('"साढ़े चार" means...', 'half past four', ['quarter past four', 'quarter to four'], 1),
      ex.cloze('___ आठ बजे हैं।', 'सवा', ['सवा', 'साढ़े', 'पौने'], "It's quarter past eight."),
      ex.soundPick('आठ बजे हैं।', ['आठ बजे हैं।', 'दस बजे हैं।', 'छह बजे हैं।'], 'What time do you hear?'),
      ex.mcAnswer('Your train is at "शाम पाँच बजे". That is...', '5 pm', ['5 am', '7 pm'], 2),
      ex.typeAnswer("Write \"It is one o'clock.\"", ['एक बजा है', 'ek baja hai']),
      ex.dictation('नौ बजे हैं।', ['नौ बजे हैं।', 'nau baje hain', 'nau baje hai']),
      ex.speakSentence('कितने बजे हैं?', { display: 'कितने बजे हैं?', translation: 'What time is it?', acceptAlso: ['kitne baje hain'] }),
    ]),
  ]);
}

/** Teen T3 / adult A1 units. */
export function proSentenceUnits(adult: boolean): UnitDraft[] {
  const shared = [introductions(adult), hona(adult), having(adult), likesAndNo(adult), verbs(adult), questions(adult)];
  return adult ? [...shared, ordering(true), directions(), time()] : [...shared, hobbies(), ordering(false)];
}

// ------------------------------------------------------------------ kids

function kidsHello(): UnitDraft {
  return unit({ title: 'नमस्ते!', description: 'Say hello, your name and goodbye.', objectives: ['Say नमस्ते and अलविदा', 'Say your name'], skills: ['speaking', 'listening'], imageId: 'kid' }, [
    lesson({ title: 'नमस्ते, अलविदा', objectives: ['Say hello and goodbye'], skill: 'speaking', words: ['नमस्ते', 'अलविदा', 'धन्यवाद'] }, [
      withImage(ex.grammarNote('Hello!', '**नमस्ते!** means hello. Put your hands together!\n\n**अलविदा!** means goodbye.\n\n**धन्यवाद!** means thank you.'), 'kid'),
      ex.soundPick('नमस्ते', ['नमस्ते', 'अलविदा', 'धन्यवाद'], 'Which word do you hear?'),
      ex.soundPick('अलविदा', ['धन्यवाद', 'अलविदा', 'नमस्ते'], 'Which word do you hear?'),
      ex.soundPick('धन्यवाद', ['अलविदा', 'नमस्ते', 'धन्यवाद'], 'Which word do you hear?'),
      ex.speakWord('नमस्ते', { display: 'नमस्ते!', imageId: 'kid', acceptAlso: ['namaste'] }),
      ex.speakWord('अलविदा', { display: 'अलविदा!', acceptAlso: ['alvida'] }),
      ex.speakWord('धन्यवाद', { display: 'धन्यवाद!', imageId: 'heart', acceptAlso: ['dhanyavaad', 'dhanyavad'] }),
    ]),
    lesson({ title: 'मेरा नाम...', objectives: ['Say your name'], skill: 'speaking', words: ['मेरा नाम'] }, [
      withImage(ex.grammarNote('My name', '**मेरा नाम रोहन है।** My name is Rohan.\n\n**तुम्हारा नाम क्या है?** What is your name?'), 'boy'),
      ex.soundPick('मेरा नाम लीला है।', ['मेरा नाम लीला है।', 'मेरा नाम लता है।', 'मेरा नाम मीना है।'], 'Who is it?'),
      withImage(ex.mcAnswer('The girl says her name. What does she say?', 'मेरा नाम एमा है।', ['अलविदा एमा।', 'धन्यवाद एमा।'], 0), 'girl'),
      ex.speakSentence('मेरा नाम रोहन है।', { display: 'मेरा नाम रोहन है।', acceptAlso: ['mera naam rohan hai'] }),
      ex.speakSentence('तुम्हारा नाम क्या है?', { display: 'तुम्हारा नाम क्या है?', audioFirst: true, acceptAlso: ['tumhara naam kya hai'] }),
      ex.conversation('Hello, friend!', [
        turn.npc('नमस्ते! मेरा नाम ज़ोया है।', "Hello! I'm Zoya."),
        turn.user([['नमस्ते ज़ोया! मेरा नाम सैम है।', true, 'Super!'], ['अलविदा!', false, 'That means goodbye.']]),
        turn.npc('अलविदा, सैम!', 'Bye, Sam!'),
        turn.user([['अलविदा!', true, 'Well done!'], ['नमस्ते!', false, 'Zoya is leaving. Say goodbye.']]),
      ]),
    ]),
  ]);
}

function kidsYahHai(): UnitDraft {
  const items: Array<[string, string]> = [['बिल्ली', 'cat'], ['सेब', 'apple'], ['कुत्ता', 'dog'], ['फूल', 'flower'], ['घर', 'house'], ['मछली', 'fish']];
  const words = items.map(([w]) => w);
  const ex1: ExerciseDraft[] = [withImage(ex.grammarNote('यह ... है', '**यह बिल्ली है!** This is a cat.\n\n**यह सेब है!** This is an apple.\n\nHindi has no word for "a". Just say **यह** (this), the word, and **है**.'), 'cat')];
  items.forEach(([w, img], i) => ex1.push(withImage(ex.cloze('यह ___ है।', w, [w, ...words.filter((x) => x !== w).slice(i % 3, (i % 3) + 2)]), img)));
  ex1.push(ex.speakSentence('यह बिल्ली है।', { display: 'यह बिल्ली है!', imageId: 'cat', acceptAlso: ['yah billi hai', 'ye billi hai'] }));
  const ex2: ExerciseDraft[] = items.map(([w, img], i) => ex.listenTap(`यह ${w} है।`, img, items.filter((x) => x[1] !== img).map((x) => x[1]).slice(i % 3, (i % 3) + 2), i % 3));
  ex2.push(ex.speakSentence('यह फूल है।', { display: 'यह फूल है!', imageId: 'flower', acceptAlso: ['yah phool hai', 'ye phool hai'] }));
  return unit({ title: 'यह क्या है?', description: 'Say what things are with यह ... है.', objectives: ['Say यह ... है', 'Find the picture you hear'], skills: ['speaking', 'listening'], imageId: 'cat' }, [
    lesson({ title: 'यह बिल्ली है!', objectives: ['Say यह ... है'], skill: 'vocabulary', words: ['यह', 'है'] }, ex1),
    lesson({ title: 'What is it?', objectives: ['Listen and find the picture'], skill: 'listening' }, ex2),
  ]);
}

function kidsPasand(): UnitDraft {
  return unit({ title: 'मुझे पसंद है!', description: 'Say what you like to eat.', objectives: ['Say मुझे ... पसंद है', 'Understand what friends like'], skills: ['speaking', 'listening'], imageId: 'mango' }, [
    lesson({ title: 'मुझे आम पसंद है', objectives: ['Say what you like'], skill: 'speaking', words: ['मुझे', 'पसंद'] }, [
      withImage(ex.grammarNote('I like', '**मुझे ... पसंद है** means *I like...*\n\n**मुझे आम पसंद है!** I like mangoes.\n\n**मुझे ... पसंद नहीं है** means *I don\'t like...*'), 'heart'),
      ex.listenTap('मुझे आम पसंद है।', 'mango', ['banana', 'apple'], 0),
      ex.listenTap('मुझे केला पसंद है।', 'banana', ['grapes', 'milk'], 1),
      ex.listenTap('मुझे अंगूर पसंद हैं।', 'grapes', ['apple', 'carrot'], 2),
      ex.listenTap('मुझे दूध पसंद है।', 'milk', ['water', 'egg'], 1),
      withImage(ex.mcAnswer('Tom likes bananas. He says...', 'मुझे केला पसंद है!', ['मुझे केला पसंद नहीं है।', 'यह बिल्ली है।'], 0), 'banana'),
      ex.speakSentence('मुझे आम पसंद है।', { display: 'मुझे आम पसंद है!', imageId: 'mango', acceptAlso: ['mujhe aam pasand hai'] }),
      ex.speakSentence('मुझे दूध पसंद है।', { display: 'मुझे दूध पसंद है!', imageId: 'milk', acceptAlso: ['mujhe doodh pasand hai'] }),
    ]),
  ]);
}

function kidsKaiseHo(): UnitDraft {
  return unit({ title: 'तुम कैसे हो?', description: 'Say how you feel.', objectives: ['Ask तुम कैसे हो?', 'Say how you feel'], skills: ['speaking', 'listening'], imageId: 'happy' }, [
    lesson({ title: 'मैं ठीक हूँ!', objectives: ['Say how you feel'], skill: 'speaking', words: ['ठीक', 'ख़ुश', 'उदास'] }, [
      withImage(ex.grammarNote('How are you?', '**तुम कैसे हो?** How are you? (to a girl: **तुम कैसी हो?**)\n\n**मैं ठीक हूँ!** I\'m fine!\n\n**मैं ख़ुश हूँ।** I\'m happy.\n\n**मैं उदास हूँ।** I\'m sad.'), 'happy'),
      ex.listenTap('मैं ख़ुश हूँ।', 'happy', ['sad', 'angry'], 0),
      ex.listenTap('मैं उदास हूँ।', 'sad', ['happy', 'angry'], 1),
      ex.soundPick('मैं ठीक हूँ!', ['मैं ठीक हूँ!', 'अलविदा!', 'धन्यवाद!'], 'What do you hear?'),
      withImage(ex.mcAnswer('Your friend is sad. Which word?', 'उदास', ['ख़ुश', 'नमस्ते'], 2), 'sad'),
      ex.conversation('तुम कैसे हो?', [
        turn.npc('नमस्ते! तुम कैसे हो?', 'Hi! How are you?'),
        turn.user([['मैं ठीक हूँ, धन्यवाद!', true, 'Super!'], ['मेरा नाम ठीक है।', false, 'Try: मैं ठीक हूँ!']]),
      ]),
      ex.speakSentence('मैं ठीक हूँ!', { display: 'मैं ठीक हूँ!', imageId: 'happy', acceptAlso: ['main theek hoon'] }),
      ex.speakSentence('मैं ख़ुश हूँ।', { display: 'मैं ख़ुश हूँ!', imageId: 'happy', acceptAlso: ['main khush hoon'] }),
    ]),
  ]);
}

export function kidsSentenceUnits(): UnitDraft[] {
  return [kidsHello(), kidsYahHai(), kidsPasand(), kidsKaiseHo()];
}
