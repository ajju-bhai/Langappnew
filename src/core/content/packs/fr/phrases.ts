import type { ExerciseDraft } from '../../types';
import { ex, lesson, question, turn, unit, type UnitDraft } from '../en/builders';
import { withImage } from '../en/kids/helpers';

/**
 * First conversations and first grammar. Teens use "tu" with friends; adults learn "vous" first because they need it
 * with strangers, at work and when travelling. Kids get short sentences with pictures in `kidsSentenceUnits`.
 */

const q = (prompt: string, answer: string, distractors: string[], pos = 0) => question(prompt, answer, distractors, pos);

// ------------------------------------------------------------------ teens and adults

function introductions(adult: boolean): UnitDraft {
  const askName = adult ? 'Comment vous appelez-vous ?' : "Comment tu t'appelles ?";
  const askHow = adult ? 'Comment allez-vous ?' : 'Ça va ?';
  return unit({ title: 'Introduce yourself', description: 'Say hello, give your name and age, and ask how someone is.', objectives: ['Say your name', 'Say your age', 'Ask how someone is'], skills: ['speaking', 'listening', 'vocabulary'], imageId: 'heart' }, [
    lesson({ title: "Je m'appelle...", objectives: ['Say and ask names'], skill: 'speaking', words: ["je m'appelle", 'enchanté'] }, [
      ex.grammarNote('Saying your name', `- **Je m'appelle Léa.** My name is Léa.\n- **${askName}** What is your name?\n- **Enchanté** (said by a man) / **Enchantée** (by a woman): Nice to meet you.\n\n${adult ? 'Use **vous** with people you do not know, at work and in shops. **Tu** is for friends, family and children.' : 'Use **tu** with friends and family. Use **vous** with teachers and adults you do not know.'}`),
      ex.mcAnswer('How do you say "My name is Tom"?', "Je m'appelle Tom.", ['Je suis appelle Tom.', "Tu t'appelles Tom."], 0),
      ex.cloze("Je ___ Sophie.", "m'appelle", ["m'appelle", "t'appelles", 's\'appelle'], 'My name is Sophie.'),
      ex.mcAnswer(`What does "${askName}" mean?`, 'What is your name?', ['How are you?', 'Where are you from?'], 1),
      ex.tiles('My name is Hugo.', ['Je', "m'appelle", 'Hugo.'], ['suis', 'tu']),
      ex.soundPick('Enchantée', ['Enchantée', 'Enchaînée', 'Enchanteur'], 'Which word do you hear?'),
      ex.typeAnswer('Write "Nice to meet you" (said by a man).', ['enchanté']),
      ex.dictation("Je m'appelle Paul."),
      ex.speakSentence("Bonjour, je m'appelle Anna.", { display: "Bonjour, je m'appelle Anna.", translation: 'Hello, my name is Anna.', acceptAlso: ['bonjour je mappelle anna'] }),
      ex.speakSentence(askName, { display: askName, translation: 'What is your name?', audioFirst: true }),
    ]),
    lesson({ title: "J'ai ... ans", objectives: ['Say your age', 'Ask how someone is'], skill: 'speaking', words: ['ans', 'ça va'] }, [
      ex.grammarNote('Age and how you are', `French uses **avoir** (to have) for age: you *have* years.\n\n- **J'ai seize ans.** I am sixteen.\n- **J'ai quarante ans.** I am forty.\n- **${askHow}** How are you?\n- **Ça va bien, merci. Et toi ?** / **Très bien, merci. Et vous ?** Fine, thanks. And you?`),
      ex.mcAnswer('How do you say "I am ten"?', "J'ai dix ans.", ['Je suis dix ans.', "J'ai dix."], 2, 'Age uses avoir: j\'ai ... ans.'),
      ex.cloze("J'___ quinze ans.", 'ai', ['ai', 'suis', 'es'], 'I am fifteen.'),
      ex.errorSpotting('Il est vingt ans.', 1, 'a', 'French says "he has twenty years": il a vingt ans.'),
      ex.mcAnswer(`Someone asks "${askHow}". What is a good answer?`, 'Très bien, merci.', ['Je m\'appelle Max.', "J'ai douze ans."], 0),
      ex.tiles('I am twelve years old.', ["J'ai", 'douze', 'ans.'], ['suis', 'a']),
      ex.listening([{ speaker: 'Léo', text: "Salut ! Je m'appelle Léo. J'ai quatorze ans. Et toi ?" }, { speaker: 'Inès', text: "Salut Léo ! Je m'appelle Inès. J'ai quinze ans." }], [q('How old is Léo?', '14', ['15', '4']), q('What is the girl called?', 'Inès', ['Léo', 'Anna'], 1)]),
      ex.dictation('Ça va bien, merci.'),
      ex.speakSentence("J'ai vingt ans.", { display: "J'ai vingt ans.", translation: 'I am twenty.', acceptAlso: ['jai vingt ans', "j'ai 20 ans"] }),
      ex.conversation(adult ? 'Meeting a colleague' : 'Meeting a new friend', [
        turn.npc(adult ? 'Bonjour ! Je m\'appelle Claire. Et vous ?' : "Salut ! Je m'appelle Camille. Et toi ?", adult ? "Hello! My name is Claire. And you?" : "Hi! I'm Camille. And you?"),
        turn.user([["Je m'appelle Sam. Enchanté.", true, 'Perfect: your name and a polite "nice to meet you".'], ["J'ai Sam.", false, 'Use "je m\'appelle" for your name.'], ['Au revoir !', false, 'That means goodbye.']]),
        turn.npc(adult ? 'Enchantée. Comment allez-vous ?' : 'Enchantée. Ça va ?', adult ? 'Nice to meet you. How are you?' : 'Nice to meet you. How are you?'),
        turn.user([['Très bien, merci.', true, 'Great answer.'], ['Je suis seize.', false, 'Age is "j\'ai seize ans", and they asked how you are.'], ['Oui, non.', false, 'Try "Très bien, merci".']]),
      ]),
    ]),
  ]);
}

function etre(adult: boolean): UnitDraft {
  return unit({ title: 'Être: to be', description: 'Je suis, tu es, il est... and saying where you are from.', objectives: ['Use every form of être', 'Say your nationality and job'], skills: ['grammar', 'speaking'], imageId: 'boy' }, [
    lesson({ title: 'Je suis, tu es, il est', objectives: ['Learn the six forms of être'], skill: 'grammar', words: ['être', 'je suis'] }, [
      ex.grammarNote('Être (to be)', '- **je suis** I am\n- **tu es** you are (friend)\n- **il / elle / on est** he / she / we (informal) is\n- **nous sommes** we are\n- **vous êtes** you are (polite or plural)\n- **ils / elles sont** they are\n\nSay *il est* and *elle est* with a liaison before a vowel: *il est-t-ici*.'),
      ex.cloze('Je ___ étudiant.', 'suis', ['suis', 'es', 'est'], 'I am a student.'),
      ex.cloze('Tu ___ français ?', 'es', ['suis', 'es', 'sont'], 'Are you French?'),
      ex.cloze('Elle ___ médecin.', 'est', ['es', 'est', 'êtes'], 'She is a doctor.'),
      ex.cloze('Nous ___ en France.', 'sommes', ['sommes', 'sont', 'êtes'], 'We are in France.'),
      ex.cloze('Vous ___ très gentil.', 'êtes', ['est', 'êtes', 'sommes'], 'You are very kind.'),
      ex.cloze('Ils ___ à Paris.', 'sont', ['sont', 'sommes', 'est'], 'They are in Paris.'),
      ex.mcAnswer('Which form goes with "nous"?', 'sommes', ['sont', 'êtes'], 0),
      ex.tiles('We are friends.', ['Nous', 'sommes', 'amis.'], ['sont', 'êtes']),
      ex.speakSentence('Je suis content.', { display: 'Je suis content.', translation: 'I am happy.' }),
    ]),
    lesson({ title: 'Where I am from', objectives: ['Say your nationality and job'], skill: 'speaking', words: ['français', 'anglais'] }, [
      ex.grammarNote('Nationality and jobs', `Feminine words usually add **-e**: *français → française, américain → américaine, indien → indienne*.\n\n- **Je suis indien / indienne.** I am Indian.\n- **Je suis de Chennai.** I am from Chennai.\n- No "a" before a job: **Je suis ${adult ? 'ingénieur' : 'élève'}.** I am ${adult ? 'an engineer' : 'a pupil'}.`),
      ex.mcAnswer('A woman from France says...', 'Je suis française.', ['Je suis français.', 'Je suis une français.'], 1),
      ex.cloze('Il est ___ (Indian).', 'indien', ['indien', 'indienne', 'Inde'], 'He is Indian.'),
      ex.cloze('Elle est ___ (American).', 'américaine', ['américain', 'américaine', 'Amérique'], 'She is American.'),
      ex.errorSpotting('Elle est français.', 2, 'française', 'She is a woman, so the word takes -e: française.'),
      ex.typeAnswer('Write "I am from Paris."', ['je suis de paris']),
      ex.reading('Nouvelle classe', "Bonjour ! Je m'appelle Ravi. Je suis indien, je suis de Chennai. Je suis étudiant à Lyon. Mon amie Julia est allemande. Elle est de Berlin.", [q('Where is Ravi from?', 'Chennai', ['Lyon', 'Berlin']), q('What is Julia?', 'German', ['Indian', 'French'], 2), q('What does Ravi do?', 'He is a student', ['He is a teacher', 'He is a doctor'], 1)]),
      ex.dictation('Elle est française.'),
      ex.speakSentence('Je suis de Chennai.', { display: 'Je suis de Chennai.', translation: 'I am from Chennai.' }),
    ]),
  ]);
}

function avoir(adult: boolean): UnitDraft {
  return unit({ title: 'Avoir: to have', description: "J'ai, tu as, il a... and the expressions that use avoir.", objectives: ['Use every form of avoir', 'Say you are hungry, thirsty, hot or cold'], skills: ['grammar', 'speaking'], imageId: 'gift' }, [
    lesson({ title: "J'ai, tu as, il a", objectives: ['Learn the six forms of avoir'], skill: 'grammar', words: ['avoir', "j'ai"] }, [
      ex.grammarNote('Avoir (to have)', "- **j'ai** I have\n- **tu as** you have\n- **il / elle / on a** he / she has\n- **nous avons** we have\n- **vous avez** you have\n- **ils / elles ont** they have\n\nCareful: **ils ont** (they have, with a z sound: *il-z-ont*) and **ils sont** (they are) sound different."),
      ex.cloze("J'___ un chien.", 'ai', ['ai', 'as', 'a'], 'I have a dog.'),
      ex.cloze('Tu ___ un frère ?', 'as', ['ai', 'as', 'a'], 'Do you have a brother?'),
      ex.cloze('Elle ___ deux chats.', 'a', ['as', 'a', 'ont'], 'She has two cats.'),
      ex.cloze('Nous ___ une voiture.', 'avons', ['avez', 'avons', 'ont'], 'We have a car.'),
      ex.cloze('Vous ___ un stylo ?', 'avez', ['avez', 'avons', 'as'], 'Do you have a pen?'),
      ex.cloze('Ils ___ un grand jardin.', 'ont', ['sont', 'ont', 'a'], 'They have a big garden.'),
      ex.soundPick('ils ont', ['ils ont', 'ils sont'], 'Have or are? Which do you hear?'),
      ex.tiles('I have a sister.', ["J'ai", 'une', 'sœur.'], ['un', 'suis']),
      ex.speakSentence("J'ai un chat noir.", { display: "J'ai un chat noir.", translation: 'I have a black cat.', acceptAlso: ['jai un chat noir'] }),
    ]),
    lesson({ title: "J'ai faim !", objectives: ['Use avoir for hunger, thirst, heat and cold'], skill: 'vocabulary', words: ['faim', 'soif'] }, [
      ex.grammarNote('Feelings with avoir', "English says *I am hungry*. French says *I have hunger*.\n\n- **J'ai faim.** I am hungry.\n- **J'ai soif.** I am thirsty.\n- **J'ai chaud.** I am hot.\n- **J'ai froid.** I am cold.\n- **J'ai peur.** I am scared."),
      withImage(ex.mcAnswer('How do you say "I am hungry"?', "J'ai faim.", ['Je suis faim.', "J'ai soif."], 0), 'pizza'),
      withImage(ex.mcAnswer('"J\'ai soif" means...', 'I am thirsty', ['I am hot', 'I am hungry'], 0), 'water'),
      withImage(ex.mcAnswer('It is snowing. You say...', "J'ai froid.", ["J'ai chaud.", "J'ai faim."], 1), 'snow'),
      ex.errorSpotting('Il est froid.', 1, 'a', 'Cold uses avoir: il a froid.'),
      ex.soundPick("J'ai peur.", ["J'ai peur.", "J'ai faim.", "J'ai soif."], 'Which do you hear?'),
      ex.typeAnswer('Write "I am cold."', ["j'ai froid"]),
      ex.conversation(adult ? 'After a long walk' : 'After football', [
        turn.npc(adult ? 'Vous avez soif ?' : 'Tu as soif ?', 'Are you thirsty?'),
        turn.user([["Oui, j'ai très soif !", true, 'Well done.'], ['Oui, je suis soif.', false, 'Use avoir: j\'ai soif.'], ["Non, j'ai seize ans.", false, 'That is your age.']]),
        turn.npc('Voilà de l\'eau.', "Here's some water."),
        turn.user([['Merci beaucoup !', true, 'Polite and natural.'], ['De rien.', false, 'De rien answers a thank you.'], ['Bonne nuit.', false, 'That means good night.']]),
      ]),
      ex.dictation("Nous avons faim."),
      ex.speakSentence("J'ai froid.", { display: "J'ai froid.", translation: 'I am cold.', acceptAlso: ['jai froid'] }),
    ]),
  ]);
}

function articles(adult: boolean): UnitDraft {
  return unit({ title: 'Le, la, les, un, une', description: 'Masculine and feminine nouns, and singular and plural.', objectives: ['Choose le or la, un or une', 'Make nouns plural'], skills: ['grammar'], imageId: 'book' }, [
    lesson({ title: 'Masculine or feminine', objectives: ['Choose le / la and un / une'], skill: 'grammar', words: ['le', 'la', 'un', 'une'] }, [
      ex.grammarNote('Every noun has a gender', `- Masculine: **le** livre, **un** livre\n- Feminine: **la** table, **une** table\n- Before a vowel or silent h: **l'**ami, **l'**école\n- Plural for both: **les** livres, **des** tables\n\n${adult ? 'There is no reliable rule, so learn the article with the noun. Hints: -tion, -té and -ette are usually feminine; -ment and -age usually masculine.' : 'Tip: learn the article with the word, as one block: la table, le livre.'}`),
      withImage(ex.cloze('___ chat est noir.', 'Le', ['Le', 'La', "L'"], 'The cat is black.'), 'cat'),
      withImage(ex.cloze('___ pomme est rouge.', 'La', ['Le', 'La', 'Les'], 'The apple is red.'), 'apple'),
      withImage(ex.cloze('___ école est grande.', "L'", ['Le', 'La', "L'"], 'The school is big.'), 'school'),
      withImage(ex.cloze("C'est ___ voiture.", 'une', ['un', 'une', 'des'], "It's a car."), 'car'),
      withImage(ex.cloze("C'est ___ livre.", 'un', ['un', 'une', 'la'], "It's a book."), 'book'),
      ex.mcAnswer('Which word is feminine?', 'la nation', ['le message', 'le moment'], 1, 'Words ending in -tion are usually feminine.'),
      ex.mcAnswer('"Les" is used for...', 'plural nouns', ['masculine nouns only', 'feminine nouns only'], 0),
      ex.typeAnswer('Write "a chair" in French.', ['une chaise']),
      ex.speakSentence("C'est une fleur.", { display: "C'est une fleur.", translation: "It's a flower.", imageId: 'flower', acceptAlso: ['cest une fleur'] }),
    ]),
    lesson({ title: 'One and many', objectives: ['Make nouns plural', 'Hear the plural in the article'], skill: 'grammar', words: ['les', 'des'] }, [
      ex.grammarNote('Plurals', "Add **-s** to most nouns: *un chat → des chats*. Words in **-eau** add **-x**: *un gâteau → des gâteaux*. Words in **-al** often become **-aux**: *un cheval → des chevaux*.\n\nThe final s is silent, so you **hear** the plural in the article: *le chat* / *les chats*."),
      ex.soundPick('les chats', ['le chat', 'les chats'], 'One or more? Which do you hear?'),
      ex.soundPick('la fleur', ['la fleur', 'les fleurs'], 'One or more? Which do you hear?'),
      ex.cloze('Deux ___ (cake).', 'gâteaux', ['gâteaus', 'gâteaux', 'gâteau'], 'Two cakes.'),
      ex.cloze('Trois ___ (horse).', 'chevaux', ['chevals', 'chevaux', 'cheval'], 'Three horses.'),
      ex.cloze("J'ai ___ amis.", 'des', ['un', 'des', 'une'], 'I have some friends.'),
      ex.errorSpotting('Les chat sont noirs.', 1, 'chats', 'After les, the noun is plural: les chats.'),
      ex.tiles('The flowers are pretty.', ['Les', 'fleurs', 'sont', 'jolies.'], ['La', 'est']),
      ex.dictation('Les enfants sont à l\'école.'),
      ex.speakSentence('Les oiseaux chantent.', { display: 'Les oiseaux chantent.', translation: 'The birds are singing.', imageId: 'bird' }),
    ]),
  ]);
}

function negationAndLikes(adult: boolean): UnitDraft {
  return unit({ title: 'Likes and saying no', description: "J'aime, je n'aime pas, and ne... pas.", objectives: ['Say what you like', 'Make a sentence negative'], skills: ['grammar', 'speaking'], imageId: 'heart' }, [
    lesson({ title: "J'aime, j'adore", objectives: ['Talk about likes and dislikes'], skill: 'vocabulary', words: ["j'aime", "j'adore", 'je déteste'] }, [
      ex.grammarNote('Likes', "- **J'adore** I love\n- **J'aime** I like\n- **J'aime bien** I quite like\n- **Je déteste** I hate\n\nUse **le, la, les** after these verbs, even when English uses nothing: *J'aime **le** chocolat.* I like chocolate."),
      withImage(ex.cloze("J'aime ___ chocolat.", 'le', ['le', 'du', 'un'], 'I like chocolate.'), 'chocolate'),
      withImage(ex.cloze("J'adore ___ pommes.", 'les', ['des', 'les', 'la'], 'I love apples.'), 'apple'),
      ex.mcAnswer('"Je déteste le café" means...', 'I hate coffee', ['I love coffee', 'I want a coffee'], 2),
      ex.mcAnswer('How do you say "I love music"?', "J'adore la musique.", ["J'adore musique.", 'Je adore la musique.'], 0, 'Elision: je + adore = j\'adore. And French needs la.'),
      ex.tiles('I like dogs.', ["J'aime", 'les', 'chiens.'], ['des', 'le']),
      ex.listening([{ speaker: 'Hugo', text: "J'adore le foot et j'aime bien la musique. Je déteste les épinards !" }], [q('What does Hugo love?', 'football', ['music', 'spinach']), q('What does he hate?', 'spinach', ['football', 'music'], 2)]),
      ex.speakSentence("J'aime le fromage.", { display: "J'aime le fromage.", translation: 'I like cheese.', imageId: 'cheese', acceptAlso: ['jaime le fromage'] }),
    ]),
    lesson({ title: 'Ne... pas', objectives: ['Make sentences negative'], skill: 'grammar', words: ['ne', 'pas'] }, [
      ex.grammarNote('Saying no', "Put **ne** before the verb and **pas** after it:\n\n- *Je suis fatigué.* → **Je ne suis pas** fatigué.\n- *J'aime le thé.* → **Je n'aime pas** le thé. (ne → n' before a vowel)\n- After a negative, **un, une, des** become **de**: *J'ai un chat.* → *Je n'ai **pas de** chat.*\n\nIn everyday speech people often drop the ne: *J'aime pas.* Write it in full."),
      ex.cloze('Je ___ suis pas français.', 'ne', ['ne', "n'", 'pas'], 'I am not French.'),
      ex.cloze("Je n'aime ___ le café.", 'pas', ['ne', 'pas', 'non'], "I don't like coffee."),
      ex.cloze("Je n'ai pas ___ voiture.", 'de', ['une', 'de', 'la'], "I don't have a car."),
      ex.mcAnswer('Make it negative: "Il a un vélo."', "Il n'a pas de vélo.", ["Il n'a pas un vélo.", 'Il ne a pas de vélo.'], 0),
      ex.errorSpotting("Je ne aime pas les chiens.", 1, "n'", 'Before a vowel, ne becomes n\'.'),
      ex.tiles("I'm not tired.", ['Je', 'ne', 'suis', 'pas', 'fatigué.'], ['non', "n'"]),
      ex.typeAnswer('Write "I don\'t like tea."', ["je n'aime pas le thé"]),
      ex.dictation("Elle n'est pas là."),
      ex.speakSentence("Je ne comprends pas.", { display: 'Je ne comprends pas.', translation: "I don't understand." }),
    ]),
  ]);
}

function erVerbs(adult: boolean): UnitDraft {
  return unit({ title: 'Verbs in -er', description: 'Parler, habiter, aimer, manger: the biggest family of French verbs.', objectives: ['Conjugate -er verbs in the present', 'Say where you live and what languages you speak'], skills: ['grammar', 'speaking'], imageId: 'house' }, [
    lesson({ title: 'Je parle, tu parles', objectives: ['Learn the -er pattern'], skill: 'grammar', words: ['parler', 'habiter'] }, [
      ex.grammarNote('The -er pattern', "Take **parler** (to speak), drop -er, add the ending:\n\n- je parl**e**\n- tu parl**es**\n- il / elle parl**e**\n- nous parl**ons**\n- vous parl**ez**\n- ils / elles parl**ent**\n\nGood news: *parle, parles, parlent* all sound the same."),
      ex.cloze('Je ___ français.', 'parle', ['parle', 'parles', 'parlez'], 'I speak French.'),
      ex.cloze('Tu ___ à Lyon ?', 'habites', ['habite', 'habites', 'habitons'], 'Do you live in Lyon?'),
      ex.cloze('Nous ___ anglais.', 'parlons', ['parlez', 'parlons', 'parlent'], 'We speak English.'),
      ex.cloze('Vous ___ où ?', 'habitez', ['habitez', 'habitent', 'habites'], 'Where do you live?'),
      ex.cloze('Ils ___ une pizza.', 'mangent', ['mange', 'mangent', 'mangez'], 'They are eating a pizza.'),
      ex.mcAnswer('Which two sound the same?', 'je parle / ils parlent', ['nous parlons / vous parlez', 'tu parles / vous parlez'], 0),
      ex.tiles('She lives in Paris.', ['Elle', 'habite', 'à', 'Paris.'], ['habitez', 'en']),
      ex.typeAnswer('Write "We speak French."', ['nous parlons français']),
      ex.speakSentence("J'habite à Chennai.", { display: "J'habite à Chennai.", translation: 'I live in Chennai.', acceptAlso: ['jhabite a chennai'] }),
    ]),
    lesson({ title: adult ? 'My day' : 'My week', objectives: ['Use -er verbs to talk about routines'], skill: 'reading', words: ['travailler', 'écouter', 'regarder'] }, [
      ex.grammarNote('More -er verbs', '- **travailler** to work\n- **étudier** to study\n- **écouter** to listen to\n- **regarder** to watch\n- **jouer** to play\n- **manger** to eat (nous mang**e**ons keeps the e)'),
      ex.mcAnswer('"Je regarde la télé" means...', 'I watch TV', ['I listen to the TV', 'I play TV'], 0),
      ex.cloze("Il ___ de la musique.", 'écoute', ['écoute', 'écoutes', 'écoutez'], 'He listens to music.'),
      ex.cloze('Nous ___ beaucoup.', 'travaillons', ['travaillez', 'travaillons', 'travaille'], 'We work a lot.'),
      ex.reading(adult ? 'Une journée' : 'Ma semaine', adult ? "Je m'appelle Marc. Je travaille dans un bureau à Lille. Le matin, j'écoute la radio. Le soir, je regarde un film avec ma femme. Le samedi, nous jouons au tennis." : "Salut, je suis Zoé. J'étudie au collège. Le mercredi, je joue au basket. Le soir, j'écoute de la musique et je regarde des vidéos.", adult ? [q('Where does Marc work?', 'In an office', ['In a shop', 'At home']), q('What do they do on Saturdays?', 'They play tennis', ['They watch a film', 'They work'], 1)] : [q('When does Zoé play basketball?', 'On Wednesdays', ['On Saturdays', 'Every evening']), q('What does she do in the evening?', 'Listens to music and watches videos', ['Plays basketball', 'Studies'], 2)]),
      ex.errorSpotting('Vous parlent anglais ?', 1, 'parlez', 'With vous, the ending is -ez.'),
      ex.dictation('Tu joues au foot ?'),
      ex.speakSentence(adult ? 'Je travaille à Paris.' : "J'étudie le français.", { display: adult ? 'Je travaille à Paris.' : "J'étudie le français.", translation: adult ? 'I work in Paris.' : 'I study French.' }),
    ]),
  ]);
}

function questions(adult: boolean): UnitDraft {
  return unit({ title: 'Asking questions', description: 'Est-ce que, qu\'est-ce que and the question words.', objectives: ['Ask yes/no questions', 'Use où, quand, comment, combien'], skills: ['grammar', 'speaking'], imageId: 'map_pin' }, [
    lesson({ title: 'Est-ce que... ?', objectives: ['Ask yes/no questions three ways'], skill: 'grammar', words: ['est-ce que', 'où', 'quand'] }, [
      ex.grammarNote('Three ways to ask', `- Raise your voice: **Tu parles anglais ?**\n- Add **est-ce que**: **Est-ce que tu parles anglais ?**\n- Swap verb and subject (more formal): **Parlez-vous anglais ?**\n\nQuestion words: **où** where, **quand** when, **comment** how, **combien** how much, **qui** who, **qu'est-ce que** what.${adult ? '' : '\n\nWith friends, just raise your voice at the end.'}`),
      ex.mcAnswer('"Où est la gare ?" means...', 'Where is the station?', ['When is the train?', 'How is the station?'], 0),
      ex.mcAnswer('Which word asks "how much"?', 'combien', ['comment', 'quand'], 2),
      ex.cloze("___ tu t'appelles ?", 'Comment', ['Comment', 'Où', 'Quand'], 'What is your name?'),
      ex.cloze("___ est-ce que tu habites ?", 'Où', ['Qui', 'Où', 'Combien'], 'Where do you live?'),
      ex.cloze("Qu'est-ce que ___ ?", "c'est", ["c'est", 'est', 'sont'], 'What is it?'),
      ex.tiles('Do you speak French?', ['Est-ce', 'que', 'tu', 'parles', 'français ?'], ['où', 'comment']),
      ex.soundPick('Parlez-vous anglais ?', ['Parlez-vous anglais ?', 'Vous parlez anglais.'], 'Question or statement?'),
      ex.typeAnswer('Write "Where is the hotel?"', ["où est l'hôtel", "où est l'hotel"]),
      ex.speakSentence('Pouvez-vous répéter, s\'il vous plaît ?', { display: "Pouvez-vous répéter, s'il vous plaît ?", translation: 'Can you repeat, please?', acceptAlso: ['pouvez vous repeter sil vous plait'] }),
    ]),
  ]);
}

function cafe(adult: boolean): UnitDraft {
  return unit({ title: adult ? 'At the café' : 'At the snack bar', description: 'Order food and drink, and ask for the bill.', objectives: ['Order politely with je voudrais', 'Understand prices'], skills: ['speaking', 'listening'], goalTags: ['travel', 'everyday'], imageId: 'coffee' }, [
    lesson({ title: 'Je voudrais...', objectives: ['Order politely'], skill: 'speaking', words: ['je voudrais', "l'addition"] }, [
      ex.grammarNote('Ordering', "- **Je voudrais un café, s'il vous plaît.** I would like a coffee, please.\n- **Un croissant et un jus d'orange.** A croissant and an orange juice.\n- **C'est combien ?** How much is it?\n- **L'addition, s'il vous plaît.** The bill, please.\n\nAlways start with **Bonjour** when you walk in. It matters in France."),
      withImage(ex.mcAnswer('How do you order a coffee politely?', "Je voudrais un café, s'il vous plaît.", ['Café !', 'Je suis un café.'], 0), 'coffee'),
      withImage(ex.mcAnswer('"L\'addition, s\'il vous plaît" means...', 'The bill, please', ['The menu, please', 'More water, please'], 1), 'money'),
      withImage(ex.cloze("Je ___ un croissant.", 'voudrais', ['voudrais', 'suis', 'ai'], 'I would like a croissant.'), 'croissant'),
      ex.soundPick("C'est combien ?", ["C'est combien ?", "C'est comment ?", "C'est quand ?"], 'Which question do you hear?'),
      ex.listening([{ speaker: 'Serveur', text: 'Bonjour ! Vous désirez ?' }, { speaker: 'Cliente', text: "Bonjour. Je voudrais un thé et une crêpe, s'il vous plaît." }, { speaker: 'Serveur', text: "Très bien. Ça fait six euros cinquante." }], [q('What does the customer order?', 'A tea and a crêpe', ['A coffee and a crêpe', 'A tea and a croissant']), q('How much is it?', '6.50 euros', ['5.60 euros', '16.50 euros'], 1)]),
      ex.conversation('Ordering', [
        turn.npc('Bonjour ! Qu\'est-ce que vous désirez ?', 'Hello! What would you like?'),
        turn.user([["Bonjour. Je voudrais un chocolat chaud, s'il vous plaît.", true, 'Polite and clear.'], ['Chocolat.', false, 'Too short. Start with bonjour and je voudrais.'], ["J'ai un chocolat.", false, 'That means you have one.']]),
        turn.npc('Voilà. Autre chose ?', 'Here you are. Anything else?'),
        turn.user([["Non merci. L'addition, s'il vous plaît.", true, 'Perfect.'], ['Au revoir, merci, bonjour.', false, 'Ask for the bill: l\'addition.'], ["Oui, j'ai faim.", false, 'Then say what you would like to eat.']]),
      ]),
      ex.dictation("Un café, s'il vous plaît."),
      ex.speakSentence("L'addition, s'il vous plaît.", { display: "L'addition, s'il vous plaît.", translation: 'The bill, please.', acceptAlso: ['laddition sil vous plait'] }),
    ]),
  ]);
}

function directions(): UnitDraft {
  return unit({ title: 'Finding your way', description: 'Ask where something is and follow simple directions.', objectives: ['Ask for directions', 'Understand à gauche, à droite, tout droit'], skills: ['listening', 'speaking'], goalTags: ['travel'], imageId: 'map_pin' }, [
    lesson({ title: 'Où est... ?', objectives: ['Ask the way', 'Follow directions'], skill: 'listening', words: ['à gauche', 'à droite', 'tout droit'] }, [
      ex.grammarNote('Directions', "- **Pardon, où est la gare ?** Excuse me, where is the station?\n- **à gauche** on the left, **à droite** on the right\n- **tout droit** straight on\n- **près d'ici** near here, **loin** far\n- **C'est à cinq minutes.** It's five minutes away."),
      ex.mcAnswer('"Tournez à droite" means...', 'Turn right', ['Turn left', 'Go straight on'], 0),
      ex.mcAnswer('How do you say "straight on"?', 'tout droit', ['à droite', 'à gauche'], 2),
      ex.soundPick('à gauche', ['à gauche', 'à droite', 'tout droit'], 'Which direction do you hear?'),
      ex.soundPick('tout droit', ['à droite', 'tout droit', 'à gauche'], 'Which direction do you hear?'),
      ex.cloze('Pardon, ___ est la gare ?', 'où', ['où', 'qui', 'quand'], 'Excuse me, where is the station?'),
      ex.listening([{ speaker: 'Touriste', text: "Pardon, madame. Où est l'hôtel du Parc ?" }, { speaker: 'Dame', text: "Allez tout droit, puis tournez à gauche. C'est à dix minutes." }], [q('First, the tourist should go...', 'straight on', ['left', 'right']), q('Then turn...', 'left', ['right', 'back'], 0), q('How far is it?', '10 minutes', ['2 minutes', '20 minutes'], 1)]),
      ex.typeAnswer('Write "on the left".', ['à gauche', 'a gauche']),
      ex.speakSentence("Pardon, où est l'hôtel ?", { display: "Pardon, où est l'hôtel ?", translation: 'Excuse me, where is the hotel?', acceptAlso: ['pardon ou est lhotel'] }),
    ]),
  ]);
}

function time(): UnitDraft {
  return unit({ title: 'Time and dates', description: 'Tell the time and talk about when things happen.', objectives: ['Ask and tell the time', 'Use the days of the week'], skills: ['vocabulary', 'listening'], goalTags: ['work', 'travel', 'everyday'], imageId: 'clock' }, [
    lesson({ title: 'Il est quelle heure ?', objectives: ['Tell the time'], skill: 'vocabulary', words: ['heure', 'midi', 'minuit'] }, [
      ex.grammarNote('Telling the time', "- **Il est quelle heure ?** What time is it?\n- **Il est trois heures.** It's three o'clock.\n- **Il est deux heures et demie.** It's half past two.\n- **Il est huit heures et quart.** It's quarter past eight.\n- **Il est midi / minuit.** It's noon / midnight.\n\nTimetables use 24 hours: *quinze heures* = 3 pm."),
      withImage(ex.mcAnswer('"Il est trois heures" means...', "It's three o'clock", ["It's half past three", "It's three minutes"], 0), 'clock'),
      ex.mcAnswer('"Il est midi" means...', "It's noon", ["It's midnight", "It's half past"], 1),
      ex.cloze('Il est deux heures et ___.', 'demie', ['demie', 'quart', 'midi'], "It's half past two."),
      ex.soundPick('Il est huit heures.', ['Il est huit heures.', 'Il est dix heures.', 'Il est six heures.'], 'What time do you hear?'),
      ex.mcAnswer('Your train is at "dix-sept heures". That is...', '5 pm', ['7 pm', '10 am'], 2),
      ex.typeAnswer('Write "It is one o\'clock." (une heure)', ['il est une heure']),
      ex.dictation('Il est neuf heures.'),
      ex.speakSentence('Il est quelle heure ?', { display: 'Il est quelle heure ?', translation: 'What time is it?' }),
    ]),
  ]);
}

function hobbies(): UnitDraft {
  return unit({ title: 'Free time', description: 'Sports, music and what you do at the weekend.', objectives: ['Say what you play and do', 'Use jouer à and faire de'], skills: ['vocabulary', 'speaking'], imageId: 'ball' }, [
    lesson({ title: 'Je joue au foot', objectives: ['Talk about sports and hobbies'], skill: 'vocabulary', words: ['jouer', 'faire'] }, [
      ex.grammarNote('Free time', "- **jouer au** foot, **au** basket, **aux** jeux vidéo (games and sports)\n- **jouer du** piano, **de la** guitare (instruments)\n- **faire du** vélo, **de la** natation (activities)\n\n**à + le = au**, **de + le = du**."),
      withImage(ex.cloze('Je joue ___ foot.', 'au', ['au', 'du', 'à la'], 'I play football.'), 'ball'),
      withImage(ex.cloze('Elle joue ___ guitare.', 'de la', ['au', 'de la', 'du'], 'She plays the guitar.'), 'guitar'),
      withImage(ex.cloze('Nous faisons ___ vélo.', 'du', ['du', 'au', 'de la'], 'We go cycling.'), 'bike'),
      ex.mcAnswer('"Je fais de la natation" means...', 'I go swimming', ['I play football', 'I go dancing'], 0),
      ex.listening([{ speaker: 'Nina', text: "Le week-end, je fais du vélo avec mon frère. Le dimanche, je joue du piano." }], [q('What does Nina do with her brother?', 'Cycling', ['Piano', 'Football']), q('When does she play the piano?', 'On Sundays', ['On Saturdays', 'Every day'], 1)]),
      ex.tiles('I play video games.', ['Je', 'joue', 'aux', 'jeux', 'vidéo.'], ['du', 'au']),
      ex.dictation('Tu fais du sport ?'),
      ex.speakSentence('Je joue au basket.', { display: 'Je joue au basket.', translation: 'I play basketball.' }),
    ]),
  ]);
}

/** Teen T3 / adult A1 units. */
export function proSentenceUnits(adult: boolean): UnitDraft[] {
  const shared = [introductions(adult), etre(adult), avoir(adult), articles(adult), negationAndLikes(adult), erVerbs(adult), questions(adult)];
  return adult ? [...shared, cafe(true), directions(), time()] : [...shared, hobbies(), cafe(false)];
}

// ------------------------------------------------------------------ kids

function kidsHello(): UnitDraft {
  return unit({ title: 'Bonjour!', description: 'Say hello, your name and goodbye.', objectives: ['Say bonjour and au revoir', 'Say your name'], skills: ['speaking', 'listening'], imageId: 'kid' }, [
    lesson({ title: 'Bonjour, au revoir', objectives: ['Say hello and goodbye'], skill: 'speaking', words: ['bonjour', 'au revoir', 'merci'] }, [
      withImage(ex.grammarNote('Hello!', "**Bonjour!** means hello.\n\n**Au revoir!** means goodbye.\n\n**Merci!** means thank you."), 'kid'),
      ex.soundPick('bonjour', ['bonjour', 'au revoir', 'merci'], 'Which word do you hear?'),
      ex.soundPick('au revoir', ['merci', 'au revoir', 'bonjour'], 'Which word do you hear?'),
      ex.soundPick('merci', ['au revoir', 'bonjour', 'merci'], 'Which word do you hear?'),
      ex.speakWord('bonjour', { display: 'Bonjour!', imageId: 'kid' }),
      ex.speakWord('au revoir', { display: 'Au revoir!' }),
      ex.speakWord('merci', { display: 'Merci!', imageId: 'heart' }),
    ]),
    lesson({ title: "Je m'appelle...", objectives: ['Say your name'], skill: 'speaking', words: ["je m'appelle"] }, [
      withImage(ex.grammarNote('My name', "**Je m'appelle Léo.** My name is Léo.\n\n**Comment tu t'appelles?** What is your name?"), 'boy'),
      ex.soundPick("Je m'appelle Léo.", ["Je m'appelle Léo.", "Je m'appelle Lou.", "Je m'appelle Max."], 'Who is it?'),
      withImage(ex.mcAnswer('The girl says her name. What does she say?', "Je m'appelle Emma.", ['Au revoir Emma.', 'Merci Emma.'], 0), 'girl'),
      ex.speakSentence("Je m'appelle Léo.", { display: "Je m'appelle Léo.", acceptAlso: ['je mappelle leo'] }),
      ex.speakSentence("Comment tu t'appelles ?", { display: "Comment tu t'appelles?", audioFirst: true, acceptAlso: ['comment tu tappelles'] }),
      ex.conversation('Hello, friend!', [
        turn.npc("Bonjour! Je m'appelle Zoé.", "Hello! I'm Zoé."),
        turn.user([["Bonjour Zoé! Je m'appelle Sam.", true, 'Super!'], ['Au revoir!', false, 'That means goodbye.']]),
        turn.npc('Au revoir, Sam!', 'Bye, Sam!'),
        turn.user([['Au revoir!', true, 'Bravo!'], ['Bonjour!', false, 'Zoé is leaving. Say goodbye.']]),
      ]),
    ]),
  ]);
}

function kidsCestUn(): UnitDraft {
  const items: Array<[string, string, 'un' | 'une']> = [['chat', 'cat', 'un'], ['pomme', 'apple', 'une'], ['chien', 'dog', 'un'], ['fleur', 'flower', 'une'], ['ballon', 'ball', 'un'], ['maison', 'house', 'une']];
  const ex1: ExerciseDraft[] = [withImage(ex.grammarNote("C'est un...", "**C'est un chat!** It's a cat.\n\n**C'est une pomme!** It's an apple.\n\nSome words use **un**, some use **une**."), 'cat')];
  items.forEach(([w, img, art]) => ex1.push(withImage(ex.cloze(`C'est ___ ${w}.`, art, ['un', 'une']), img)));
  ex1.push(ex.speakSentence("C'est un chat.", { display: "C'est un chat!", imageId: 'cat', acceptAlso: ['cest un chat'] }));
  const ex2: ExerciseDraft[] = items.map(([w, img], i) => ex.listenTap(`C'est ${items[i]![2]} ${w}.`, img, items.filter((x) => x[1] !== img).map((x) => x[1]).slice(i % 3, (i % 3) + 2), i % 3));
  ex2.push(ex.speakSentence("C'est une fleur.", { display: "C'est une fleur!", imageId: 'flower', acceptAlso: ['cest une fleur'] }));
  return unit({ title: "C'est un chat!", description: 'Say what things are with c\'est un and c\'est une.', objectives: ["Say c'est un / c'est une", 'Find the picture you hear'], skills: ['speaking', 'listening'], imageId: 'cat' }, [
    lesson({ title: 'Un or une?', objectives: ["Say c'est un, c'est une"], skill: 'vocabulary', words: ["c'est"] }, ex1),
    lesson({ title: 'What is it?', objectives: ['Listen and find the picture'], skill: 'listening' }, ex2),
  ]);
}

function kidsJaime(): UnitDraft {
  return unit({ title: "J'aime!", description: 'Say what you like to eat and play.', objectives: ["Say j'aime", 'Understand what friends like'], skills: ['speaking', 'listening'], imageId: 'ice_cream' }, [
    lesson({ title: "J'aime les pommes", objectives: ["Say j'aime"], skill: 'speaking', words: ["j'aime"] }, [
      withImage(ex.grammarNote("J'aime", "**J'aime** means *I like*.\n\n**J'aime les pommes!** I like apples.\n\n**Je n'aime pas...** means *I don't like*."), 'heart'),
      ex.listenTap("J'aime les pommes.", 'apple', ['banana', 'cheese'], 0),
      ex.listenTap("J'aime le chocolat.", 'chocolate', ['cake', 'milk'], 1),
      ex.listenTap("J'aime les fraises.", 'strawberry', ['apple', 'carrot'], 2),
      ex.listenTap("J'aime le gâteau.", 'cake', ['bread', 'egg'], 1),
      withImage(ex.mcAnswer('Tom likes cake. He says...', "J'aime le gâteau!", ["Je n'aime pas le gâteau.", "C'est un chat."], 0), 'cake'),
      ex.speakSentence("J'aime les pommes.", { display: "J'aime les pommes!", imageId: 'apple', acceptAlso: ['jaime les pommes'] }),
      ex.speakSentence("J'aime le chocolat.", { display: "J'aime le chocolat!", imageId: 'chocolate', acceptAlso: ['jaime le chocolat'] }),
    ]),
  ]);
}

function kidsCaVa(): UnitDraft {
  return unit({ title: 'Ça va?', description: 'Say how you feel.', objectives: ['Ask ça va?', 'Say how you feel'], skills: ['speaking', 'listening'], imageId: 'happy' }, [
    lesson({ title: 'Ça va bien!', objectives: ['Say how you feel'], skill: 'speaking', words: ['ça va', 'content', 'triste'] }, [
      withImage(ex.grammarNote('How are you?', "**Ça va?** How are you?\n\n**Ça va bien!** I'm fine!\n\n**Je suis content.** I'm happy. (girls say **contente**)\n\n**Je suis triste.** I'm sad."), 'happy'),
      ex.listenTap('Je suis content.', 'happy', ['sad', 'angry'], 0),
      ex.listenTap('Je suis triste.', 'sad', ['happy', 'angry'], 1),
      ex.soundPick('Ça va bien!', ['Ça va bien!', 'Au revoir!', 'Merci!'], 'What do you hear?'),
      withImage(ex.mcAnswer('Your friend is sad. Which word?', 'triste', ['content', 'bonjour'], 2), 'sad'),
      ex.conversation('Ça va?', [
        turn.npc('Salut! Ça va?', 'Hi! How are you?'),
        turn.user([['Ça va bien, merci!', true, 'Super!'], ["Je m'appelle bien.", false, 'Try: ça va bien!']]),
      ]),
      ex.speakSentence('Ça va bien!', { display: 'Ça va bien!', imageId: 'happy', acceptAlso: ['ca va bien'] }),
      ex.speakSentence('Je suis content.', { display: 'Je suis content!', imageId: 'happy', acceptAlso: ['je suis contente'] }),
    ]),
  ]);
}

export function kidsSentenceUnits(): UnitDraft[] {
  return [kidsHello(), kidsCestUn(), kidsJaime(), kidsCaVa()];
}
