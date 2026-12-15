import type { ExerciseDraft } from '../../types';
import { ex, lesson, question, turn, unit, type UnitDraft } from '../en/builders';
import { withImage } from '../en/kids/helpers';

/**
 * First conversations and first grammar. Teens use "du" with friends; adults learn "Sie" first because they need it
 * with strangers, at work and when travelling. Kids get short sentences with pictures in `kidsSentenceUnits`.
 * Typed answers also accept ae, oe, ue and ss for ä, ö, ü and ß (the language rules fold them).
 */

const q = (prompt: string, answer: string, distractors: string[], pos = 0) => question(prompt, answer, distractors, pos);

// ------------------------------------------------------------------ teens and adults

function introductions(adult: boolean): UnitDraft {
  const askName = adult ? 'Wie heißen Sie?' : 'Wie heißt du?';
  const askHow = adult ? 'Wie geht es Ihnen?' : "Wie geht's?";
  return unit({ title: 'Introduce yourself', description: 'Say hello, give your name and age, and ask how someone is.', objectives: ['Say your name', 'Say your age', 'Ask how someone is'], skills: ['speaking', 'listening', 'vocabulary'], imageId: 'heart' }, [
    lesson({ title: 'Ich heiße...', objectives: ['Say and ask names'], skill: 'speaking', words: ['ich heiße', 'freut mich'] }, [
      ex.grammarNote('Saying your name', `- **Ich heiße Lena.** My name is Lena.\n- **Ich bin Tom.** I'm Tom.\n- **${askName}** What is your name?\n- **Freut mich!** Nice to meet you.\n\n${adult ? 'Use **Sie** (always with a capital S) with people you do not know, at work and in shops. **Du** is for friends, family and children.' : 'Use **du** with friends and family. Use **Sie** with teachers and adults you do not know.'}`),
      ex.mcAnswer('How do you say "My name is Tom"?', 'Ich heiße Tom.', ['Ich heißt Tom.', 'Du heißt Tom.'], 0),
      ex.cloze('Ich ___ Sophie.', 'heiße', ['heiße', 'heißt', 'heißen'], 'My name is Sophie.'),
      ex.mcAnswer(`What does "${askName}" mean?`, 'What is your name?', ['How are you?', 'Where are you from?'], 1),
      ex.tiles('My name is Jonas.', ['Ich', 'heiße', 'Jonas.'], ['bin', 'du']),
      ex.soundPick('Freut mich!', ['Freut mich!', 'Frag mich!', 'Freund!'], 'What do you hear?'),
      ex.typeAnswer('Write "Nice to meet you" in German.', ['freut mich']),
      ex.dictation('Ich heiße Paul.', ['Ich heiße Paul.', 'ich heisse paul']),
      ex.speakSentence('Hallo, ich heiße Anna.', { display: 'Hallo, ich heiße Anna.', translation: 'Hello, my name is Anna.', acceptAlso: ['hallo ich heisse anna'] }),
      ex.speakSentence(askName, { display: askName, translation: 'What is your name?', audioFirst: true }),
    ]),
    lesson({ title: 'Ich bin ... Jahre alt', objectives: ['Say your age', 'Ask how someone is'], skill: 'speaking', words: ['Jahre', 'alt'] }, [
      ex.grammarNote('Age and how you are', `- **Ich bin sechzehn Jahre alt.** I am sixteen years old. (Or just **Ich bin sechzehn.**)\n- **${askHow}** How are you?\n- **Gut, danke. Und ${adult ? 'Ihnen' : 'dir'}?** Fine, thanks. And you?\n- **Sehr gut!** Very good! **Es geht.** So-so.`),
      ex.mcAnswer('How do you say "I am ten"?', 'Ich bin zehn Jahre alt.', ['Ich habe zehn Jahre.', 'Ich bin zehn Jahr alt.'], 2, 'German uses sein (to be) for age, like English.'),
      ex.cloze('Ich bin fünfzehn ___ alt.', 'Jahre', ['Jahre', 'Jahr', 'alt'], 'I am fifteen years old.'),
      ex.errorSpotting('Ich habe zwanzig Jahre alt.', 1, 'bin', 'Age uses sein: ich bin zwanzig Jahre alt.'),
      ex.mcAnswer(`Someone asks "${askHow}". What is a good answer?`, 'Gut, danke.', ['Ich heiße Max.', 'Ich bin zwölf.'], 0),
      ex.tiles('I am twelve years old.', ['Ich', 'bin', 'zwölf', 'Jahre', 'alt.'], ['habe', 'ist']),
      ex.listening([{ speaker: 'Leon', text: 'Hallo! Ich heiße Leon. Ich bin vierzehn Jahre alt. Und du?' }, { speaker: 'Mia', text: 'Hallo Leon! Ich heiße Mia. Ich bin fünfzehn.' }], [q('How old is Leon?', '14', ['15', '4']), q('What is the girl called?', 'Mia', ['Leon', 'Anna'], 1)]),
      ex.dictation('Gut, danke.'),
      ex.speakSentence('Ich bin zwanzig Jahre alt.', { display: 'Ich bin zwanzig Jahre alt.', translation: 'I am twenty.', acceptAlso: ['ich bin 20 jahre alt'] }),
      ex.conversation(adult ? 'Meeting a colleague' : 'Meeting a new friend', [
        turn.npc(adult ? 'Guten Tag! Ich heiße Klara Weber. Und Sie?' : 'Hi! Ich bin Lukas. Und du?', adult ? 'Hello! My name is Klara Weber. And you?' : "Hi! I'm Lukas. And you?"),
        turn.user([['Ich heiße Sam. Freut mich!', true, 'Perfect: your name and a friendly "nice to meet you".'], ['Ich habe Sam.', false, 'Use "ich heiße" for your name.'], ['Tschüss!', false, 'That means bye.']]),
        turn.npc(adult ? 'Freut mich auch. Wie geht es Ihnen?' : "Freut mich. Wie geht's?", 'Nice to meet you. How are you?'),
        turn.user([['Sehr gut, danke.', true, 'Great answer.'], ['Ich bin sechzehn.', false, 'They asked how you are.'], ['Ja, nein.', false, 'Try "Sehr gut, danke".']]),
      ]),
    ]),
  ]);
}

function sein(adult: boolean): UnitDraft {
  return unit({ title: 'Sein: to be', description: 'Ich bin, du bist, er ist... and saying where you are from.', objectives: ['Use every form of sein', 'Say where you come from and where you live'], skills: ['grammar', 'speaking'], imageId: 'boy' }, [
    lesson({ title: 'Ich bin, du bist, er ist', objectives: ['Learn the forms of sein'], skill: 'grammar', words: ['sein', 'ich bin'] }, [
      ex.grammarNote('Sein (to be)', '- **ich bin** I am\n- **du bist** you are (friend)\n- **er / sie / es ist** he / she / it is\n- **wir sind** we are\n- **ihr seid** you are (friends, more than one)\n- **sie sind** they are, **Sie sind** you are (polite)\n\nNo "a" before a job: **Ich bin Lehrerin.** I am a teacher.'),
      ex.cloze('Ich ___ Student.', 'bin', ['bin', 'bist', 'ist'], 'I am a student.'),
      ex.cloze('Du ___ sehr nett.', 'bist', ['bin', 'bist', 'sind'], 'You are very nice.'),
      ex.cloze('Sie ___ Ärztin.', 'ist', ['bist', 'ist', 'seid'], 'She is a doctor.'),
      ex.cloze('Wir ___ in Berlin.', 'sind', ['sind', 'seid', 'ist'], 'We are in Berlin.'),
      ex.cloze('Ihr ___ Freunde.', 'seid', ['sind', 'seid', 'bist'], 'You are friends.'),
      ex.mcAnswer('Which form goes with "wir"?', 'sind', ['seid', 'ist'], 0),
      ex.tiles('We are friends.', ['Wir', 'sind', 'Freunde.'], ['seid', 'ist']),
      ex.typeAnswer('Write "I am a student." (Student)', ['ich bin student', 'ich bin studentin']),
      ex.speakSentence('Ich bin müde.', { display: 'Ich bin müde.', translation: 'I am tired.', acceptAlso: ['ich bin muede'] }),
    ]),
    lesson({ title: 'Ich komme aus...', objectives: ['Say where you come from and where you live'], skill: 'speaking', words: ['kommen', 'wohnen'] }, [
      ex.grammarNote('Where you are from', `- **Ich komme aus Indien.** I come from India.\n- **Ich wohne in Chennai.** I live in Chennai.\n- **Woher kommst du?** / **Woher kommen Sie?** Where are you from?\n- **Wo wohnst du?** / **Wo wohnen Sie?** Where do you live?\n\nThe verb is always the **second** idea in a sentence: *Ich **komme** aus Indien.*${adult ? '' : ''}`),
      ex.cloze('Ich komme ___ Indien.', 'aus', ['aus', 'in', 'von'], 'I come from India.'),
      ex.cloze('Ich wohne ___ München.', 'in', ['aus', 'in', 'zu'], 'I live in Munich.'),
      ex.mcAnswer('How do you ask a friend "Where are you from?"', 'Woher kommst du?', ['Wo wohnst du?', 'Wie heißt du?'], 1),
      ex.errorSpotting('Ich komme in Indien.', 2, 'aus', 'Use aus for where you come from: Ich komme aus Indien.'),
      ex.typeAnswer('Write "I live in Berlin."', ['ich wohne in berlin']),
      ex.reading('Neue Klasse', 'Hallo! Ich heiße Ravi. Ich komme aus Indien, aus Chennai. Ich bin Student in Hamburg. Meine Freundin Julia kommt aus Österreich. Sie wohnt in Wien.', [q('Where is Ravi from?', 'Chennai', ['Hamburg', 'Vienna']), q('Where does Julia live?', 'Vienna', ['Chennai', 'Hamburg'], 2), q('What does Ravi do?', 'He is a student', ['He is a teacher', 'He is a doctor'], 1)]),
      ex.dictation('Sie kommt aus Spanien.'),
      ex.speakSentence('Ich komme aus Indien.', { display: 'Ich komme aus Indien.', translation: 'I come from India.' }),
    ]),
  ]);
}

function haben(adult: boolean): UnitDraft {
  return unit({ title: 'Haben: to have', description: 'Ich habe, du hast, er hat... and einen, eine, ein.', objectives: ['Use every form of haben', 'Say what you have with einen, eine, ein'], skills: ['grammar', 'speaking'], imageId: 'gift' }, [
    lesson({ title: 'Ich habe, du hast, er hat', objectives: ['Learn the forms of haben'], skill: 'grammar', words: ['haben', 'ich habe'] }, [
      ex.grammarNote('Haben (to have)', '- **ich habe** I have\n- **du hast** you have\n- **er / sie / es hat** he / she / it has\n- **wir haben** we have\n- **ihr habt** you have (friends)\n- **sie / Sie haben** they have / you have (polite)'),
      ex.cloze('Ich ___ einen Hund.', 'habe', ['habe', 'hast', 'hat'], 'I have a dog.'),
      ex.cloze('Du ___ eine Schwester?', 'hast', ['habe', 'hast', 'hat'], 'Do you have a sister?'),
      ex.cloze('Er ___ zwei Katzen.', 'hat', ['hast', 'hat', 'haben'], 'He has two cats.'),
      ex.cloze('Wir ___ ein Auto.', 'haben', ['habt', 'haben', 'hat'], 'We have a car.'),
      ex.cloze('Ihr ___ einen Garten.', 'habt', ['habt', 'haben', 'hast'], 'You have a garden.'),
      ex.soundPick('er hat', ['er hat', 'er hatte', 'er ist'], 'Which do you hear?'),
      ex.tiles('I have a brother.', ['Ich', 'habe', 'einen', 'Bruder.'], ['bin', 'ein']),
      ex.dictation('Wir haben Hunger.'),
      ex.speakSentence('Ich habe eine Katze.', { display: 'Ich habe eine Katze.', translation: 'I have a cat.', imageId: 'cat' }),
    ]),
    lesson({ title: 'Einen, eine, ein', objectives: ['Say what you have and do not have'], skill: 'grammar', words: ['einen', 'kein'] }, [
      ex.grammarNote('Einen, eine, ein', `After **haben**, masculine **ein** becomes **einen**. Feminine and neuter stay the same.\n\n- **der Hund**: Ich habe **einen** Hund.\n- **die Katze**: Ich habe **eine** Katze.\n- **das Auto**: Ich habe **ein** Auto.\n\nTo say you have none, use **kein**: *Ich habe **keinen** Hund. Ich habe **keine** Katze. Ich habe **kein** Auto.*${adult ? '' : ''}`),
      withImage(ex.cloze('Ich habe ___ Hund.', 'einen', ['einen', 'eine', 'ein'], 'I have a dog.'), 'dog'),
      withImage(ex.cloze('Ich habe ___ Katze.', 'eine', ['einen', 'eine', 'ein'], 'I have a cat.'), 'cat'),
      withImage(ex.cloze('Wir haben ___ Auto.', 'ein', ['einen', 'eine', 'ein'], 'We have a car.'), 'car'),
      withImage(ex.cloze('Ich habe ___ Fahrrad.', 'kein', ['keinen', 'keine', 'kein'], "I don't have a bike."), 'bike'),
      ex.mcAnswer('Why "einen Hund" but "eine Katze"?', 'Hund is masculine (der Hund)', ['Hund is plural', 'Katze is masculine'], 0),
      ex.errorSpotting('Ich habe ein Bruder.', 2, 'einen', 'Bruder is masculine (der Bruder), so after haben it is einen.'),
      ex.typeAnswer('Write "I have a sister." (die Schwester)', ['ich habe eine schwester']),
      ex.listening([{ speaker: 'Emma', text: 'Ich habe eine Katze. Sie heißt Mimi. Ich habe keinen Hund.' }], [q('What pet does Emma have?', 'a cat', ['a dog', 'a fish']), q("What is the cat's name?", 'Mimi', ['Emma', 'Bello'], 1)]),
      ex.speakSentence('Ich habe einen Bruder.', { display: 'Ich habe einen Bruder.', translation: 'I have a brother.' }),
    ]),
  ]);
}

function likesAndNo(adult: boolean): UnitDraft {
  return unit({ title: 'Likes and saying no', description: 'Ich mag, gern, nicht and kein.', objectives: ['Say what you like', 'Make a sentence negative'], skills: ['grammar', 'speaking'], imageId: 'heart' }, [
    lesson({ title: 'Ich mag...', objectives: ['Talk about likes and dislikes'], skill: 'vocabulary', words: ['mögen', 'gern'] }, [
      ex.grammarNote('Likes', `- **Ich mag Schokolade.** I like chocolate.\n- **Ich mag Hunde sehr.** I like dogs a lot.\n- For things you like **doing**, add **gern** after the verb: **Ich spiele gern Fußball.** I like playing football.\n- **${adult ? 'Mögen Sie' : 'Magst du'} Kaffee?** Do you like coffee?\n- **Ich mag keinen Kaffee.** I don't like coffee.`),
      ex.cloze('Ich ___ Schokolade.', 'mag', ['mag', 'magst', 'mögen'], 'I like chocolate.'),
      ex.cloze('Ich lese ___.', 'gern', ['gern', 'mag', 'nicht'], 'I like reading.'),
      ex.mcAnswer('"Ich tanze gern" means...', 'I like dancing', ['I dance badly', "I don't dance"], 0),
      ex.mcAnswer('How do you ask a friend "Do you like cricket?"', 'Magst du Cricket?', ['Mag du Cricket?', 'Du magst Cricket?'], 1),
      withImage(ex.mcAnswer('You love strawberries. You say...', 'Ich mag Erdbeeren sehr.', ['Ich mag keine Erdbeeren.', 'Ich habe Erdbeeren.'], 0), 'strawberry'),
      ex.tiles('I like dogs.', ['Ich', 'mag', 'Hunde.'], ['bin', 'gern']),
      ex.listening([{ speaker: 'Felix', text: 'Ich spiele sehr gern Fußball. Ich höre auch gern Musik, aber ich mag keinen Spinat!' }], [q('What does Felix love?', 'football', ['music', 'spinach']), q("What doesn't he like?", 'spinach', ['football', 'music'], 2)]),
      ex.speakSentence('Ich mag Musik.', { display: 'Ich mag Musik.', translation: 'I like music.' }),
    ]),
    lesson({ title: 'Nicht and kein', objectives: ['Make sentences negative'], skill: 'grammar', words: ['nicht', 'kein'] }, [
      ex.grammarNote('Saying no', '- **kein** replaces ein, or goes before a noun with no article: *Ich habe **kein** Auto. Ich trinke **keinen** Kaffee.*\n- **nicht** says no to everything else: verbs, adjectives, names. *Ich bin **nicht** müde. Ich komme **nicht**. Das ist **nicht** Tom.*\n- **nein** just means "no" as an answer.'),
      ex.cloze('Ich bin ___ müde.', 'nicht', ['nicht', 'kein', 'nein'], "I'm not tired."),
      ex.cloze('Ich habe ___ Auto.', 'kein', ['nicht', 'kein', 'nein'], "I don't have a car."),
      ex.cloze('Er trinkt ___ Kaffee.', 'keinen', ['nicht', 'keinen', 'keine'], "He doesn't drink coffee."),
      ex.mcAnswer('Make it negative: "Sie wohnt in Berlin."', 'Sie wohnt nicht in Berlin.', ['Sie wohnt kein in Berlin.', 'Sie nicht wohnt in Berlin.'], 0),
      ex.errorSpotting('Ich habe nicht Hund.', 2, 'keinen', 'Before a noun use kein: Ich habe keinen Hund.'),
      ex.tiles("I'm not hungry.", ['Ich', 'habe', 'keinen', 'Hunger.'], ['nicht', 'bin']),
      ex.typeAnswer('Write "I don\'t understand."', ['ich verstehe nicht', 'ich verstehe das nicht']),
      ex.dictation('Das ist nicht schlecht.'),
      ex.speakSentence('Ich weiß nicht.', { display: 'Ich weiß nicht.', translation: "I don't know.", acceptAlso: ['ich weiss nicht'] }),
    ]),
  ]);
}

function verbs(adult: boolean): UnitDraft {
  const whereLive = adult ? ['Wo ___ Sie?', 'wohnen'] : ['Wo ___ du?', 'wohnst'];
  return unit({ title: 'Everyday verbs', description: 'Ich spiele, du spielst, er spielt: the present tense, and the verb in second place.', objectives: ['Use the present tense', 'Put the verb second'], skills: ['grammar', 'speaking'], imageId: 'house' }, [
    lesson({ title: 'Ich spiele, du spielst', objectives: ['Learn the present endings'], skill: 'grammar', words: ['spielen', 'wohnen', 'lernen'] }, [
      ex.grammarNote('Present tense endings', 'Take the verb (**spielen**), drop **-en**, add the ending:\n\n- **ich spiel-e**\n- **du spiel-st**\n- **er / sie / es spiel-t**\n- **wir spiel-en**\n- **ihr spiel-t**\n- **sie / Sie spiel-en**\n\nThe verb is the **second** idea: *Heute **spiele** ich Fußball.* (Today I play football.)'),
      ex.cloze('Ich ___ Deutsch.', 'lerne', ['lerne', 'lernst', 'lernt'], 'I am learning German.'),
      ex.cloze('Sie ___ in Hamburg.', 'wohnt', ['wohne', 'wohnst', 'wohnt'], 'She lives in Hamburg.'),
      ex.cloze('Wir ___ Tennis.', 'spielen', ['spielt', 'spielen', 'spielst'], 'We play tennis.'),
      ex.cloze(whereLive[0]!, whereLive[1]!, [whereLive[1]!, 'wohne', 'wohnt'], 'Where do you live?'),
      ex.cloze('Ihr ___ Musik.', 'hört', ['hört', 'hören', 'hörst'], 'You listen to music.'),
      ex.mcAnswer('Which sentence has the verb in the right place?', 'Heute spiele ich Fußball.', ['Heute ich spiele Fußball.', 'Heute ich Fußball spiele.'], 0),
      ex.tiles('She learns German.', ['Sie', 'lernt', 'Deutsch.'], ['lerne', 'ist']),
      ex.typeAnswer('Write "We live in Chennai."', ['wir wohnen in chennai']),
      ex.speakSentence('Ich wohne in Chennai.', { display: 'Ich wohne in Chennai.', translation: 'I live in Chennai.' }),
    ]),
    lesson({ title: adult ? 'My day' : 'My week', objectives: ['Use the present tense for routines'], skill: 'reading', words: ['arbeiten', 'lesen', 'sehen'] }, [
      ex.grammarNote('More verbs', '- **arbeiten** to work: *ich arbeite, du arbeitest, er arbeitet*\n- **lesen** to read: *ich lese, du **liest**, er **liest***\n- **sehen** to see, watch: *ich sehe, du **siehst**, er **sieht***\n- **essen** to eat: *ich esse, du **isst**, er **isst***\n- **morgens** in the morning, **abends** in the evening, **jeden Tag** every day\n\nSome verbs change their vowel with du and er.'),
      ex.mcAnswer('"Ich sehe fern" means...', 'I watch TV', ['I see far', 'I read'], 0),
      ex.cloze('Er ___ ein Buch.', 'liest', ['lest', 'liest', 'lese'], 'He reads a book.'),
      ex.cloze('Du ___ Pizza.', 'isst', ['esst', 'isst', 'esse'], 'You eat pizza.'),
      adult
        ? ex.reading('Ein Tag', 'Ich heiße Amit. Ich arbeite in einem Büro in Frankfurt. Morgens höre ich Radio. Abends koche ich mit meiner Frau. Am Sonntag spielen wir Tennis.', [q('Where does Amit work?', 'In an office', ['In a shop', 'At home']), q('What do they do on Sundays?', 'They play tennis', ['They cook', 'They work'], 1)])
        : ex.reading('Meine Woche', 'Hallo, ich bin Zoe. Ich gehe in die Schule. Am Mittwoch spiele ich Basketball. Abends höre ich Musik und sehe Videos.', [q('When does Zoe play basketball?', 'On Wednesdays', ['On Saturdays', 'Every evening']), q('What does she do in the evening?', 'Listens to music and watches videos', ['Plays basketball', 'Goes to school'], 2)]),
      ex.errorSpotting('Wir spielt Fußball.', 1, 'spielen', 'With wir, the verb ends in -en: wir spielen.'),
      ex.dictation('Spielst du Gitarre?'),
      ex.speakSentence(adult ? 'Ich arbeite in einem Büro.' : 'Ich lerne Deutsch.', { display: adult ? 'Ich arbeite in einem Büro.' : 'Ich lerne Deutsch.', translation: adult ? 'I work in an office.' : 'I am learning German.', acceptAlso: adult ? ['ich arbeite in einem buero'] : [] }),
    ]),
  ]);
}

function questions(adult: boolean): UnitDraft {
  const doYou = adult ? 'Sprechen Sie Deutsch?' : 'Sprichst du Deutsch?';
  return unit({ title: 'Asking questions', description: 'Verb first for yes/no questions, and the W-words.', objectives: ['Ask yes/no questions', 'Use was, wo, wann, wie, wer, woher'], skills: ['grammar', 'speaking'], imageId: 'map_pin' }, [
    lesson({ title: 'Wo? Wann? Wie?', objectives: ['Ask yes/no questions', 'Use question words'], skill: 'grammar', words: ['was', 'wo', 'wann'] }, [
      ex.grammarNote('Asking', `- For a yes/no question, put the **verb first**: **${doYou}** Do you speak German?\n- With a question word, the question word comes first and the verb second: **Wo wohnst du?** Where do you live?\n\n**was** what, **wo** where, **woher** where from, **wann** when, **wie** how, **wer** who, **wie viel** how much, **warum** why. Careful: **wer** means who and **wo** means where.`),
      ex.mcAnswer('"Wo ist der Bahnhof?" means...', 'Where is the station?', ['When is the train?', 'Who is at the station?'], 0),
      ex.mcAnswer('Which word means "who"?', 'wer', ['wo', 'wann'], 2),
      ex.cloze('___ heißt du?', 'Wie', ['Wie', 'Wo', 'Wann'], 'What is your name?'),
      ex.cloze('___ wohnen Sie?', 'Wo', ['Wer', 'Wo', 'Was'], 'Where do you live?'),
      ex.cloze('___ kostet das?', 'Was', ['Was', 'Wer', 'Wann'], 'How much is that?'),
      ex.tiles('Do you speak German?', ['Sprechen', 'Sie', 'Deutsch?'], ['Wo', 'nicht']),
      ex.mcAnswer('How do you turn "Du kommst" into a question?', 'Kommst du?', ['Du kommst was?', 'Was du kommst?'], 1),
      ex.soundPick('Wann?', ['Wann?', 'Wo?', 'Wie?'], 'Which question word do you hear?'),
      ex.typeAnswer('Write "Where?" in German.', ['wo']),
      ex.dictation('Wie viel kostet das?'),
      ex.speakSentence(adult ? 'Wie geht es Ihnen?' : "Wie geht's dir?", { display: adult ? 'Wie geht es Ihnen?' : "Wie geht's dir?", translation: 'How are you?', acceptAlso: adult ? [] : ['wie gehts dir', 'wie geht es dir'] }),
    ]),
  ]);
}

function ordering(adult: boolean): UnitDraft {
  return unit({ title: adult ? 'At the café' : 'At the snack bar', description: 'Order food and drink, ask the price and pay.', objectives: ['Order politely with ich hätte gern and ich möchte', 'Understand prices'], skills: ['speaking', 'listening'], goalTags: ['travel', 'everyday'], imageId: 'coffee' }, [
    lesson({ title: 'Ich hätte gern...', objectives: ['Order politely'], skill: 'speaking', words: ['ich hätte gern', 'ich möchte'] }, [
      ex.grammarNote('Ordering', '- **Ich hätte gern einen Kaffee.** I would like a coffee.\n- **Ich möchte ein Wasser, bitte.** I would like a water, please.\n- **Was kostet das?** How much is that?\n- **Zahlen, bitte!** / **Die Rechnung, bitte.** The bill, please.\n- **Sonst noch etwas?** Anything else?'),
      withImage(ex.mcAnswer('How do you ask politely for a coffee?', 'Ich hätte gern einen Kaffee.', ['Kaffee!', 'Ich bin Kaffee.'], 0), 'coffee'),
      withImage(ex.mcAnswer('"Zahlen, bitte!" means...', 'The bill, please', ['The menu, please', 'More water, please'], 1), 'money'),
      withImage(ex.cloze('Ich ___ ein Wasser, bitte.', 'möchte', ['möchte', 'mag', 'bin'], 'I would like a water, please.'), 'water'),
      ex.soundPick('Was kostet das?', ['Was kostet das?', 'Was ist das?', 'Wo ist das?'], 'Which question do you hear?'),
      ex.listening([{ speaker: 'Kellner', text: 'Guten Tag! Was möchten Sie?' }, { speaker: 'Gast', text: 'Ich hätte gern einen Tee und zwei Brezeln.' }, { speaker: 'Kellner', text: 'Gern. Das macht sechs Euro.' }], [q('What does the customer order?', 'A tea and two pretzels', ['A coffee and two pretzels', 'Two teas and a pretzel']), q('How much is it?', '6 euros', ['16 euros', '7 euros'], 1)]),
      ex.conversation('Ordering', [
        turn.npc('Guten Tag! Was möchten Sie?', 'Hello! What would you like?'),
        turn.user([['Guten Tag. Ich hätte gern einen Cappuccino, bitte.', true, 'Polite and clear.'], ['Cappuccino.', false, 'Too short. Start with Guten Tag and say bitte.'], ['Ich habe einen Cappuccino.', false, 'That means you already have one.']]),
        turn.npc('Bitte schön. Sonst noch etwas?', 'Here you are. Anything else?'),
        turn.user([['Nein, danke. Zahlen, bitte.', true, 'Perfect.'], ['Gute Nacht.', false, 'Ask for the bill: Zahlen, bitte.'], ['Ja, ich bin Hunger.', false, 'Hunger uses haben: Ich habe Hunger.']]),
      ]),
      ex.dictation('Einen Kaffee, bitte.'),
      ex.speakSentence('Die Rechnung, bitte.', { display: 'Die Rechnung, bitte.', translation: 'The bill, please.' }),
    ]),
  ]);
}

function hobbies(): UnitDraft {
  return unit({ title: 'Free time', description: 'Sports, music and what you do at the weekend.', objectives: ['Say what you play and do', 'Use gern for things you like doing'], skills: ['vocabulary', 'speaking'], imageId: 'ball' }, [
    lesson({ title: 'Ich spiele gern Fußball', objectives: ['Talk about sports and hobbies'], skill: 'vocabulary', words: ['spielen', 'schwimmen', 'tanzen'] }, [
      ex.grammarNote('Free time', '- **spielen** to play: *Ich spiele Fußball. Sie spielt Gitarre.*\n- **schwimmen** to swim, **tanzen** to dance, **Rad fahren** to ride a bike\n- **gern** = like doing: *Ich schwimme gern.*\n- **am Wochenende** at the weekend'),
      withImage(ex.cloze('Ich ___ gern Fußball.', 'spiele', ['spiele', 'spielst', 'spielt'], 'I like playing football.'), 'ball'),
      withImage(ex.cloze('Sie spielt ___.', 'Gitarre', ['Gitarre', 'Fußball', 'Wasser'], 'She plays the guitar.'), 'guitar'),
      withImage(ex.cloze('Wir fahren gern ___.', 'Rad', ['Rad', 'Auto', 'Ball'], 'We like riding bikes.'), 'bike'),
      ex.mcAnswer('"Ich schwimme gern" means...', 'I like swimming', ['I like football', 'I like dancing'], 0),
      ex.listening([{ speaker: 'Nina', text: 'Am Wochenende fahre ich mit meinem Bruder Rad. Am Sonntag spiele ich Klavier.' }], [q('What does Nina do with her brother?', 'Cycling', ['Piano', 'Football']), q('When does she play the piano?', 'On Sundays', ['On Saturdays', 'Every day'], 1)]),
      ex.tiles('I like dancing.', ['Ich', 'tanze', 'gern.'], ['bin', 'mag']),
      ex.dictation('Was machst du am Wochenende?'),
      ex.speakSentence('Ich spiele gern Fußball.', { display: 'Ich spiele gern Fußball.', translation: 'I like playing football.', acceptAlso: ['ich spiele gern fussball'] }),
    ]),
  ]);
}

function directions(): UnitDraft {
  return unit({ title: 'Finding your way', description: 'Ask where something is and follow simple directions.', objectives: ['Ask for directions', 'Understand links, rechts, geradeaus'], skills: ['listening', 'speaking'], goalTags: ['travel'], imageId: 'map_pin' }, [
    lesson({ title: 'Wo ist...?', objectives: ['Ask the way', 'Follow directions'], skill: 'listening', words: ['links', 'rechts', 'geradeaus'] }, [
      ex.grammarNote('Directions', '- **Entschuldigung, wo ist der Bahnhof?** Excuse me, where is the station?\n- **links** left, **rechts** right, **geradeaus** straight on\n- **Gehen Sie links.** Go left. **Biegen Sie rechts ab.** Turn right.\n- **in der Nähe** nearby, **weit** far\n- **Fünf Minuten zu Fuß.** Five minutes on foot.'),
      ex.mcAnswer('"Biegen Sie rechts ab" means...', 'Turn right', ['Turn left', 'Go straight on'], 0),
      ex.mcAnswer('How do you say "straight on"?', 'geradeaus', ['rechts', 'links'], 2),
      ex.soundPick('links', ['links', 'rechts', 'geradeaus'], 'Which direction do you hear?'),
      ex.soundPick('geradeaus', ['rechts', 'geradeaus', 'links'], 'Which direction do you hear?'),
      ex.cloze('Entschuldigung, ___ ist der Bahnhof?', 'wo', ['wo', 'wer', 'wann'], 'Excuse me, where is the station?'),
      ex.listening([{ speaker: 'Tourist', text: 'Entschuldigung, wo ist das Hotel Krone?' }, { speaker: 'Frau', text: 'Gehen Sie geradeaus und dann links. Zehn Minuten zu Fuß.' }], [q('First, the tourist should go...', 'straight on', ['left', 'right']), q('Then turn...', 'left', ['right', 'back'], 0), q('How far is it?', '10 minutes', ['2 minutes', '20 minutes'], 1)]),
      ex.typeAnswer('Write "left" in German.', ['links']),
      ex.speakSentence('Entschuldigung, wo ist das Hotel?', { display: 'Entschuldigung, wo ist das Hotel?', translation: 'Excuse me, where is the hotel?' }),
    ]),
  ]);
}

function time(): UnitDraft {
  return unit({ title: 'Time', description: 'Tell the time and say when things happen.', objectives: ['Ask and tell the time', 'Use Viertel and halb'], skills: ['vocabulary', 'listening'], goalTags: ['work', 'travel', 'everyday'], imageId: 'clock' }, [
    lesson({ title: 'Wie spät ist es?', objectives: ['Tell the time'], skill: 'vocabulary', words: ['Uhr', 'halb', 'Viertel'] }, [
      ex.grammarNote('Telling the time', "- **Wie spät ist es?** / **Wie viel Uhr ist es?** What time is it?\n- **Es ist drei Uhr.** It's three o'clock.\n- **Viertel nach drei** quarter past three\n- **halb vier** half past three. Careful: German says *half four*, meaning half way **to** four.\n- **Viertel vor vier** quarter to four\n- Timetables use 24 hours: **15 Uhr** is 3 pm."),
      withImage(ex.mcAnswer('"Es ist drei Uhr" means...', "It's three o'clock", ["It's half past three", "It's three minutes"], 0), 'clock'),
      ex.mcAnswer('"Halb vier" means...', 'half past three', ['half past four', 'quarter to four'], 1, 'Halb vier is half way to four: 3:30.'),
      ex.cloze('Es ist Viertel ___ acht.', 'nach', ['nach', 'vor', 'halb'], "It's quarter past eight."),
      ex.soundPick('Es ist acht Uhr.', ['Es ist acht Uhr.', 'Es ist zehn Uhr.', 'Es ist sechs Uhr.'], 'What time do you hear?'),
      ex.mcAnswer('Your train is at "17 Uhr". That is...', '5 pm', ['7 pm', '5 am'], 2),
      ex.typeAnswer('Write "It is one o\'clock."', ['es ist ein uhr', 'es ist eins']),
      ex.dictation('Es ist neun Uhr.'),
      ex.speakSentence('Wie spät ist es?', { display: 'Wie spät ist es?', translation: 'What time is it?', acceptAlso: ['wie spaet ist es'] }),
    ]),
  ]);
}

/** Teen T3 / adult A1 units. */
export function proSentenceUnits(adult: boolean): UnitDraft[] {
  const shared = [introductions(adult), sein(adult), haben(adult), likesAndNo(adult), verbs(adult), questions(adult)];
  return adult ? [...shared, ordering(true), directions(), time()] : [...shared, hobbies(), ordering(false)];
}

// ------------------------------------------------------------------ kids

function kidsHello(): UnitDraft {
  return unit({ title: 'Hallo!', description: 'Say hello, your name and bye-bye.', objectives: ['Say hallo and tschüss', 'Say your name'], skills: ['speaking', 'listening'], imageId: 'kid' }, [
    lesson({ title: 'Hallo, tschüss', objectives: ['Say hello and bye-bye'], skill: 'speaking', words: ['hallo', 'tschüss', 'danke'] }, [
      withImage(ex.grammarNote('Hello!', '**Hallo!** means hello. Wave your hand!\n\n**Tschüss!** means bye-bye.\n\n**Danke!** means thank you.'), 'kid'),
      ex.soundPick('Hallo', ['Hallo', 'Tschüss', 'Danke'], 'Which word do you hear?'),
      ex.soundPick('Tschüss', ['Danke', 'Tschüss', 'Hallo'], 'Which word do you hear?'),
      ex.soundPick('Danke', ['Tschüss', 'Hallo', 'Danke'], 'Which word do you hear?'),
      ex.speakWord('Hallo', { display: 'Hallo!', imageId: 'kid' }),
      ex.speakWord('Tschüss', { display: 'Tschüss!', acceptAlso: ['tschuess', 'tschüs'] }),
      ex.speakWord('Danke', { display: 'Danke!', imageId: 'heart' }),
    ]),
    lesson({ title: 'Ich heiße...', objectives: ['Say your name'], skill: 'speaking', words: ['ich heiße'] }, [
      withImage(ex.grammarNote('My name', '**Ich heiße Max.** My name is Max.\n\n**Wie heißt du?** What is your name?'), 'boy'),
      ex.soundPick('Ich heiße Lili.', ['Ich heiße Lili.', 'Ich heiße Lola.', 'Ich heiße Lena.'], 'Who is it?'),
      withImage(ex.mcAnswer('The girl says her name. What does she say?', 'Ich heiße Emma.', ['Tschüss Emma.', 'Danke Emma.'], 0), 'girl'),
      ex.speakSentence('Ich heiße Max.', { display: 'Ich heiße Max.', acceptAlso: ['ich heisse max'] }),
      ex.speakSentence('Wie heißt du?', { display: 'Wie heißt du?', audioFirst: true, acceptAlso: ['wie heisst du'] }),
      ex.conversation('Hello, friend!', [
        turn.npc('Hallo! Ich heiße Paula.', "Hello! I'm Paula."),
        turn.user([['Hallo Paula! Ich heiße Sam.', true, 'Super!'], ['Tschüss!', false, 'That means bye-bye.']]),
        turn.npc('Tschüss, Sam!', 'Bye, Sam!'),
        turn.user([['Tschüss!', true, 'Well done!'], ['Hallo!', false, 'Paula is leaving. Say bye-bye.']]),
      ]),
    ]),
  ]);
}

function kidsDasIst(): UnitDraft {
  const items: Array<[string, string]> = [['eine Katze', 'cat'], ['ein Apfel', 'apple'], ['ein Hund', 'dog'], ['eine Blume', 'flower'], ['ein Haus', 'house'], ['ein Fisch', 'fish']];
  const words = items.map(([w]) => w);
  const ex1: ExerciseDraft[] = [withImage(ex.grammarNote('Das ist...', '**Das ist eine Katze!** This is a cat.\n\n**Das ist ein Apfel!** This is an apple.\n\nSome words take **ein**, some take **eine**. Just listen and copy.'), 'cat')];
  items.forEach(([w, img], i) => ex1.push(withImage(ex.cloze('Das ist ___.', w, [w, ...words.filter((x) => x !== w).slice(i % 3, (i % 3) + 2)]), img)));
  ex1.push(ex.speakSentence('Das ist eine Katze.', { display: 'Das ist eine Katze!', imageId: 'cat' }));
  const ex2: ExerciseDraft[] = items.map(([w, img], i) => ex.listenTap(`Das ist ${w}.`, img, items.filter((x) => x[1] !== img).map((x) => x[1]).slice(i % 3, (i % 3) + 2), i % 3));
  ex2.push(ex.speakSentence('Das ist eine Blume.', { display: 'Das ist eine Blume!', imageId: 'flower' }));
  return unit({ title: 'Was ist das?', description: 'Say what things are with das ist...', objectives: ['Say das ist ein / eine...', 'Find the picture you hear'], skills: ['speaking', 'listening'], imageId: 'cat' }, [
    lesson({ title: 'Das ist eine Katze!', objectives: ['Say das ist...'], skill: 'vocabulary', words: ['das ist', 'ein', 'eine'] }, ex1),
    lesson({ title: 'What is it?', objectives: ['Listen and find the picture'], skill: 'listening' }, ex2),
  ]);
}

function kidsIchMag(): UnitDraft {
  return unit({ title: 'Ich mag...', description: 'Say what you like to eat.', objectives: ['Say ich mag...', 'Understand what friends like'], skills: ['speaking', 'listening'], imageId: 'strawberry' }, [
    lesson({ title: 'Ich mag Erdbeeren', objectives: ['Say what you like'], skill: 'speaking', words: ['ich mag'] }, [
      withImage(ex.grammarNote('I like', '**Ich mag...** means *I like...*\n\n**Ich mag Erdbeeren!** I like strawberries.\n\n**Lecker!** means yummy.'), 'heart'),
      ex.listenTap('Ich mag Erdbeeren.', 'strawberry', ['banana', 'apple'], 0),
      ex.listenTap('Ich mag Bananen.', 'banana', ['grapes', 'milk'], 1),
      ex.listenTap('Ich mag Käse.', 'cheese', ['apple', 'carrot'], 2),
      ex.listenTap('Ich mag Milch.', 'milk', ['water', 'egg'], 1),
      withImage(ex.mcAnswer('Tom likes bananas. He says...', 'Ich mag Bananen!', ['Ich mag keine Bananen.', 'Das ist eine Katze.'], 0), 'banana'),
      ex.speakSentence('Ich mag Erdbeeren.', { display: 'Ich mag Erdbeeren!', imageId: 'strawberry' }),
      ex.speakSentence('Ich mag Schokolade.', { display: 'Ich mag Schokolade!', imageId: 'chocolate' }),
    ]),
  ]);
}

function kidsWieGehts(): UnitDraft {
  return unit({ title: "Wie geht's?", description: 'Say how you feel.', objectives: ["Ask wie geht's?", 'Say how you feel'], skills: ['speaking', 'listening'], imageId: 'happy' }, [
    lesson({ title: 'Mir geht es gut!', objectives: ['Say how you feel'], skill: 'speaking', words: ['gut', 'froh', 'traurig'] }, [
      withImage(ex.grammarNote('How are you?', "**Wie geht's?** How are you?\n\n**Mir geht es gut!** I'm fine!\n\n**Ich bin froh.** I'm happy.\n\n**Ich bin traurig.** I'm sad."), 'happy'),
      ex.listenTap('Ich bin froh.', 'happy', ['sad', 'angry'], 0),
      ex.listenTap('Ich bin traurig.', 'sad', ['happy', 'angry'], 1),
      ex.listenTap('Ich bin wütend.', 'angry', ['happy', 'sad'], 2),
      ex.soundPick('Mir geht es gut!', ['Mir geht es gut!', 'Tschüss!', 'Danke!'], 'What do you hear?'),
      withImage(ex.mcAnswer('Your friend is sad. Which word?', 'traurig', ['froh', 'hallo'], 2), 'sad'),
      ex.conversation("Wie geht's?", [
        turn.npc("Hallo! Wie geht's?", 'Hi! How are you?'),
        turn.user([['Mir geht es gut, danke!', true, 'Super!'], ['Ich heiße gut.', false, 'Try: Mir geht es gut!']]),
      ]),
      ex.speakSentence('Mir geht es gut!', { display: 'Mir geht es gut!', imageId: 'happy' }),
      ex.speakSentence('Ich bin froh.', { display: 'Ich bin froh!', imageId: 'happy' }),
    ]),
  ]);
}

export function kidsSentenceUnits(): UnitDraft[] {
  return [kidsHello(), kidsDasIst(), kidsIchMag(), kidsWieGehts()];
}
