import type { ExerciseDraft } from '../../types';
import { ex, lesson, question, turn, unit, type UnitDraft } from '../en/builders';
import { withImage } from '../en/kids/helpers';

/**
 * First conversations and first grammar. Teens use "நீ" with friends; adults learn "நீங்கள்" first because they need
 * it with strangers, elders, at work and when travelling. Kids get short sentences with pictures in
 * `kidsSentenceUnits`. Typed answers accept Tamil script and the common English-letter spellings.
 */

const q = (prompt: string, answer: string, distractors: string[], pos = 0) => question(prompt, answer, distractors, pos);

// ------------------------------------------------------------------ teens and adults

function introductions(adult: boolean): UnitDraft {
  const askName = adult ? 'உங்கள் பெயர் என்ன?' : 'உன் பெயர் என்ன?';
  const askHow = adult ? 'எப்படி இருக்கிறீர்கள்?' : 'எப்படி இருக்கிறாய்?';
  const nice = adult ? 'உங்களைச் சந்தித்ததில் மகிழ்ச்சி.' : 'உன்னைப் பார்த்ததில் மகிழ்ச்சி.';
  return unit({ title: 'Introduce yourself', description: 'Say hello, give your name and age, and ask how someone is.', objectives: ['Say your name', 'Say your age', 'Ask how someone is'], skills: ['speaking', 'listening', 'vocabulary'], imageId: 'heart' }, [
    lesson({ title: 'என் பெயர் ...', objectives: ['Say and ask names'], skill: 'speaking', words: ['வணக்கம்', 'பெயர்'] }, [
      ex.grammarNote('Saying your name', `- **வணக்கம்!** Hello, said at any time of day with your palms together.\n- **என் பெயர் ரியா.** My name is Riya.\n- **${askName}** What is your name?\n- **${nice}** Nice to meet you.\n\nTamil needs no word for "is" here: *my name Riya*. Verbs, when there is one, go at the end.\n\n${adult ? 'Use **நீங்கள்** (you, polite) with people you do not know, elders and at work. **நீ** is for close friends and children.' : 'Use **நீ** with friends. Use **நீங்கள்** with teachers, elders and people you do not know.'}`),
      ex.mcAnswer('How do you say "My name is Tom"?', 'என் பெயர் டாம்.', ['நான் பெயர் டாம்.', 'உன் பெயர் டாம்.'], 0),
      ex.cloze('என் ___ சோஃபியா.', 'பெயர்', ['பெயர்', 'வேலை', 'வீடு'], 'My name is Sofia.'),
      ex.mcAnswer(`What does "${askName}" mean?`, 'What is your name?', ['How are you?', 'Where are you from?'], 1),
      ex.tiles('My name is Arjun.', ['என்', 'பெயர்', 'அர்ஜுன்.'], ['நான்', 'உன்']),
      ex.soundPick('வணக்கம்', ['வணக்கம்', 'வாழ்க்கை', 'வருகை'], 'Which word do you hear?'),
      ex.typeAnswer('Write "hello" in Tamil (Tamil or English letters).', ['வணக்கம்', 'vanakkam', 'vanakam']),
      ex.dictation('என் பெயர் பூஜா.', ['என் பெயர் பூஜா.', 'en peyar pooja', 'en peyar puja', 'en peyar poojaa']),
      ex.speakSentence('வணக்கம், என் பெயர் அனு.', { display: 'வணக்கம், என் பெயர் அனு.', translation: 'Hello, my name is Anu.', acceptAlso: ['vanakkam en peyar anu'] }),
      ex.speakSentence(askName, { display: askName, translation: 'What is your name?', audioFirst: true }),
    ]),
    lesson({ title: 'Age and how you are', objectives: ['Say your age', 'Ask how someone is'], skill: 'speaking', words: ['வயது', 'நன்றாக'] }, [
      ex.grammarNote('Age and how you are', `- **எனக்குப் பதினாறு வயது.** I am sixteen. (Word for word: *to me, sixteen years*.)\n- **${askHow}** How are you?\n- **நான் நன்றாக இருக்கிறேன், நன்றி.** I am fine, thank you.\n- **${adult ? 'நீங்கள்?' : 'நீ?'}** And you?\n\nTamil verbs end with who is doing them: **இருக்கிறேன்** (I am), **இருக்கிறாய்** (you are, to a friend), **இருக்கிறீர்கள்** (you are, polite).`),
      ex.mcAnswer('How do you say "I am ten"?', 'எனக்குப் பத்து வயது.', ['நான் பத்து வயது.', 'உனக்குப் பத்து வயது.'], 2),
      ex.cloze('எனக்குப் பதினைந்து ___.', 'வயது', ['வயது', 'பெயர்', 'நன்றி'], 'I am fifteen.'),
      ex.errorSpotting('நான் நன்றாக இருக்கிறாய்.', 2, 'இருக்கிறேன்', 'With நான் (I), the verb ends in -ஏன்: நான் நன்றாக இருக்கிறேன்.'),
      ex.mcAnswer(`Someone asks "${askHow}". What is a good answer?`, 'நான் நன்றாக இருக்கிறேன், நன்றி.', ['என் பெயர் சாம்.', 'எனக்குப் பன்னிரண்டு வயது.'], 0),
      ex.tiles('I am twelve years old.', ['எனக்குப்', 'பன்னிரண்டு', 'வயது.'], ['நான்', 'இருக்கிறேன்']),
      ex.listening([{ speaker: 'கார்த்திக்', text: 'வணக்கம்! என் பெயர் கார்த்திக். எனக்குப் பதினான்கு வயது.' }, { speaker: 'மீனா', text: 'வணக்கம் கார்த்திக்! என் பெயர் மீனா. எனக்குப் பதினைந்து வயது.' }], [q('How old is Karthik?', '14', ['15', '4']), q('What is the girl called?', 'Meena', ['Karthik', 'Anu'], 1)]),
      ex.dictation('நான் நன்றாக இருக்கிறேன்.', ['நான் நன்றாக இருக்கிறேன்.', 'naan nandraaga irukkiren', 'naan nanraga irukkiren', 'nan nandraga irukiren']),
      ex.speakSentence('எனக்கு இருபது வயது.', { display: 'எனக்கு இருபது வயது.', translation: 'I am twenty.', acceptAlso: ['enakku irubadhu vayadhu'] }),
      ex.conversation(adult ? 'Meeting a colleague' : 'Meeting a new friend', [
        turn.npc(adult ? 'வணக்கம்! என் பெயர் பிரியா. உங்கள் பெயர் என்ன?' : 'ஹாய்! என் பெயர் கபிலன். உன் பெயர் என்ன?', adult ? 'Hello! My name is Priya. What is your name?' : "Hi! I'm Kabilan. What's your name?"),
        turn.user([['என் பெயர் சாம்.', true, 'Perfect.'], ['எனக்கு சாம் வயது.', false, 'Say என் பெயர் ... for your name.'], ['போய் வருகிறேன்!', false, 'That means goodbye.']]),
        turn.npc(`${nice} ${askHow}`, 'Nice to meet you. How are you?'),
        turn.user([['நான் நன்றாக இருக்கிறேன், நன்றி.', true, 'Great answer.'], ['எனக்குப் பதினாறு வயது.', false, 'They asked how you are.'], ['ஆமாம், இல்லை.', false, 'Try நான் நன்றாக இருக்கிறேன்.']]),
      ]),
    ]),
  ]);
}

function being(adult: boolean): UnitDraft {
  const whereYou = adult ? ['நீங்கள் எங்கே ___?', 'இருக்கிறீர்கள்'] : ['நீ எங்கே ___?', 'இருக்கிறாய்'];
  return unit({ title: 'Who and where', description: 'நான் மாணவன், and where you are with இருக்கிறேன், இருக்கிறாள்...', objectives: ['Say who you are', 'Say where you are and where you are from'], skills: ['grammar', 'speaking'], imageId: 'boy' }, [
    lesson({ title: 'நான் மாணவன்', objectives: ['Say who someone is', 'Learn the people words'], skill: 'grammar', words: ['நான்', 'நீ', 'அவள்'] }, [
      ex.grammarNote('No "is" for who you are', 'Tamil needs no "is" to say who or what someone is:\n\n- **நான் மாணவன்.** I am a student (a boy). **நான் மாணவி.** (a girl)\n- **அவர் மருத்துவர்.** He or she is a doctor (polite).\n- **இது என் வீடு.** This is my house.\n\nPeople words: **நான்** I, **நீ** you (friend), **நீங்கள்** you (polite), **அவன்** he, **அவள்** she, **அவர்** he or she (polite), **நாங்கள்** we, **அவர்கள்** they.'),
      ex.cloze('___ மாணவன்.', 'நான்', ['நான்', 'அவள்', 'அவர்கள்'], 'I am a student.'),
      ex.mcAnswer('"அவள் ஆசிரியர்" means...', 'She is a teacher', ['He is a teacher', 'I am a teacher'], 0),
      ex.mcAnswer('A girl says "I am a student". Which is right?', 'நான் மாணவி.', ['நான் மாணவன்.', 'அவள் மாணவி.'], 1),
      ex.mcAnswer('Which word means "we"?', 'நாங்கள்', ['நீங்கள்', 'அவர்கள்'], 2),
      ex.mcAnswer('Which word is "you" for an elder or a stranger?', 'நீங்கள்', ['நீ', 'நான்'], 0),
      ex.tiles('We are friends.', ['நாங்கள்', 'நண்பர்கள்.'], ['நான்', 'இருக்கிறது']),
      ex.cloze('அவர் ___.', 'மருத்துவர்', ['மருத்துவர்', 'மருத்துவமனை', 'மரம்'], 'He is a doctor.'),
      ex.typeAnswer('Write "I am a student." (a boy)', ['நான் மாணவன்', 'naan maanavan', 'nan manavan', 'naan manavan']),
      ex.speakSentence('நான் மாணவன்.', { display: 'நான் மாணவன்.', translation: 'I am a student.', acceptAlso: ['நான் மாணவி.', 'naan maanavan', 'naan maanavi'] }),
    ]),
    lesson({ title: 'Where I am, where I am from', objectives: ['Say where you are', 'Say where you are from'], skill: 'speaking', words: ['இருக்கிறேன்', 'எங்கே'] }, [
      ex.grammarNote('Where you are', 'For where someone is, Tamil uses **இரு** (to be, to stay). The ending shows who:\n\n- **நான் வீட்டில் இருக்கிறேன்.** I am at home.\n- **நீ எங்கே இருக்கிறாய்?** Where are you? (friend) **நீங்கள் எங்கே இருக்கிறீர்கள்?** (polite)\n- **அவன் பள்ளியில் இருக்கிறான்.** He is at school. **அவள் ... இருக்கிறாள்.** She is...\n- **நாங்கள் சென்னையில் இருக்கிறோம்.** We are in Chennai. **அவர்கள் இருக்கிறார்கள்.** They are.\n\n**-இல்** means "in" or "at": சென்னை becomes **சென்னையில்**. **-இலிருந்து** means "from": **நான் மதுரையிலிருந்து வருகிறேன்.** I come from Madurai.'),
      ex.cloze('நான் வீட்டில் ___.', 'இருக்கிறேன்', ['இருக்கிறேன்', 'இருக்கிறாய்', 'இருக்கிறான்'], 'I am at home.'),
      ex.cloze('நாங்கள் சென்னையில் ___.', 'இருக்கிறோம்', ['இருக்கிறோம்', 'இருக்கிறேன்', 'இருக்கிறாள்'], 'We are in Chennai.'),
      ex.cloze('அவள் பள்ளியில் ___.', 'இருக்கிறாள்', ['இருக்கிறான்', 'இருக்கிறாள்', 'இருக்கிறோம்'], 'She is at school.'),
      ex.cloze(whereYou[0]!, whereYou[1]!, [whereYou[1]!, 'இருக்கிறேன்', 'இருக்கிறான்'], 'Where are you?'),
      ex.mcAnswer('How do you say "I come from India"?', 'நான் இந்தியாவிலிருந்து வருகிறேன்.', ['நான் இந்தியாவில் வருகிறேன்.', 'நான் இந்தியா இருக்கிறேன்.'], 1),
      ex.errorSpotting('அவன் வீட்டில் இருக்கிறாள்.', 2, 'இருக்கிறான்', 'அவன் is "he", so the verb ends in -ஆன்: அவன் வீட்டில் இருக்கிறான்.'),
      ex.reading('புதிய வகுப்பு', 'வணக்கம்! என் பெயர் ரவி. நான் மதுரையிலிருந்து வருகிறேன். நான் சென்னையில் மாணவன். என் தோழி சாரா. அவள் லண்டனிலிருந்து வருகிறாள்.', [q('Where is Ravi from?', 'Madurai', ['Chennai', 'London']), q('Where is Sara from?', 'London', ['Madurai', 'Chennai'], 2), q('What does Ravi do?', 'He is a student', ['He is a teacher', 'He is a doctor'], 1)]),
      ex.dictation('அவள் சென்னையில் இருக்கிறாள்.', ['அவள் சென்னையில் இருக்கிறாள்.', 'aval chennaiyil irukkiraal', 'aval chennaiyil irukiral', 'aval chennaiyil irukkiral']),
      ex.speakSentence('நான் மும்பையிலிருந்து வருகிறேன்.', { display: 'நான் மும்பையிலிருந்து வருகிறேன்.', translation: 'I come from Mumbai.', acceptAlso: ['naan mumbaiyilirundhu varugiren'] }),
    ]),
  ]);
}

function having(adult: boolean): UnitDraft {
  const yours = adult ? 'உங்கள்' : 'உன்';
  const withYou = adult ? 'உங்களிடம்' : 'உன்னிடம்';
  return unit({ title: 'My and I have', description: 'என், உன், உங்கள், and என்னிடம் ... இருக்கிறது for things you have.', objectives: ['Say my and your', 'Say what you have'], skills: ['grammar', 'speaking'], imageId: 'gift' }, [
    lesson({ title: 'என், உன், உங்கள்', objectives: ['Say my, your, his and her'], skill: 'grammar', words: ['என்', 'உன்', 'உங்கள்'] }, [
      ex.grammarNote('My, your, his', '"My" is **என்**, "your" is **உன்** (friend) or **உங்கள்** (polite), "his" is **அவனுடைய**, "her" is **அவளுடைய** and "our" is **எங்கள்**.\n\nUnlike Hindi or French, they never change with the noun:\n\n- **என் அண்ணன்** my older brother\n- **என் அக்கா** my older sister\n- **என் நண்பர்கள்** my friends'),
      ex.cloze('___ அண்ணன் மருத்துவர்.', 'என்', ['என்', 'நான்', 'எனக்கு'], 'My older brother is a doctor.'),
      ex.cloze('இது ___ புத்தகமா?', yours, adult ? ['உங்கள்', 'நீங்கள்', 'நான்'] : ['உன்', 'நீ', 'நான்'], 'Is this your book?'),
      ex.cloze('அவளுடைய ___ பெரியது.', 'வீடு', ['வீடு', 'வயது', 'நன்றி'], 'Her house is big.'),
      ex.mcAnswer('How do you say "my older sister"?', 'என் அக்கா', ['நான் அக்கா', 'எனக்கு அக்கா'], 1),
      ex.mcAnswer('Does "என்" change for different nouns?', 'No, it is always என்', ['Yes, for girls and boys', 'Yes, for more than one thing'], 0),
      ex.tiles('My older sister is a teacher.', ['என்', 'அக்கா', 'ஆசிரியர்.'], ['நான்', 'இருக்கிறாள்']),
      ex.soundPick('எங்கள்', ['என்', 'எங்கள்', 'உங்கள்'], 'Which word do you hear?'),
      ex.typeAnswer('Write "my dog" in Tamil.', ['என் நாய்', 'en naai', 'en naay', 'en nai']),
      ex.speakSentence('இது என் வீடு.', { display: 'இது என் வீடு.', translation: 'This is my house.', imageId: 'house', acceptAlso: ['idhu en veedu', 'ithu en veedu'] }),
    ]),
    lesson({ title: 'என்னிடம் ... இருக்கிறது', objectives: ['Say what you have and do not have'], skill: 'speaking', words: ['என்னிடம்', 'இல்லை'] }, [
      ex.grammarNote('Saying "I have"', `Tamil says **with me there is**:\n\n- **என்னிடம் ஒரு நாய் இருக்கிறது.** I have a dog.\n- **${withYou} பேனா இருக்கிறதா?** Do you have a pen?\n- **என்னிடம் கார் இல்லை.** I don't have a car. (**இல்லை** means there isn't.)\n\nFor family, use **எனக்கு** (to me): **எனக்கு இரண்டு அண்ணன்கள் இருக்கிறார்கள்.** I have two older brothers.`),
      ex.mcAnswer('How do you say "I have a cat"?', 'என்னிடம் ஒரு பூனை இருக்கிறது.', ['நான் ஒரு பூனை.', 'என் ஒரு பூனை இருக்கிறது.'], 0),
      ex.cloze('___ ஒரு தொலைபேசி இருக்கிறது.', 'என்னிடம்', ['என்னிடம்', 'நான்', 'என்'], 'I have a phone.'),
      ex.cloze(`${withYou} பேனா ___?`, 'இருக்கிறதா', ['இருக்கிறதா', 'இருக்கிறேன்', 'பிடிக்கும்'], 'Do you have a pen?'),
      ex.cloze('என்னிடம் கார் ___.', 'இல்லை', ['இல்லை', 'பிடிக்கும்', 'வேண்டாம்'], "I don't have a car."),
      ex.errorSpotting('நான் ஒரு சைக்கிள் இருக்கிறது.', 0, 'என்னிடம்', 'Say என்னிடம் (with me): என்னிடம் ஒரு சைக்கிள் இருக்கிறது.'),
      ex.soundPick('என்னிடம்', ['என்னிடம்', 'உன்னிடம்', 'அவனிடம்'], 'Which do you hear?'),
      ex.tiles('I have a book.', ['என்னிடம்', 'ஒரு', 'புத்தகம்', 'இருக்கிறது.'], ['நான்', 'இல்லை']),
      ex.listening([{ speaker: 'அனு', text: 'என்னிடம் ஒரு பூனை இருக்கிறது. அதன் பெயர் மினி. என்னிடம் நாய் இல்லை.' }], [q('What pet does Anu have?', 'a cat', ['a dog', 'a fish']), q("What is the cat's name?", 'Mini', ['Anu', 'Moti'], 1)]),
      ex.dictation('என்னிடம் இரண்டு பேனா இருக்கிறது.', ['என்னிடம் இரண்டு பேனா இருக்கிறது.', 'ennidam irandu penaa irukkiradhu', 'ennidam irandu pena irukkiradhu', 'ennidam irandu pena irukkirathu']),
      ex.speakSentence('என்னிடம் ஒரு நாய் இருக்கிறது.', { display: 'என்னிடம் ஒரு நாய் இருக்கிறது.', translation: 'I have a dog.', imageId: 'dog', acceptAlso: ['ennidam oru naai irukkiradhu'] }),
    ]),
  ]);
}

function likesAndNo(adult: boolean): UnitDraft {
  const toYou = adult ? 'உங்களுக்கு' : 'உனக்கு';
  return unit({ title: 'Likes and saying no', description: 'எனக்குப் பிடிக்கும், இல்லை and போகாதே.', objectives: ['Say what you like', 'Make a sentence negative'], skills: ['grammar', 'speaking'], imageId: 'heart' }, [
    lesson({ title: 'எனக்குப் பிடிக்கும்', objectives: ['Talk about likes and dislikes'], skill: 'vocabulary', words: ['எனக்கு', 'பிடிக்கும்'] }, [
      ex.grammarNote('Likes', `To say you like something, Tamil says *to me it is liked*:\n\n- **எனக்கு டீ பிடிக்கும்.** I like tea.\n- **எனக்கு மாம்பழம் ரொம்பப் பிடிக்கும்.** I like mangoes a lot.\n- **${toYou} கிரிக்கெட் பிடிக்குமா?** Do you like cricket?\n- **எனக்கு காபி பிடிக்காது.** I don't like coffee.`),
      ex.cloze('___ டீ பிடிக்கும்.', 'எனக்கு', ['எனக்கு', 'நான்', 'என்'], 'I like tea.'),
      ex.cloze('எனக்கு மாம்பழம் ___.', 'பிடிக்கும்', ['பிடிக்கும்', 'இருக்கிறேன்', 'போகாதே'], 'I like mangoes.'),
      ex.mcAnswer('"எனக்கு இசை ரொம்பப் பிடிக்கும்" means...', 'I like music a lot', ['I play music', "I don't like music"], 0),
      ex.mcAnswer('How do you ask a friend "Do you like cricket?"', 'உனக்கு கிரிக்கெட் பிடிக்குமா?', ['நீ கிரிக்கெட் பிடிக்கும்?', 'எனக்கு கிரிக்கெட் பிடிக்குமா?'], 1),
      withImage(ex.mcAnswer('You love mangoes. You say...', 'எனக்கு மாம்பழம் ரொம்பப் பிடிக்கும்.', ['எனக்கு மாம்பழம் பிடிக்காது.', 'என்னிடம் மாம்பழம் இருக்கிறது.'], 0), 'mango'),
      ex.tiles('I like dogs.', ['எனக்கு', 'நாய்கள்', 'பிடிக்கும்.'], ['நான்', 'இல்லை']),
      ex.listening([{ speaker: 'கார்த்திக்', text: 'எனக்கு கிரிக்கெட் ரொம்பப் பிடிக்கும். இசையும் பிடிக்கும், ஆனால் பாகற்காய் பிடிக்காது!' }], [q('What does Karthik like a lot?', 'cricket', ['music', 'bitter gourd']), q("What doesn't he like?", 'bitter gourd', ['cricket', 'music'], 2)]),
      ex.speakSentence('எனக்கு மாம்பழம் பிடிக்கும்.', { display: 'எனக்கு மாம்பழம் பிடிக்கும்.', translation: 'I like mangoes.', imageId: 'mango', acceptAlso: ['enakku maambazham pidikkum'] }),
    ]),
    lesson({ title: 'இல்லை and போகாதே', objectives: ['Make sentences negative'], skill: 'grammar', words: ['இல்லை', 'பிடிக்காது'] }, [
      ex.grammarNote('Saying no', "- For who or where, use **இல்லை**: **அவன் வீட்டில் இல்லை.** He is not at home. **நான் சோர்வாக இல்லை.** I'm not tired.\n- For likes, **பிடிக்கும்** becomes **பிடிக்காது**: **எனக்கு டீ பிடிக்காது.**\n- For actions, **இல்லை** joins the verb: **எனக்குப் புரியவில்லை.** I don't understand.\n- To tell someone not to do something: **போகாதே!** Don't go! (friend) **போகாதீர்கள்!** (polite)"),
      ex.cloze('அவன் வீட்டில் ___.', 'இல்லை', ['இல்லை', 'இருக்கிறேன்', 'பிடிக்காது'], 'He is not at home.'),
      ex.cloze('எனக்கு காபி ___.', 'பிடிக்காது', ['பிடிக்காது', 'இருக்கிறேன்', 'போகாதே'], "I don't like coffee."),
      ex.mcAnswer('Make it negative: "அவள் பள்ளியில் இருக்கிறாள்."', 'அவள் பள்ளியில் இல்லை.', ['இல்லை அவள் பள்ளியில் இருக்கிறாள்.', 'அவள் பள்ளியில் பிடிக்காது.'], 0),
      ex.mcAnswer('"போகாதே!" means...', "Don't go!", ['Go!', "I didn't go."], 1),
      ex.errorSpotting('எனக்கு டீ போகாதே.', 2, 'பிடிக்காது', 'For likes, use பிடிக்காது. போகாதே means "don\'t go".'),
      ex.tiles("I'm not tired.", ['நான்', 'சோர்வாக', 'இல்லை.'], ['இருக்கிறேன்', 'பிடிக்காது']),
      ex.typeAnswer('Write "I don\'t like tea."', ['எனக்கு டீ பிடிக்காது', 'எனக்கு தேநீர் பிடிக்காது', 'enakku tea pidikkaadhu', 'enakku tea pidikkadhu', 'enakku tee pidikkaathu', 'enakku tea pidikkathu']),
      ex.dictation('அவள் இங்கே இல்லை.', ['அவள் இங்கே இல்லை.', 'aval inge illai', 'aval ingey illai']),
      ex.speakSentence('எனக்குப் புரியவில்லை.', { display: 'எனக்குப் புரியவில்லை.', translation: "I don't understand.", acceptAlso: ['enakku puriyavillai'] }),
    ]),
  ]);
}

function verbs(adult: boolean): UnitDraft {
  const whereLive = adult ? ['நீங்கள் எங்கே ___?', 'வசிக்கிறீர்கள்'] : ['நீ எங்கே ___?', 'வசிக்கிறாய்'];
  return unit({ title: 'Everyday verbs', description: 'நான் பேசுகிறேன், அவள் வசிக்கிறாள்: the present tense for things you do.', objectives: ['Use the present tense', 'Say where you live and what you speak'], skills: ['grammar', 'speaking'], imageId: 'house' }, [
    lesson({ title: 'நான் பேசுகிறேன்', objectives: ['Learn the present pattern'], skill: 'grammar', words: ['பேசு', 'வசி', 'குடி'] }, [
      ex.grammarNote('The present pattern', 'Tamil verbs end with who does the action. Take the verb, add **-கிறு** (now), then the person ending:\n\n- **பேசு** (speak): **நான் பேசுகிறேன்** I speak\n- **நீ பேசுகிறாய்** you speak (friend), **நீங்கள் பேசுகிறீர்கள்** (polite)\n- **அவன் பேசுகிறான்** he speaks, **அவள் பேசுகிறாள்** she speaks\n- **நாங்கள் பேசுகிறோம்** we speak, **அவர்கள் பேசுகிறார்கள்** they speak\n\nThe verb goes at the end: **நான் தமிழ் பேசுகிறேன்.** I speak Tamil. Some verbs take **-க்கிறு**: **குடி** (drink) becomes **குடிக்கிறேன்**.'),
      ex.cloze('நான் தமிழ் ___.', 'பேசுகிறேன்', ['பேசுகிறேன்', 'பேசுகிறாள்', 'பேசுகிறோம்'], 'I speak Tamil.'),
      ex.cloze('அவள் சென்னையில் ___.', 'வசிக்கிறாள்', ['வசிக்கிறான்', 'வசிக்கிறாள்', 'வசிக்கிறேன்'], 'She lives in Chennai.'),
      ex.cloze('நாங்கள் டீ ___.', 'குடிக்கிறோம்', ['குடிக்கிறேன்', 'குடிக்கிறாய்', 'குடிக்கிறோம்'], 'We drink tea.'),
      ex.cloze(whereLive[0]!, whereLive[1]!, [whereLive[1]!, 'வசிக்கிறேன்', 'வசிக்கிறான்'], 'Where do you live?'),
      ex.cloze('அவர்கள் ஆங்கிலம் ___.', 'பேசுகிறார்கள்', ['பேசுகிறார்கள்', 'பேசுகிறான்', 'பேசுகிறாள்'], 'They speak English.'),
      ex.mcAnswer('How do you say "He eats rice"?', 'அவன் சாதம் சாப்பிடுகிறான்.', ['அவன் சாதம் சாப்பிடுகிறாள்.', 'அவன் சாதம் சாப்பிடுகிறேன்.'], 0),
      ex.tiles('She reads a book.', ['அவள்', 'புத்தகம்', 'படிக்கிறாள்.'], ['படிக்கிறான்', 'நான்']),
      ex.typeAnswer('Write "We speak Tamil."', ['நாங்கள் தமிழ் பேசுகிறோம்', 'நாம் தமிழ் பேசுகிறோம்', 'naangal tamil pesugirom', 'nangal tamil pesukirom', 'naangal thamizh pesugirom', 'naam tamil pesugirom']),
      ex.speakSentence('நான் சென்னையில் வசிக்கிறேன்.', { display: 'நான் சென்னையில் வசிக்கிறேன்.', translation: 'I live in Chennai.', acceptAlso: ['naan chennaiyil vasikkiren'] }),
    ]),
    lesson({ title: adult ? 'My day' : 'My week', objectives: ['Use the present tense for routines'], skill: 'reading', words: ['வேலை செய்', 'கேள்', 'பார்', 'விளையாடு'] }, [
      ex.grammarNote('More verbs', '- **வேலை செய்** to work: **நான் வேலை செய்கிறேன்.**\n- **படி** to read, to study\n- **கேள்** to listen: **நான் இசை கேட்கிறேன்.**\n- **பார்** to watch, to see: **நான் டிவி பார்க்கிறேன்.**\n- **விளையாடு** to play\n- **காலையில்** in the morning, **மாலையில்** in the evening, **தினமும்** every day'),
      ex.mcAnswer('"நான் டிவி பார்க்கிறேன்" means...', 'I watch TV', ['I listen to the TV', 'I play TV'], 0),
      ex.cloze('அவன் இசை ___.', 'கேட்கிறான்', ['கேட்கிறான்', 'கேட்கிறோம்', 'கேட்கிறேன்'], 'He listens to music.'),
      ex.cloze('நாங்கள் நிறைய வேலை ___.', 'செய்கிறோம்', ['செய்கிறேன்', 'செய்கிறோம்', 'செய்கிறாள்'], 'We work a lot.'),
      adult
        ? ex.reading('ஒரு நாள்', 'என் பெயர் அமித். நான் கோயம்புத்தூரில் ஒரு அலுவலகத்தில் வேலை செய்கிறேன். காலையில் நான் வானொலி கேட்கிறேன். மாலையில் நான் என் மனைவியுடன் படம் பார்க்கிறேன். ஞாயிறு அன்று நாங்கள் டென்னிஸ் விளையாடுகிறோம்.', [q('Where does Amit work?', 'In an office', ['In a shop', 'At home']), q('What do they do on Sundays?', 'They play tennis', ['They watch a film', 'They work'], 1)])
        : ex.reading('என் வாரம்', 'வணக்கம், நான் சோயா. நான் பள்ளியில் படிக்கிறேன். புதன் அன்று நான் கூடைப்பந்து விளையாடுகிறேன். மாலையில் நான் இசை கேட்கிறேன், வீடியோ பார்க்கிறேன்.', [q('When does Zoya play basketball?', 'On Wednesdays', ['On Saturdays', 'Every evening']), q('What does she do in the evening?', 'Listens to music and watches videos', ['Plays basketball', 'Studies'], 2)]),
      ex.errorSpotting('நாங்கள் தமிழ் பேசுகிறான்.', 2, 'பேசுகிறோம்', 'With நாங்கள் (we), the verb ends in -ஓம்: நாங்கள் தமிழ் பேசுகிறோம்.'),
      ex.dictation('நீ கிரிக்கெட் விளையாடுகிறாயா?', ['நீ கிரிக்கெட் விளையாடுகிறாயா?', 'nee cricket vilaiyaadugiraayaa', 'nee cricket vilayadugirayaa', 'nee cricket vilaiyadugiraya']),
      ex.speakSentence(adult ? 'நான் அலுவலகத்தில் வேலை செய்கிறேன்.' : 'நான் தமிழ் கற்றுக்கொள்கிறேன்.', { display: adult ? 'நான் அலுவலகத்தில் வேலை செய்கிறேன்.' : 'நான் தமிழ் கற்றுக்கொள்கிறேன்.', translation: adult ? 'I work in an office.' : 'I am learning Tamil.', acceptAlso: adult ? ['naan aluvalagaththil velai seygiren'] : ['naan tamil katrukkolgiren'] }),
    ]),
  ]);
}

function questions(adult: boolean): UnitDraft {
  const doYou = adult ? 'நீங்கள் தமிழ் பேசுகிறீர்களா?' : 'நீ தமிழ் பேசுகிறாயா?';
  const howAre = adult ? 'நீங்கள் எப்படி இருக்கிறீர்கள்?' : 'நீ எப்படி இருக்கிறாய்?';
  return unit({ title: 'Asking questions', description: '-ஆ at the end, and the question words.', objectives: ['Ask yes/no questions', 'Use எங்கே, எப்போது, எப்படி, எவ்வளவு, யார்'], skills: ['grammar', 'speaking'], imageId: 'map_pin' }, [
    lesson({ title: 'எங்கே? எப்போது?', objectives: ['Ask yes/no questions', 'Use question words'], skill: 'grammar', words: ['என்ன', 'எங்கே', 'எப்போது'] }, [
      ex.grammarNote('Asking', `- For a yes/no question, add **-ஆ** to the end of the sentence: **${doYou}** Do you speak Tamil?\n- Question words go just before the verb: **நீங்கள் எங்கே வசிக்கிறீர்கள்?** Where do you live?\n\n**என்ன** what, **எங்கே** where, **எப்போது** when, **எப்படி** how, **எவ்வளவு** how much, **யார்** who, **ஏன்** why.`),
      ex.mcAnswer('"ரயில் நிலையம் எங்கே?" means...', 'Where is the station?', ['When is the train?', 'How is the station?'], 0),
      ex.mcAnswer('Which word asks "how much"?', 'எவ்வளவு', ['எப்படி', 'எப்போது'], 2),
      ex.cloze('உன் பெயர் ___?', 'என்ன', ['என்ன', 'எங்கே', 'எப்போது'], 'What is your name?'),
      ex.cloze('நீங்கள் ___ வசிக்கிறீர்கள்?', 'எங்கே', ['யார்', 'எங்கே', 'எவ்வளவு'], 'Where do you live?'),
      ex.cloze('இவர் ___?', 'யார்', ['யார்', 'எப்போது', 'எவ்வளவு'], 'Who is this?'),
      ex.tiles('Do you speak Tamil?', ['நீங்கள்', 'தமிழ்', 'பேசுகிறீர்களா?'], ['எங்கே', 'இல்லை']),
      ex.mcAnswer('How do you turn "நீ வருகிறாய்" (you are coming) into a question?', 'நீ வருகிறாயா?', ['நீ வருகிறாய் என்ன?', 'என்ன நீ வருகிறாய்?'], 1),
      ex.soundPick('எப்போது?', ['எப்போது?', 'எப்படி?', 'எங்கே?'], 'Which question word do you hear?'),
      ex.typeAnswer('Write "Where?" in Tamil.', ['எங்கே', 'enge', 'engey', 'engae']),
      ex.dictation('இது எவ்வளவு?', ['இது எவ்வளவு?', 'idhu evvalavu', 'ithu evvalavu', 'idhu evlo']),
      ex.speakSentence(howAre, { display: howAre, translation: 'How are you?', acceptAlso: adult ? ['neengal eppadi irukkireergal'] : ['nee eppadi irukkiraai'] }),
    ]),
  ]);
}

function ordering(adult: boolean): UnitDraft {
  return unit({ title: adult ? 'At the restaurant' : 'At the snack stall', description: 'Order food and drink, ask the price and ask for the bill.', objectives: ['Order politely with வேண்டும் and கொடுங்கள்', 'Understand prices'], skills: ['speaking', 'listening'], goalTags: ['travel', 'everyday'], imageId: 'tea' }, [
    lesson({ title: 'எனக்கு ... வேண்டும்', objectives: ['Order politely'], skill: 'speaking', words: ['வேண்டும்', 'கொடுங்கள்'] }, [
      ex.grammarNote('Ordering', '- **எனக்கு ஒரு காபி வேண்டும்.** I want a coffee.\n- **ஒரு டீ கொடுங்கள்.** Please give me a tea. (**கொடுங்கள்** is the polite "give".)\n- **இது எவ்வளவு?** How much is this?\n- **பில் கொடுங்கள்.** The bill, please.\n- **வேறு ஏதாவது?** Anything else?'),
      withImage(ex.mcAnswer('How do you ask politely for a tea?', 'ஒரு டீ கொடுங்கள்.', ['டீ!', 'நான் டீ.'], 0), 'tea'),
      withImage(ex.mcAnswer('"பில் கொடுங்கள்" means...', 'The bill, please', ['The menu, please', 'More water, please'], 1), 'money'),
      withImage(ex.cloze('எனக்கு ஒரு வாழைப்பழம் ___.', 'வேண்டும்', ['வேண்டும்', 'பிடிக்கும்', 'இருக்கிறேன்'], 'I want a banana.'), 'banana'),
      ex.soundPick('இது எவ்வளவு?', ['இது எவ்வளவு?', 'இது எப்படி?', 'இது எப்போது?'], 'Which question do you hear?'),
      ex.listening([{ speaker: 'பணியாளர்', text: 'வணக்கம்! உங்களுக்கு என்ன வேண்டும்?' }, { speaker: 'வாடிக்கையாளர்', text: 'வணக்கம். ஒரு டீயும் இரண்டு வடையும் கொடுங்கள்.' }, { speaker: 'பணியாளர்', text: 'சரி. அறுபது ரூபாய்.' }], [q('What does the customer order?', 'A tea and two vadas', ['A coffee and two vadas', 'Two teas and a vada']), q('How much is it?', '60 rupees', ['16 rupees', '70 rupees'], 1)]),
      ex.conversation('Ordering', [
        turn.npc('வணக்கம்! உங்களுக்கு என்ன வேண்டும்?', 'Hello! What would you like?'),
        turn.user([['வணக்கம். ஒரு ஃபில்டர் காபி கொடுங்கள்.', true, 'Polite and clear.'], ['காபி.', false, 'Too short. Start with வணக்கம் and use கொடுங்கள்.'], ['என்னிடம் காபி இருக்கிறது.', false, 'That means you have coffee.']]),
        turn.npc('இதோ. வேறு ஏதாவது?', 'Here you are. Anything else?'),
        turn.user([['இல்லை, நன்றி. பில் கொடுங்கள்.', true, 'Perfect.'], ['வணக்கம், போய் வருகிறேன்.', false, 'Ask for the bill: பில் கொடுங்கள்.'], ['ஆமாம், எனக்குப் பசிக்கிறது.', false, 'Then say what you would like to eat.']]),
      ]),
      ex.dictation('ஒரு காபி கொடுங்கள்.', ['ஒரு காபி கொடுங்கள்.', 'oru coffee kodungal', 'oru kaapi kodungal', 'oru kapi kodungal']),
      ex.speakSentence('பில் கொடுங்கள்.', { display: 'பில் கொடுங்கள்.', translation: 'The bill, please.', acceptAlso: ['bill kodungal'] }),
    ]),
  ]);
}

function hobbies(): UnitDraft {
  return unit({ title: 'Free time', description: 'Sports, music and what you do on holidays.', objectives: ['Say what you play and do', 'Use விளையாடு, வாசி and ஓட்டு'], skills: ['vocabulary', 'speaking'], imageId: 'ball' }, [
    lesson({ title: 'நான் கிரிக்கெட் விளையாடுகிறேன்', objectives: ['Talk about sports and hobbies'], skill: 'vocabulary', words: ['விளையாடு', 'வாசி', 'ஓட்டு'] }, [
      ex.grammarNote('Free time', '- **விளையாடு** to play a game or sport: **நான் கிரிக்கெட் விளையாடுகிறேன்.**\n- **வாசி** to play an instrument: **அவள் கிட்டார் வாசிக்கிறாள்.**\n- **ஓட்டு** to ride or drive: **நாங்கள் சைக்கிள் ஓட்டுகிறோம்.**\n- **எனக்கு நடனம் ஆடப் பிடிக்கும்.** I like dancing.\n- **விடுமுறை நாளில்** on a day off'),
      withImage(ex.cloze('நான் கிரிக்கெட் ___.', 'விளையாடுகிறேன்', ['விளையாடுகிறேன்', 'வாசிக்கிறேன்', 'குடிக்கிறேன்'], 'I play cricket.'), 'ball'),
      withImage(ex.cloze('அவள் கிட்டார் ___.', 'வாசிக்கிறாள்', ['விளையாடுகிறாள்', 'வாசிக்கிறாள்', 'சாப்பிடுகிறாள்'], 'She plays the guitar.'), 'guitar'),
      withImage(ex.cloze('நாங்கள் சைக்கிள் ___.', 'ஓட்டுகிறோம்', ['ஓட்டுகிறோம்', 'விளையாடுகிறோம்', 'வாசிக்கிறோம்'], 'We ride bikes.'), 'bike'),
      ex.mcAnswer('"எனக்கு நீச்சல் பிடிக்கும்" means...', 'I like swimming', ['I like football', 'I like dancing'], 0),
      ex.listening([{ speaker: 'நிலா', text: 'விடுமுறை நாளில் நான் என் தம்பியுடன் சைக்கிள் ஓட்டுகிறேன். ஞாயிறு அன்று நான் பியானோ வாசிக்கிறேன்.' }], [q('What does Nila do with her brother?', 'Cycling', ['Piano', 'Cricket']), q('When does she play the piano?', 'On Sundays', ['On Saturdays', 'Every day'], 1)]),
      ex.tiles('I like dancing.', ['எனக்கு', 'நடனம்', 'ஆடப்', 'பிடிக்கும்.'], ['நான்', 'இல்லை']),
      ex.dictation('நீ என்ன விளையாட்டு விளையாடுகிறாய்?', ['நீ என்ன விளையாட்டு விளையாடுகிறாய்?', 'nee enna vilaiyaattu vilaiyaadugiraai', 'nee enna vilayattu vilayadugirai']),
      ex.speakSentence('நான் கால்பந்து விளையாடுகிறேன்.', { display: 'நான் கால்பந்து விளையாடுகிறேன்.', translation: 'I play football.', acceptAlso: ['naan kaalpandhu vilaiyaadugiren'] }),
    ]),
  ]);
}

function directions(): UnitDraft {
  return unit({ title: 'Finding your way', description: 'Ask where something is and follow simple directions.', objectives: ['Ask for directions', 'Understand இடது, வலது, நேராக'], skills: ['listening', 'speaking'], goalTags: ['travel'], imageId: 'map_pin' }, [
    lesson({ title: '... எங்கே?', objectives: ['Ask the way', 'Follow directions'], skill: 'listening', words: ['இடது', 'வலது', 'நேராக'] }, [
      ex.grammarNote('Directions', "- **மன்னிக்கவும், ரயில் நிலையம் எங்கே?** Excuse me, where is the station?\n- **இடது** left, **வலது** right, **நேராக** straight on\n- **திரும்புங்கள்** turn (polite): **வலது பக்கம் திரும்புங்கள்** turn right\n- **அருகில்** nearby, **தூரம்** far\n- **ஐந்து நிமிட தூரம்.** It's five minutes away."),
      ex.mcAnswer('"வலது பக்கம் திரும்புங்கள்" means...', 'Turn right', ['Turn left', 'Go straight on'], 0),
      ex.mcAnswer('How do you say "straight on"?', 'நேராக', ['வலது', 'இடது'], 2),
      ex.soundPick('இடது', ['இடது', 'வலது', 'நேராக'], 'Which direction do you hear?'),
      ex.soundPick('நேராக', ['வலது', 'நேராக', 'இடது'], 'Which direction do you hear?'),
      ex.cloze('மன்னிக்கவும், ரயில் நிலையம் ___?', 'எங்கே', ['எங்கே', 'யார்', 'எப்போது'], 'Excuse me, where is the station?'),
      ex.listening([{ speaker: 'பயணி', text: 'மன்னிக்கவும், பார்க் ஹோட்டல் எங்கே?' }, { speaker: 'பெண்', text: 'நேராகப் போங்கள், பிறகு இடது பக்கம் திரும்புங்கள். பத்து நிமிட தூரம்.' }], [q('First, the traveller should go...', 'straight on', ['left', 'right']), q('Then turn...', 'left', ['right', 'back'], 0), q('How far is it?', '10 minutes', ['2 minutes', '20 minutes'], 1)]),
      ex.typeAnswer('Write "left" in Tamil.', ['இடது', 'idathu', 'idadhu', 'edathu']),
      ex.speakSentence('மன்னிக்கவும், ஹோட்டல் எங்கே?', { display: 'மன்னிக்கவும், ஹோட்டல் எங்கே?', translation: 'Excuse me, where is the hotel?', acceptAlso: ['mannikkavum hotel enge'] }),
    ]),
  ]);
}

function time(): UnitDraft {
  return unit({ title: 'Time', description: 'Tell the time and say when things happen.', objectives: ['Ask and tell the time', 'Use கால், அரை and முக்கால்'], skills: ['vocabulary', 'listening'], goalTags: ['work', 'travel', 'everyday'], imageId: 'clock' }, [
    lesson({ title: 'மணி என்ன?', objectives: ['Tell the time'], skill: 'vocabulary', words: ['மணி', 'அரை', 'கால்'] }, [
      ex.grammarNote('Telling the time', "- **மணி என்ன?** What time is it?\n- **மணி மூன்று.** It's three o'clock. (You can also say **மூன்று மணி**.)\n- **மூன்றே கால்** quarter past three\n- **மூன்றரை** half past three\n- **மூன்றே முக்கால்** quarter to four (word for word: three and three quarters)\n- **காலை** morning, **மதியம்** afternoon, **மாலை** evening, **இரவு** night"),
      withImage(ex.mcAnswer('"மணி மூன்று" means...', "It's three o'clock", ["It's half past three", "It's three minutes"], 0), 'clock'),
      ex.mcAnswer('"நான்கரை" means...', 'half past four', ['quarter past four', 'quarter to four'], 1),
      ex.cloze('மணி எட்டே ___.', 'கால்', ['கால்', 'முக்கால்', 'மணி'], "It's quarter past eight."),
      ex.soundPick('மணி எட்டு.', ['மணி எட்டு.', 'மணி பத்து.', 'மணி ஆறு.'], 'What time do you hear?'),
      ex.mcAnswer('Your train is at "மாலை ஐந்து மணி". That is...', '5 pm', ['5 am', '7 pm'], 2),
      ex.typeAnswer('Write "It is one o\'clock."', ['மணி ஒன்று', 'ஒரு மணி', 'mani ondru', 'oru mani']),
      ex.dictation('மணி ஒன்பது.', ['மணி ஒன்பது.', 'mani onbadhu', 'mani onbathu']),
      ex.speakSentence('மணி என்ன?', { display: 'மணி என்ன?', translation: 'What time is it?', acceptAlso: ['mani enna'] }),
    ]),
  ]);
}

/** Teen T3 / adult A1 units. */
export function proSentenceUnits(adult: boolean): UnitDraft[] {
  const shared = [introductions(adult), being(adult), having(adult), likesAndNo(adult), verbs(adult), questions(adult)];
  return adult ? [...shared, ordering(true), directions(), time()] : [...shared, hobbies(), ordering(false)];
}

// ------------------------------------------------------------------ kids

function kidsHello(): UnitDraft {
  return unit({ title: 'வணக்கம்!', description: 'Say hello, your name and bye-bye.', objectives: ['Say வணக்கம் and டாட்டா', 'Say your name'], skills: ['speaking', 'listening'], imageId: 'kid' }, [
    lesson({ title: 'வணக்கம், டாட்டா', objectives: ['Say hello and bye-bye'], skill: 'speaking', words: ['வணக்கம்', 'டாட்டா', 'நன்றி'] }, [
      withImage(ex.grammarNote('Hello!', '**வணக்கம்!** means hello. Put your hands together!\n\n**டாட்டா!** means bye-bye.\n\n**நன்றி!** means thank you.'), 'kid'),
      ex.soundPick('வணக்கம்', ['வணக்கம்', 'டாட்டா', 'நன்றி'], 'Which word do you hear?'),
      ex.soundPick('டாட்டா', ['நன்றி', 'டாட்டா', 'வணக்கம்'], 'Which word do you hear?'),
      ex.soundPick('நன்றி', ['டாட்டா', 'வணக்கம்', 'நன்றி'], 'Which word do you hear?'),
      ex.speakWord('வணக்கம்', { display: 'வணக்கம்!', imageId: 'kid', acceptAlso: ['vanakkam'] }),
      ex.speakWord('டாட்டா', { display: 'டாட்டா!', acceptAlso: ['tata', 'taata'] }),
      ex.speakWord('நன்றி', { display: 'நன்றி!', imageId: 'heart', acceptAlso: ['nandri', 'nanri'] }),
    ]),
    lesson({ title: 'என் பெயர்...', objectives: ['Say your name'], skill: 'speaking', words: ['என் பெயர்'] }, [
      withImage(ex.grammarNote('My name', '**என் பெயர் கவின்.** My name is Kavin.\n\n**உன் பெயர் என்ன?** What is your name?'), 'boy'),
      ex.soundPick('என் பெயர் லீலா.', ['என் பெயர் லீலா.', 'என் பெயர் லதா.', 'என் பெயர் மீனா.'], 'Who is it?'),
      withImage(ex.mcAnswer('The girl says her name. What does she say?', 'என் பெயர் எம்மா.', ['டாட்டா எம்மா.', 'நன்றி எம்மா.'], 0), 'girl'),
      ex.speakSentence('என் பெயர் கவின்.', { display: 'என் பெயர் கவின்.', acceptAlso: ['en peyar kavin'] }),
      ex.speakSentence('உன் பெயர் என்ன?', { display: 'உன் பெயர் என்ன?', audioFirst: true, acceptAlso: ['un peyar enna'] }),
      ex.conversation('Hello, friend!', [
        turn.npc('வணக்கம்! என் பெயர் யாழினி.', "Hello! I'm Yazhini."),
        turn.user([['வணக்கம் யாழினி! என் பெயர் சாம்.', true, 'Super!'], ['டாட்டா!', false, 'That means bye-bye.']]),
        turn.npc('டாட்டா, சாம்!', 'Bye, Sam!'),
        turn.user([['டாட்டா!', true, 'Well done!'], ['வணக்கம்!', false, 'Yazhini is leaving. Say bye-bye.']]),
      ]),
    ]),
  ]);
}

function kidsIdhu(): UnitDraft {
  const items: Array<[string, string, string]> = [['பூனை', 'cat', 'poonai'], ['ஆப்பிள்', 'apple', 'aappil'], ['நாய்', 'dog', 'naai'], ['பூ', 'flower', 'poo'], ['வீடு', 'house', 'veedu'], ['மீன்', 'fish', 'meen']];
  const words = items.map(([w]) => w);
  const ex1: ExerciseDraft[] = [withImage(ex.grammarNote('இது ...', '**இது பூனை!** This is a cat.\n\n**இது ஆப்பிள்!** This is an apple.\n\nTamil has no word for "a" and no "is". Just say **இது** (this) and the word.'), 'cat')];
  items.forEach(([w, img], i) => ex1.push(withImage(ex.cloze('இது ___.', w, [w, ...words.filter((x) => x !== w).slice(i % 3, (i % 3) + 2)]), img)));
  ex1.push(ex.speakSentence('இது பூனை.', { display: 'இது பூனை!', imageId: 'cat', acceptAlso: ['idhu poonai', 'ithu poonai'] }));
  const ex2: ExerciseDraft[] = items.map(([w, img], i) => ex.listenTap(`இது ${w}.`, img, items.filter((x) => x[1] !== img).map((x) => x[1]).slice(i % 3, (i % 3) + 2), i % 3));
  ex2.push(ex.speakSentence('இது பூ.', { display: 'இது பூ!', imageId: 'flower', acceptAlso: ['idhu poo', 'ithu poo'] }));
  return unit({ title: 'இது என்ன?', description: 'Say what things are with இது ...', objectives: ['Say இது ...', 'Find the picture you hear'], skills: ['speaking', 'listening'], imageId: 'cat' }, [
    lesson({ title: 'இது பூனை!', objectives: ['Say இது ...'], skill: 'vocabulary', words: ['இது'] }, ex1),
    lesson({ title: 'What is it?', objectives: ['Listen and find the picture'], skill: 'listening' }, ex2),
  ]);
}

function kidsPidikkum(): UnitDraft {
  return unit({ title: 'எனக்குப் பிடிக்கும்!', description: 'Say what you like to eat.', objectives: ['Say எனக்கு ... பிடிக்கும்', 'Understand what friends like'], skills: ['speaking', 'listening'], imageId: 'mango' }, [
    lesson({ title: 'எனக்கு மாம்பழம் பிடிக்கும்', objectives: ['Say what you like'], skill: 'speaking', words: ['எனக்கு', 'பிடிக்கும்'] }, [
      withImage(ex.grammarNote('I like', '**எனக்கு ... பிடிக்கும்** means *I like...*\n\n**எனக்கு மாம்பழம் பிடிக்கும்!** I like mangoes.\n\n**எனக்கு ... பிடிக்காது** means *I don\'t like...*'), 'heart'),
      ex.listenTap('எனக்கு மாம்பழம் பிடிக்கும்.', 'mango', ['banana', 'apple'], 0),
      ex.listenTap('எனக்கு வாழைப்பழம் பிடிக்கும்.', 'banana', ['grapes', 'milk'], 1),
      ex.listenTap('எனக்கு திராட்சை பிடிக்கும்.', 'grapes', ['apple', 'carrot'], 2),
      ex.listenTap('எனக்கு பால் பிடிக்கும்.', 'milk', ['water', 'egg'], 1),
      withImage(ex.mcAnswer('Tom likes bananas. He says...', 'எனக்கு வாழைப்பழம் பிடிக்கும்!', ['எனக்கு வாழைப்பழம் பிடிக்காது.', 'இது பூனை.'], 0), 'banana'),
      ex.speakSentence('எனக்கு மாம்பழம் பிடிக்கும்.', { display: 'எனக்கு மாம்பழம் பிடிக்கும்!', imageId: 'mango', acceptAlso: ['enakku maambazham pidikkum'] }),
      ex.speakSentence('எனக்கு பால் பிடிக்கும்.', { display: 'எனக்கு பால் பிடிக்கும்!', imageId: 'milk', acceptAlso: ['enakku paal pidikkum'] }),
    ]),
  ]);
}

function kidsEppadi(): UnitDraft {
  return unit({ title: 'எப்படி இருக்கிறாய்?', description: 'Say how you feel.', objectives: ['Ask எப்படி இருக்கிறாய்?', 'Say how you feel'], skills: ['speaking', 'listening'], imageId: 'happy' }, [
    lesson({ title: 'நான் நன்றாக இருக்கிறேன்!', objectives: ['Say how you feel'], skill: 'speaking', words: ['நன்றாக', 'மகிழ்ச்சி', 'சோகம்'] }, [
      withImage(ex.grammarNote('How are you?', '**எப்படி இருக்கிறாய்?** How are you?\n\n**நான் நன்றாக இருக்கிறேன்!** I\'m fine!\n\n**நான் மகிழ்ச்சியாக இருக்கிறேன்.** I\'m happy.\n\n**நான் சோகமாக இருக்கிறேன்.** I\'m sad.'), 'happy'),
      ex.listenTap('நான் மகிழ்ச்சியாக இருக்கிறேன்.', 'happy', ['sad', 'angry'], 0),
      ex.listenTap('நான் சோகமாக இருக்கிறேன்.', 'sad', ['happy', 'angry'], 1),
      ex.soundPick('நான் நன்றாக இருக்கிறேன்!', ['நான் நன்றாக இருக்கிறேன்!', 'டாட்டா!', 'நன்றி!'], 'What do you hear?'),
      withImage(ex.mcAnswer('Your friend is sad. Which word?', 'சோகம்', ['மகிழ்ச்சி', 'வணக்கம்'], 2), 'sad'),
      ex.conversation('எப்படி இருக்கிறாய்?', [
        turn.npc('வணக்கம்! எப்படி இருக்கிறாய்?', 'Hi! How are you?'),
        turn.user([['நான் நன்றாக இருக்கிறேன், நன்றி!', true, 'Super!'], ['என் பெயர் நன்றாக.', false, 'Try: நான் நன்றாக இருக்கிறேன்!']]),
      ]),
      ex.speakSentence('நான் நன்றாக இருக்கிறேன்!', { display: 'நான் நன்றாக இருக்கிறேன்!', imageId: 'happy', acceptAlso: ['naan nandraaga irukkiren'] }),
      ex.speakSentence('நான் மகிழ்ச்சியாக இருக்கிறேன்.', { display: 'நான் மகிழ்ச்சியாக இருக்கிறேன்!', imageId: 'happy', acceptAlso: ['naan magizhchiyaaga irukkiren'] }),
    ]),
  ]);
}

export function kidsSentenceUnits(): UnitDraft[] {
  return [kidsHello(), kidsIdhu(), kidsPidikkum(), kidsEppadi()];
}
