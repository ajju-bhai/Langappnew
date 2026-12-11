import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, question as q, unit } from '../builders';

const { cloze, mc, mcAnswer, tenseTransform: tt, prepositionChoice: pc, sentenceOrder: so, errorSpotting: es, synonymMatch: syn, antonymMatch: ant, reading, listening, dictation, speakSentence: say, grammarNote: note, typeAnswer: ta, guidedWriting, essay } = ex;

// ---------------------------------------------------------------- U1 Nouns & articles
const u1 = unit(
  {
    title: 'Nouns and articles',
    description: 'Use a, an, the and no article with confidence, and know your common and proper nouns.',
    objectives: ['Choose a or an by the sound of the next word', 'Know when to use the and when to use no article', 'Spot common, proper and abstract nouns'],
    imageId: 'book',
  },
  [
    lesson({ title: 'A, an or the?', objectives: ['Use a and an correctly', 'Use the for something already known'], skill: 'grammar', words: ['a', 'an', 'the', 'article'] }, [
      note(
        'Articles: a, an and the',
        `**Articles** come before nouns.\n\n- Use **a** before a consonant *sound*: *a book, a university* (it starts with a "y" sound).\n- Use **an** before a vowel *sound*: *an apple, an hour* (the "h" is silent).\n- Use **the** when both people know which one: *Close the door.* Also for one-of-a-kind things: *the sun, the best player*.\n\n| Use | Example |\n|---|---|\n| First mention | I saw **a** dog. |\n| Second mention | **The** dog was huge. |\n| Only one | **The** moon is bright tonight. |\n\n**Common mistake:** *I have a old bike.* Say **an** old bike, because "old" starts with a vowel sound.`,
      ),
      cloze('I have ___ idea for our science project.', 'an', ['a', 'an', 'the']),
      cloze('She is ___ best player in our team.', 'the', ['a', 'an', 'the']),
      cloze('My brother has ___ old bike that he loves.', 'an', ['a', 'an', 'the']),
      cloze('We waited for ___ hour before the bus came.', 'an', ['a', 'an', 'the']),
      cloze('She wants to join ___ university club next year.', 'a', ['a', 'an', 'the']),
      es('We saw a elephant at the zoo.', 2, 'an', 'Elephant starts with a vowel sound, so use "an".'),
      es('Can I borrow an pencil, please?', 3, 'a', 'Pencil starts with a consonant sound, so use "a".'),
      so(['I', 'need', 'an', 'umbrella', 'today']),
      mc('Choose the pair for the blanks: "I saw ___ dog in the park. ___ dog was very big."', ['a / The', 'the / A', 'a / A', 'the / The'], 0, 'Use "a" the first time, and "the" when you mention the same dog again.'),
    ]),
    lesson({ title: 'The or no article?', objectives: ['Leave out the article with general plurals, meals and sports', 'Use the with instruments and one-of-a-kind things'], skill: 'grammar', words: ['zero article', 'general'] }, [
      note(
        'No article (the zero article)',
        `Sometimes we use **no article** at all.\n\n- **General plurals and uncountable nouns:** *I like music. Dogs are friendly.*\n- **Meals:** *We have lunch at one.*\n- **Sports and school subjects:** *She plays tennis. He studies science.*\n- **Languages:** *My friend speaks Spanish.*\n- **Some places in a fixed phrase:** *go to school, go to bed, be at home.*\n\nUse **the** with musical instruments: *She plays the guitar.*\n\n**Common mistake:** *He plays the football.* Say *He plays football.*`,
      ),
      mc('Which sentence is correct for talking about music in general?', ['I like the music.', 'I like music.', 'I like a music.'], 1, 'For general ideas, use no article.'),
      mc('Which sentence is correct?', ['We have lunch at one o\'clock.', 'We have the lunch at one o\'clock.', 'We have a lunch at one o\'clock.'], 0, 'Meals normally have no article.'),
      cloze('Mia plays ___ guitar in the school band.', 'the', ['the', 'a', 'an']),
      cloze('After dinner, we watched ___ film about space.', 'a', ['the', 'a', 'an']),
      cloze('Please close ___ window. It is very cold in here.', 'the', ['a', 'an', 'the']),
      es('He plays the football on Saturdays.', 2, 'football', 'We do not use "the" with sports.'),
      es('She is learning the French at school.', 3, 'French', 'We do not use "the" with languages or school subjects.'),
      mc('Which sentence is correct?', ['I go to the school by bus every day.', 'I go to school by bus every day.', 'I go to a school by bus every day.'], 1, 'When you talk about being a student, say "go to school" with no article.'),
      so(['We', 'go', 'to', 'school', 'by', 'bike']),
      mc('Which sentence is correct?', ['Children need the sleep.', 'Children need sleep.', 'Children need a sleep.'], 1, 'Sleep is uncountable and general here, so no article.'),
    ]),
    lesson({ title: 'Common and proper nouns', objectives: ['Tell common and proper nouns apart', 'Use capital letters for proper nouns'], skill: 'reading', words: ['noun', 'proper noun', 'abstract noun'] }, [
      note(
        'Types of noun',
        `A **noun** names a person, place, thing or idea.\n\n| Type | Example | Capital letter? |\n|---|---|---|\n| Common | teacher, city, river | No |\n| Proper | Mr Khan, Chennai, the Ganges | Yes |\n| Abstract | happiness, friendship, fear | No |\n\n**Common mistake:** *We visited paris last summer.* Names of cities, people and countries always start with a capital letter: *Paris*.`,
      ),
      mc('Which word is a proper noun?', ['teacher', 'Chennai', 'city', 'river'], 1),
      mcAnswer('Which word is an abstract noun (an idea or feeling)?', 'friendship', ['football', 'classroom', 'bicycle'], 2),
      es('We visited paris last summer.', 2, 'Paris', 'Names of cities need a capital letter.'),
      es('My friend arjun plays cricket every weekend.', 2, 'Arjun', 'A person\'s name is a proper noun.'),
      cloze('I read ___ interesting article about space.', 'an', ['a', 'an', 'the']),
      mc('Which sentence is correct?', ['We went to the beach in july.', 'We went to the beach in July.', 'we went to the beach in July.'], 1, 'Months start with a capital letter.'),
      reading('The Robotics Club', 'Our school has a robotics club. It meets on Thursday afternoons in the science lab. Last week, the members built a small robot from a kit. The robot can move forward and turn left. Mr Das, the club leader, says that patience is the most important skill. Next month, the club will take part in a competition in Bengaluru.', [
        q('When does the club meet?', 'On Thursday afternoons', ['On Monday mornings', 'On Friday evenings', 'Every day after lunch'], 0),
        q('What did the members build last week?', 'A small robot', ['A science lab', 'A computer game', 'A school bus'], 1),
        q('Which word in the passage is an abstract noun?', 'patience', ['robot', 'Bengaluru', 'competition'], 2, 'Patience is a quality, not a physical thing.'),
      ]),
      dictation('I saw an owl in the garden this morning.'),
      say('I have an idea for a school project.'),
    ]),
  ],
);

// ---------------------------------------------------------------- U2 Plurals
const u2 = unit(
  {
    title: 'Plurals',
    description: 'Make regular, irregular and tricky plurals, and handle nouns you cannot count.',
    objectives: ['Add -s, -es and -ies correctly', 'Use common irregular plurals', 'Use much, many and some with countable and uncountable nouns'],
    imageId: 'book',
  },
  [
    lesson({ title: 'Regular plurals: -s, -es, -ies', objectives: ['Add -s, -es or change y to ies'], skill: 'grammar', words: ['plural', 'singular', 'boxes', 'cities'] }, [
      note(
        'Making regular plurals',
        `Most nouns just add **-s**: *book → books*, *boy → boys*.\n\n| Ending | Rule | Example |\n|---|---|---|\n| s, x, z, ch, sh | add **-es** | bus → buses, box → boxes, watch → watches, dish → dishes |\n| consonant + y | change y to **-ies** | city → cities, hobby → hobbies |\n| vowel + y | just add **-s** | boy → boys, day → days |\n\n**Common mistake:** *two hobbys*. After a consonant, y changes to **ies**: *two hobbies*.`,
      ),
      mc('What is the plural of "box"?', ['boxs', 'boxes', 'boxies', 'boxen'], 1),
      mc('What is the plural of "city"?', ['citys', 'cityes', 'cities', 'citis'], 2),
      cloze('I saw five ___ in the garden.', 'butterflies', ['butterflys', 'butterflies', 'butterfly']),
      cloze('She packed three ___ for the trip.', 'watches', ['watchs', 'watches', 'watch']),
      cloze('The ___ are playing in the yard.', 'boys', ['boies', 'boys', 'boyes']),
      es('There are two bus outside the school.', 3, 'buses', 'Bus ends in s, so the plural adds -es.'),
      es('My brother has three hobbys.', 4, 'hobbies.', 'After a consonant, change y to ies.'),
      so(['The', 'boxes', 'are', 'on', 'the', 'shelf']),
      ta('Type the plural of "dish".', ['dishes'], true),
    ]),
    lesson({ title: 'Irregular plurals', objectives: ['Use child/children, man/men, foot/feet and other irregular plurals'], skill: 'grammar', words: ['children', 'feet', 'teeth', 'mice', 'people'] }, [
      note(
        'Irregular plurals',
        `Some plurals do not follow the rules. Learn them as pairs.\n\n| Singular | Plural |\n|---|---|\n| child | children |\n| man / woman | men / women |\n| foot / tooth | feet / teeth |\n| mouse | mice |\n| person | people |\n| sheep / fish | sheep / fish (no change) |\n\n**Common mistake:** *two childs*. The plural is **children**.`,
      ),
      cloze('Two ___ are waiting at the door.', 'women', ['womans', 'women', 'womens']),
      cloze('My ___ hurt after the long run.', 'feet', ['foots', 'feets', 'feet']),
      cloze('Brush your ___ twice a day.', 'teeth', ['tooths', 'teeth', 'toothes']),
      cloze('There are many ___ at the concert tonight.', 'people', ['persons', 'people', 'peoples']),
      es('The childs are playing football.', 1, 'children', 'Child has an irregular plural: children.'),
      es('I saw three mouses in the shed.', 3, 'mice', 'The plural of mouse is mice.'),
      mc('Which word has the same singular and plural form?', ['sheep', 'cow', 'goat', 'hen'], 0),
      so(['Two', 'children', 'are', 'feeding', 'the', 'sheep']),
      say('The children brush their teeth every night.'),
    ]),
    lesson({ title: 'Countable and uncountable nouns', objectives: ['Use much, many, some and a piece of correctly'], skill: 'listening', words: ['uncountable', 'homework', 'advice', 'information'] }, [
      note(
        'Countable and uncountable nouns',
        `**Countable** nouns can be counted: *one book, two books*. **Uncountable** nouns cannot: *water, music, advice, information, homework, news, bread*. They have no plural and take a singular verb.\n\n| Use with countable | Use with uncountable |\n|---|---|\n| many, a few, a/an | much, a little |\n| How **many** friends? | How **much** homework? |\n\nTo count an uncountable noun, use a phrase: *a piece of advice, a slice of bread, a glass of water.*\n\n**Common mistake:** *The news are good.* Say *The news is good.*`,
      ),
      cloze('How ___ homework do you have today?', 'much', ['much', 'many', 'a']),
      cloze('How ___ friends are coming to the party?', 'many', ['much', 'many', 'any']),
      cloze('Can I have a ___ of paper, please?', 'piece', ['piece', 'many', 'number']),
      mc('Which sentence is correct?', ['I need some advice.', 'I need an advice.', 'I need some advices.'], 0),
      mc('Which noun is uncountable?', ['information', 'idea', 'pencil', 'student'], 0),
      es('She gave me some informations about the trip.', 4, 'information', 'Information is uncountable, so it has no plural.'),
      es('The news are on at nine.', 2, 'is', 'News is uncountable and takes a singular verb.'),
      listening(
        [
          { speaker: 'Dev', text: 'Hi Asha, how much homework do you have tonight?' },
          { speaker: 'Asha', text: 'Not much. Just some maths and a page of reading. What about you?' },
          { speaker: 'Dev', text: 'I have a lot. I need to write a report and find some information about volcanoes.' },
          { speaker: 'Asha', text: 'I can give you some advice. The library has two good books about them.' },
        ],
        [
          q('How much homework does Asha have?', 'Not much', ['A lot', 'None at all', 'Two reports'], 1),
          q('What does Dev need to find?', 'Information about volcanoes', ['A maths book', 'A page of reading', 'A report from Asha'], 0),
          q('What does Asha offer Dev?', 'Some advice', ['Some bread', 'Some paper', 'Some money'], 2),
        ],
      ),
      dictation('We need some information about the school trip.'),
    ]),
  ],
);

// ---------------------------------------------------------------- U3 Pronouns
const u3 = unit(
  {
    title: 'Pronouns',
    description: 'Choose between I and me, my and mine, and himself and each other.',
    objectives: ['Use subject and object pronouns correctly', 'Tell possessive adjectives from possessive pronouns', 'Use reflexive pronouns'],
    imageId: 'book',
  },
  [
    lesson({ title: 'Subject and object pronouns', objectives: ['Use I/me, he/him, she/her, we/us and they/them correctly'], skill: 'grammar', words: ['pronoun', 'subject', 'object'] }, [
      note(
        'Subject and object pronouns',
        `A **pronoun** takes the place of a noun.\n\n| Subject (does the action) | Object (receives it) |\n|---|---|\n| I | me |\n| you | you |\n| he | him |\n| she | her |\n| it | it |\n| we | us |\n| they | them |\n\n*She* helps *him*. *We* like *them*.\n\nObject pronouns also come after prepositions: *with me, to them, for us*.\n\n**Common mistake:** *Her likes pizza.* The subject must be **She**.`,
      ),
      cloze('Mia is my friend. I sit next to ___ in class.', 'her', ['she', 'her', 'hers']),
      cloze('___ are playing basketball after school.', 'We', ['We', 'Us', 'Our']),
      cloze('Ravi is late. Please call ___.', 'him', ['he', 'him', 'his']),
      cloze('The teacher gave ___ a project, and we start today.', 'us', ['we', 'us', 'our']),
      es('Her likes pizza and pasta.', 0, 'She', 'The subject of the sentence needs a subject pronoun.'),
      es('Us are late for class.', 0, 'We', 'Use the subject pronoun "we" before the verb.'),
      mc('Which sentence is correct?', ['Give the book to I.', 'Give the book to me.', 'Give the book to my.'], 1, 'After "to", use an object pronoun.'),
      mc('Replace the names: "Anna and Tom are in my team." ___ are in my team.', ['They', 'Them', 'Their', 'He'], 0),
      so(['Can', 'you', 'help', 'me', 'with', 'this', 'puzzle?']),
    ]),
    lesson({ title: 'Possessives: my, mine and its', objectives: ['Use possessive adjectives and possessive pronouns', 'Tell its from it\'s'], skill: 'grammar', words: ['possessive', 'mine', 'yours', 'its'] }, [
      note(
        'Possessive adjectives and pronouns',
        `| Adjective (before a noun) | Pronoun (stands alone) |\n|---|---|\n| my bag | mine |\n| your bag | yours |\n| his / her bag | his / hers |\n| our bag | ours |\n| their bag | theirs |\n\n*This is **my** pen. That pen is **mine**.*\n\n**its or it's?** *Its* shows belonging (*The dog wagged its tail*). *It's* means *it is* or *it has* (*It's raining*). Possessive words never take an apostrophe.`,
      ),
      cloze('This is not my pen. Is it ___?', 'yours', ['your', 'yours', 'you']),
      cloze('They love ___ new school.', 'their', ['they', 'their', 'theirs']),
      cloze('The dog wagged ___ tail.', 'its', ['it\'s', 'its', 'it']),
      cloze('That bag is ___. I bought it yesterday.', 'mine', ['my', 'mine', 'me']),
      cloze('We won the match, so the trophy is ___.', 'ours', ['our', 'ours', 'us']),
      es('The cat licked it\'s paws.', 3, 'its', 'Use "its" without an apostrophe to show that something belongs to it.'),
      es('Is this pencil your?', 3, 'yours?', 'When there is no noun after it, use the pronoun "yours".'),
      mc('Which sentence is correct?', ['Their coming to our house.', 'They\'re coming to our house.', 'There coming to our house.'], 1, '"They\'re" means "they are".'),
      so(['The', 'red', 'jacket', 'is', 'hers']),
      say('That is her bike, and this one is mine.'),
    ]),
    lesson({ title: 'Reflexive pronouns', objectives: ['Use myself, himself, themselves and each other'], skill: 'reading', words: ['reflexive', 'myself', 'themselves', 'each other'] }, [
      note(
        'Reflexive pronouns',
        `Use a **reflexive pronoun** when the subject and the object are the same person.\n\n| Subject | Reflexive |\n|---|---|\n| I | myself |\n| you | yourself / yourselves |\n| he / she / it | himself / herself / itself |\n| we | ourselves |\n| they | themselves |\n\n*I cut myself.* *She taught herself to code.* *by myself* means "alone, without help".\n\nUse **each other** when two people do the same thing to one another: *Tara and Neha help each other.*\n\n**Common mistake:** *hisself, theirselves*. Say **himself** and **themselves**.`,
      ),
      cloze('I cut ___ while I was cooking.', 'myself', ['me', 'myself', 'mine']),
      cloze('Mia taught ___ to play the piano.', 'herself', ['her', 'herself', 'hers']),
      cloze('We enjoyed ___ at the water park.', 'ourselves', ['us', 'ourself', 'ourselves']),
      cloze('The twins made the cake by ___.', 'themselves', ['themselves', 'theirselves', 'them']),
      es('He hurt hisself in the game.', 2, 'himself', 'The reflexive pronoun for "he" is "himself".'),
      es('They looked at theirselves in the mirror.', 3, 'themselves', 'The correct form is "themselves".'),
      mcAnswer('Tara and Neha help ___ with their homework. (Tara helps Neha and Neha helps Tara.)', 'each other', ['themselves', 'them', 'theirs'], 1),
      reading('Learning by Yourself', 'Last summer, my cousin Karan taught himself to play the ukulele. He watched videos, practised for twenty minutes every day and recorded himself so that he could hear his mistakes. At first, his fingers hurt, and he nearly gave up. His sister encouraged him, and they now play songs for each other every weekend. Karan says that the best teacher is often yourself, as long as you keep trying.', [
        q('How did Karan learn the ukulele?', 'He taught himself with videos and daily practice', ['He took lessons at school', 'His sister taught him', 'He copied songs from the radio'], 0),
        q('Why did Karan record himself?', 'To hear his mistakes', ['To post videos online', 'To teach his sister', 'To win a competition'], 0),
        q('What do Karan and his sister do now?', 'They play songs for each other', ['They practise by themselves', 'They write songs together', 'They teach other students'], 0),
      ]),
      dictation('She made the poster all by herself.'),
    ]),
  ],
);

// ---------------------------------------------------------------- U4 Present simple vs continuous
const u4 = unit(
  {
    title: 'Present simple and present continuous',
    description: 'Talk about habits and facts, and about what is happening right now.',
    objectives: ['Form the present simple, with do/does and the -s ending', 'Form the present continuous with am/is/are + -ing', 'Choose the right tense for a habit or a moment in time'],
    imageId: 'clock',
  },
  [
    lesson({ title: 'Present simple: habits and facts', objectives: ['Add -s/-es for he, she and it', 'Make negatives and questions with do/does'], skill: 'grammar', words: ['routine', 'usually', 'never'] }, [
      note(
        'Present simple',
        `Use the **present simple** for habits, routines and facts: *I walk to school. The sun rises in the east.*\n\n| | Positive | Negative | Question |\n|---|---|---|---|\n| I/you/we/they | play | do not (don't) play | Do you play? |\n| he/she/it | play**s** | does not (doesn't) play | Does she play? |\n\n- he/she/it adds **-s** (**-es** after s, sh, ch, x, o: *watches, goes*; **-ies** after consonant + y: *studies*).\n- After **does/doesn't**, the verb has **no -s**: *Does he play?*\n\nCommon time words: *always, usually, often, sometimes, never, every day, on Mondays*.`,
      ),
      cloze('My dad ___ to work by train.', 'goes', ['go', 'goes', 'going']),
      cloze('Ana ___ not like spicy food.', 'does', ['do', 'does', 'is']),
      cloze('___ you play any sports?', 'Do', ['Do', 'Does', 'Are']),
      cloze('The bus ___ at eight o\'clock every morning.', 'leaves', ['leave', 'leaves', 'leaving']),
      es('My sister watch cartoons every evening.', 2, 'watches', 'With he/she/it, add -es to verbs ending in -ch.'),
      es('Does he plays the drums?', 2, 'play', 'After "does", use the base verb with no -s.'),
      tt('She likes tomatoes.', 'present_simple', 'present_simple', 'Make the sentence negative.', ['She does not like tomatoes.', 'She doesn\'t like tomatoes.']),
      so(['He', 'never', 'eats', 'breakfast', 'at', 'school']),
      mc('Which sentence is correct?', ['She don\'t study on Sundays.', 'She doesn\'t study on Sundays.', 'She not study on Sundays.'], 1),
    ]),
    lesson({ title: 'Present continuous: right now', objectives: ['Form am/is/are + -ing', 'Spell -ing forms correctly'], skill: 'grammar', words: ['now', 'at the moment', 'running', 'making'] }, [
      note(
        'Present continuous',
        `Use the **present continuous** for actions happening now or around now: *Look! It is raining. I am studying for a test this week.*\n\nForm: **am / is / are + verb-ing**.\n\n| Rule | Example |\n|---|---|\n| just add -ing | play → playing |\n| drop the silent e | make → making, write → writing |\n| double the final consonant (short vowel) | run → running, swim → swimming |\n\nTime words: *now, right now, at the moment, today, this week*.\n\n**Common mistake:** *They is walking.* Use **are** with they, we and you.`,
      ),
      cloze('Look! It ___ raining outside.', 'is', ['is', 'are', 'does']),
      cloze('We ___ studying for the maths test right now.', 'are', ['is', 'are', 'am']),
      cloze('Tom is ___ a video game at the moment.', 'playing', ['play', 'plays', 'playing']),
      cloze('She is ___ a new song for the school concert.', 'writing', ['writeing', 'writing', 'writting']),
      es('They is walking to the park.', 1, 'are', 'Use "are" with they.'),
      es('I am runing in the school race.', 2, 'running', 'Double the n in short-vowel verbs: running.'),
      tt('He plays the guitar.', 'present_simple', 'present_continuous', 'Say what he is doing right now.', ['He is playing the guitar.', 'He\'s playing the guitar.']),
      tt('I cook dinner.', 'present_simple', 'present_continuous', 'Say what you are doing right now.', ['I am cooking dinner.', 'I\'m cooking dinner.']),
      so(['What', 'are', 'you', 'reading', 'at', 'the', 'moment?']),
      dictation('My friends are waiting for me outside.'),
    ]),
    lesson({ title: 'Which tense?', objectives: ['Choose between present simple and present continuous', 'Avoid the continuous with verbs like know, like and want'], skill: 'listening', words: ['habit', 'state verb'] }, [
      mc('Choose the best answer: "Sara ___ English at the moment."', ['studies', 'is studying', 'study', 'studying'], 1, '"At the moment" signals the present continuous.'),
      mc('Choose the best answer: "She ___ English every day."', ['is studying', 'study', 'studies', 'studying'], 2, '"Every day" signals a habit, so use the present simple.'),
      mc('Which sentence is correct?', ['I am wanting a new phone.', 'I want a new phone.', 'I wanting a new phone.'], 1, 'Verbs like want, like, know and need are not normally used in the continuous.'),
      cloze('I usually ___ cereal for breakfast.', 'have', ['have', 'am having', 'having']),
      cloze('Be quiet! The baby ___.', 'is sleeping', ['sleeps', 'is sleeping', 'sleeping']),
      cloze('We ___ a test on Friday, so we are revising now.', 'have', ['have', 'are having', 'having']),
      tt('My brother is washing the car.', 'present_continuous', 'present_simple', 'Say it as a regular habit. End with "every Sunday".', ['My brother washes the car every Sunday.']),
      listening(
        [
          { speaker: 'Jia', text: 'Hello? Where are you, Omar?' },
          { speaker: 'Omar', text: 'I am at the bus stop. I usually walk to school, but today it is raining, so I am taking the bus.' },
          { speaker: 'Jia', text: 'Good idea. I am waiting outside the gate. Hurry up, the first lesson starts at nine!' },
        ],
        [
          q('What does Omar usually do?', 'He walks to school', ['He takes the bus', 'He rides a bike', 'He gets a lift'], 1),
          q('Why is Omar taking the bus today?', 'It is raining', ['He is late for practice', 'He lost his bike', 'He wants to meet Jia'], 0),
          q('Where is Jia?', 'Outside the school gate', ['At the bus stop', 'In the classroom', 'In the library'], 0),
        ],
      ),
      say('I usually walk to school, but today I am taking the bus.'),
      dictation('We are having a test on Friday.'),
    ]),
  ],
);

// ---------------------------------------------------------------- U5 Prepositions of place
const u5 = unit(
  {
    title: 'Prepositions of place',
    description: 'Say exactly where things are with in, on, at, under, between and more.',
    objectives: ['Use in, on and at for places', 'Use under, above, behind, between, next to and opposite', 'Describe a room or a picture'],
    imageId: 'house',
  },
  [
    lesson({ title: 'In, on and at', objectives: ['Choose in, on or at for a place'], skill: 'grammar', words: ['in', 'on', 'at'] }, [
      note(
        'In, on and at (place)',
        `| Preposition | Use | Examples |\n|---|---|---|\n| **in** | inside a space; cities and countries | in the box, in a car, in Mumbai, in India |\n| **on** | a surface; streets; floors | on the table, on the wall, on Park Road, on the second floor |\n| **at** | a point or an event | at the bus stop, at the door, at school, at the party |\n\n**Common mistake:** *My keys are at the bag.* Something inside a bag is **in** the bag.`,
      ),
      pc('The pizza is ___ the oven.', ['in', 'on', 'at'], 'in'),
      pc('Your phone is ___ the table.', ['in', 'on', 'at'], 'on'),
      pc('I will meet you ___ the bus stop.', ['in', 'on', 'at'], 'at'),
      pc('She lives ___ Mumbai.', ['in', 'on', 'at'], 'in'),
      pc('There is a spider ___ the ceiling.', ['in', 'on', 'at'], 'on'),
      pc('We are ___ school until four o\'clock.', ['in', 'on', 'at'], 'at'),
      es('My keys are at the bag.', 3, 'in', 'Things inside a bag are "in" the bag.'),
      so(['The', 'cat', 'is', 'sleeping', 'on', 'the', 'sofa']),
      mc('Choose the correct start: "___ the picture, you can see a dog."', ['In', 'On', 'At'], 0),
    ]),
    lesson({ title: 'Under, behind, between and more', objectives: ['Use under, above, behind, between, in front of, next to, opposite'], skill: 'grammar', words: ['between', 'opposite', 'behind', 'next to'] }, [
      note(
        'More prepositions of place',
        `| Preposition | Meaning |\n|---|---|\n| **under / below** | lower than something |\n| **over / above** | higher than something |\n| **behind** | at the back of |\n| **in front of** | at the front of |\n| **next to / beside** | very close, at the side |\n| **between** | in the middle of two things |\n| **opposite** | on the other side, facing |\n\n*The library is between the bank and the café. The park is opposite the school.*`,
      ),
      pc('The ball is ___ the chair.', ['under', 'above', 'between'], 'under'),
      pc('The library is ___ the bank and the café.', ['between', 'behind', 'opposite'], 'between'),
      pc('Hide ___ the door and surprise her!', ['behind', 'above', 'between'], 'behind'),
      pc('There is a tree ___ our house, so we cannot see the road.', ['in front of', 'under', 'between'], 'in front of'),
      pc('I sit ___ my best friend in maths.', ['next to', 'above', 'under'], 'next to'),
      pc('The plane flew ___ the clouds.', ['above', 'under', 'between'], 'above'),
      pc('The park is ___ the school, across the road.', ['opposite', 'behind', 'under'], 'opposite'),
      es('The cat is hiding between the sofa.', 4, 'behind', '"Between" needs two things. One sofa needs "behind" or "under".'),
      mc('Which word means "on the other side, facing"?', ['opposite', 'between', 'beside'], 0),
      so(['The', 'museum', 'is', 'opposite', 'the', 'train', 'station']),
      dictation('There is a bench between the two trees.'),
    ]),
    lesson({ title: 'Describing a room', objectives: ['Describe where things are in a room'], skill: 'reading', words: ['shelf', 'desk', 'poster', 'window'] }, [
      reading('My Desk', 'My desk is next to the window in my bedroom. On the desk there is a lamp, a laptop and a mug full of pens. Above the desk, there is a shelf with my favourite books. A poster of a football team hangs on the wall behind my chair. My school bag is under the desk, and my cat usually sleeps on the chair. I love my desk because it is the quietest place in the house.', [
        q('Where is the desk?', 'Next to the window', ['Behind the door', 'Opposite the bed', 'Under the shelf'], 0),
        q('What is above the desk?', 'A shelf with books', ['A football poster', 'A lamp', 'A window'], 1),
        q('Where is the school bag?', 'Under the desk', ['On the chair', 'Next to the cat', 'On the shelf'], 2),
      ]),
      pc('My school bag is ___ the desk.', ['under', 'above', 'between'], 'under'),
      pc('There is a clock ___ the door.', ['above', 'under', 'at'], 'above'),
      pc('My dog\'s bed is ___ the window.', ['next to', 'above', 'on'], 'next to'),
      pc('My grandparents live ___ the third floor.', ['in', 'on', 'at'], 'on'),
      es('The posters are in the wall.', 3, 'on', 'Use "on" for a surface such as a wall.'),
      so(['My', 'lamp', 'is', 'between', 'the', 'books', 'and', 'the', 'laptop']),
      mc('Which sentence is correct?', ['I sit in front the teacher.', 'I sit in front of the teacher.', 'I sit in front at the teacher.'], 1),
      dictation('My bike is behind the garage.'),
      say('The library is next to the school gate.'),
    ]),
  ],
);

// ---------------------------------------------------------------- U6 Adjectives & adverbs
const u6 = unit(
  {
    title: 'Adjectives and adverbs',
    description: 'Describe people and things with adjectives, and say how things happen with adverbs.',
    objectives: ['Put adjectives in the right order', 'Form adverbs with -ly and know the irregular ones', 'Use too, enough, very and really'],
    imageId: 'book',
  },
  [
    lesson({ title: 'Adjectives', objectives: ['Use adjectives before nouns and after be', 'Order adjectives correctly', 'Tell -ed from -ing adjectives'], skill: 'grammar', words: ['adjective', 'boring', 'tired'] }, [
      note(
        'Adjectives',
        `An **adjective** describes a noun. It goes **before** the noun (*a red bag*) or **after** be (*The bag is red*). It never adds -s: *two red bags*.\n\n**Order:** opinion → size → age → colour → material → noun.\n*a lovely small old blue wooden boat* (usually use two or three at most).\n\n**-ed or -ing?**\n- **-ing** describes the thing: *The film was boring.*\n- **-ed** describes the feeling: *I was bored.*\n\n**Common mistake:** *a red big bag.* Say *a big red bag*.`,
      ),
      mc('Which sentence has the correct adjective order?', ['She has a red big bag.', 'She has a big red bag.', 'She has a bag big red.'], 1),
      mc('Which phrase is correct?', ['a wooden old table', 'an old wooden table', 'a table old wooden'], 1),
      mc('Which word is an adjective? "The hungry cat ate quickly."', ['hungry', 'ate', 'quickly', 'cat'], 0),
      cloze('The film was so ___ that I fell asleep.', 'boring', ['bored', 'boring', 'bore']),
      cloze('I was ___ after the long walk.', 'tired', ['tire', 'tired', 'tiring']),
      es('The test was very difficult, so I felt worry.', 8, 'worried.', 'Use the -ed adjective "worried" to describe a feeling.'),
      so(['She', 'bought', 'a', 'small', 'blue', 'bag']),
      dictation('We stayed in a small old hotel by the sea.'),
      say('I live in a big, noisy city.'),
    ]),
    lesson({ title: 'Adverbs of manner', objectives: ['Form adverbs from adjectives', 'Use good/well and fast/hard correctly'], skill: 'grammar', words: ['adverb', 'quickly', 'carefully', 'well'] }, [
      cloze('She sings ___.', 'beautifully', ['beautiful', 'beautifully', 'beauty']),
      cloze('He is a ___ runner.', 'fast', ['fast', 'fastly', 'quickly']),
      cloze('My cousin plays the violin ___.', 'well', ['good', 'well', 'goodly']),
      cloze('The children waited ___ for their teacher.', 'patiently', ['patient', 'patiently', 'patience']),
      cloze('Please walk ___ in the corridor.', 'slowly', ['slow', 'slowly', 'slowness']),
      es('He drives very careful.', 3, 'carefully.', 'An adverb that describes how someone drives ends in -ly.'),
      es('She did good in the exam.', 2, 'well', '"Good" is an adjective. Use the adverb "well" after a verb.'),
      mc('Which word is an adverb?', ['happily', 'happy', 'happiness', 'happier'], 0),
      so(['The', 'team', 'played', 'brilliantly', 'yesterday']),
      ta('Type the adverb made from "easy".', ['easily'], true),
    ]),
    lesson({ title: 'Too, enough, very and really', objectives: ['Use degree adverbs', 'Place frequency adverbs correctly'], skill: 'reading', words: ['too', 'enough', 'always', 'rarely'] }, [
      cloze('He is not tall ___ to reach the shelf.', 'enough', ['too', 'enough', 'very']),
      cloze('The soup was ___ hot to eat, so I waited.', 'too', ['too', 'enough', 'much']),
      cloze('I am ___ excited about the school trip!', 'really', ['real', 'really', 'realy']),
      mc('Which sentence is correct?', ['She plays always chess.', 'She always plays chess.', 'Always she plays chess.'], 1, 'Frequency adverbs go before the main verb.'),
      mc('Which sentence is correct?', ['He is late always.', 'He always is late.', 'He is always late.'], 2, 'Frequency adverbs go after the verb "be".'),
      es('I can\'t hardly wait for the holidays.', 1, 'can', '"Hardly" already has a negative meaning, so do not add "not".'),
      so(['She', 'is', 'always', 'late', 'for', 'practice']),
      reading('A Day at the Skate Park', 'Last Saturday, Leo went to the skate park with his friends. The ramps were really crowded, so he waited patiently for his turn. Leo is not very confident, and he always skates carefully. That afternoon he tried a new trick, but he fell off. His friend Ria helped him up gently. "You are too hard on yourself," she said. "You skated well!" Leo smiled. He is already planning another visit.', [
        q('Why did Leo wait for his turn?', 'The ramps were crowded', ['He was too tired', 'He forgot his board', 'It was raining'], 0),
        q('How does Leo usually skate?', 'Carefully', ['Very fast', 'Badly', 'Noisily'], 0),
        q('What did Ria say about Leo?', 'He skated well', ['He was too slow', 'He should stop', 'He was late'], 1),
      ]),
      dictation('My little brother is always hungry after school.'),
      say('I usually go to bed early, but I am never tired in the morning.'),
    ]),
  ],
);

// ---------------------------------------------------------------- U7 Synonyms 1 & antonyms 1
const u7 = unit(
  {
    title: 'Synonyms, antonyms and prefixes',
    description: 'Build your word power with words that mean the same, words that mean the opposite, and the prefixes un- and dis-.',
    objectives: ['Match common synonyms', 'Match common antonyms', 'Make opposites with un- and dis-'],
    imageId: 'book',
  },
  [
    lesson({ title: 'Synonyms: words with the same meaning', objectives: ['Match words with a similar meaning', 'Swap a word for a synonym'], skill: 'vocabulary', words: ['enormous', 'tiny', 'glad', 'quick', 'clever', 'noisy'] }, [
      note(
        'Synonyms and antonyms',
        `**Synonyms** are words with almost the same meaning: *big* and *large*, *happy* and *glad*.\n**Antonyms** are words with opposite meanings: *hot* and *cold*, *early* and *late*.\n\nSynonyms are not always identical. *Huge* is bigger than *large*. Check how strong the word is, and think about the sentence around it.\n\nUsing synonyms makes your writing more interesting because you do not repeat the same word again and again.`,
      ),
      syn([['big', 'large'], ['small', 'tiny'], ['happy', 'glad'], ['fast', 'quick']]),
      syn([['begin', 'start'], ['finish', 'end'], ['buy', 'purchase'], ['smart', 'clever']], ['slow']),
      syn([['scared', 'afraid'], ['angry', 'furious'], ['loud', 'noisy'], ['difficult', 'hard'], ['simple', 'easy']]),
      mc('Which word means the same as "enormous"?', ['huge', 'tiny', 'narrow', 'quiet'], 0),
      mc('Which word means the same as "glad"?', ['sad', 'pleased', 'angry', 'tired'], 1),
      mc('Replace "big" in "We live in a big house."', ['large', 'tiny', 'narrow', 'quiet'], 0),
      cloze('The film will ___ at six o\'clock. (begin)', 'start', ['start', 'stop', 'stay']),
      cloze('I was so ___ when I won the prize. (very happy)', 'delighted', ['delighted', 'delicate', 'delayed']),
      dictation('The test was hard, but the questions were fair.'),
      say('My sister is clever, and she finishes her work quickly.'),
    ]),
    lesson({ title: 'Antonyms: opposites', objectives: ['Match common opposites', 'Use antonyms in sentences'], skill: 'vocabulary', words: ['ancient', 'increase', 'dangerous', 'expensive', 'messy'] }, [
      ant([['early', 'late'], ['empty', 'full'], ['strong', 'weak'], ['rich', 'poor']]),
      ant([['clean', 'dirty'], ['heavy', 'light'], ['open', 'closed'], ['safe', 'dangerous'], ['cheap', 'expensive']]),
      ant([['hot', 'cold'], ['wet', 'dry'], ['inside', 'outside'], ['push', 'pull']], ['warm']),
      mc('What is the opposite of "ancient"?', ['modern', 'old', 'broken', 'famous'], 0),
      mc('What is the opposite of "increase"?', ['decrease', 'improve', 'repeat', 'continue'], 0),
      mc('What is the opposite of "arrive"?', ['depart', 'stay', 'wait', 'return'], 0),
      cloze('The bag is so ___ that I cannot lift it.', 'heavy', ['heavy', 'light', 'empty']),
      cloze('My room is tidy, but my brother\'s room is ___.', 'messy', ['messy', 'clean', 'quiet']),
      cloze('Yesterday was warm, but today it is ___.', 'cold', ['cold', 'hot', 'wet']),
      es('The shoes were cheap, so I could not afford them.', 3, 'expensive,', 'If you cannot afford something, it is expensive, not cheap.'),
      so(['Please', 'keep', 'the', 'door', 'open']),
    ]),
    lesson({ title: 'Opposites with un- and dis-', objectives: ['Add un- or dis- to make an antonym', 'Choose the right prefix'], skill: 'listening', words: ['unhappy', 'unfair', 'dislike', 'disagree', 'disappear', 'dishonest'] }, [
      note(
        'The prefixes un- and dis-',
        `A **prefix** goes at the start of a word and changes its meaning. **un-** and **dis-** both mean "not" or "the opposite".\n\n| un- | dis- |\n|---|---|\n| happy → **un**happy | like → **dis**like |\n| kind → **un**kind | agree → **dis**agree |\n| fair → **un**fair | appear → **dis**appear |\n| tidy → **un**tidy | honest → **dis**honest |\n| lock → **un**lock | connect → **dis**connect |\n\nThe spelling of the base word does not change: *un + usual = unusual*, *dis + satisfied = dissatisfied*. There is no easy rule, so learn them in pairs.`,
      ),
      ant([['kind', 'unkind'], ['fair', 'unfair'], ['agree', 'disagree'], ['like', 'dislike'], ['appear', 'disappear']]),
      ant([['tidy', 'untidy'], ['honest', 'dishonest'], ['lock', 'unlock'], ['connect', 'disconnect'], ['obey', 'disobey']]),
      cloze('I strongly ___ with you. I think the film was great.', 'disagree', ['agree', 'disagree', 'unagree']),
      cloze('My room is very ___ today. I must clean it.', 'untidy', ['untidy', 'distidy', 'tidy']),
      cloze('Please ___ the door so we can go in.', 'unlock', ['lock', 'unlock', 'dislock']),
      cloze('The magician made the coin ___.', 'disappear', ['appear', 'disappear', 'unappear']),
      mc('Which word is spelled correctly?', ['unhonest', 'dishonest', 'inhonest'], 1),
      es('I unlike broccoli, but I love carrots.', 1, 'dislike', 'The opposite of "like" is "dislike".'),
      listening(
        [
          { speaker: 'Maya', text: 'Did you like the film?' },
          { speaker: 'Ben', text: 'I disliked the ending. It was so unusual that I did not understand it.' },
          { speaker: 'Maya', text: 'I disagree. I thought it was clever. The hero disappeared, and then he came back!' },
          { speaker: 'Ben', text: 'Maybe. But I was unhappy that the villain was never caught.' },
        ],
        [
          q('What did Ben dislike about the film?', 'The ending', ['The music', 'The hero', 'The title'], 0),
          q('How does Maya feel about the film?', 'She thinks it was clever', ['She thinks it was boring', 'She did not see it', 'She agrees with Ben'], 0),
          q('Why was Ben unhappy?', 'The villain was never caught', ['The hero disappeared forever', 'The cinema was closed', 'He lost his ticket'], 0),
        ],
      ),
      dictation('It was an unusual day, and I disliked the weather.'),
      say('I disagree, but I think your idea is interesting.'),
    ]),
  ],
);

// ---------------------------------------------------------------- U8 Sentence types & punctuation
const u8 = unit(
  {
    title: 'Sentences, capitals and end punctuation',
    description: 'Write clear sentences: statements, questions, commands and exclamations, with the right capital letters and end marks.',
    objectives: ['Name the four sentence types', 'Use full stops, question marks and exclamation marks', 'Use capital letters for names, places, days and months'],
    imageId: 'book',
  },
  [
    lesson({ title: 'Four types of sentence', objectives: ['Recognise statements, questions, commands and exclamations'], skill: 'grammar', words: ['statement', 'question', 'command', 'exclamation'] }, [
      note(
        'Sentence types',
        `Every sentence starts with a **capital letter** and ends with a **full stop, question mark or exclamation mark**.\n\n| Type | Job | Ends with | Example |\n|---|---|---|---|\n| Statement | gives information | **.** | The match starts at four. |\n| Question | asks something | **?** | What time does the match start? |\n| Command | tells someone to do something | **.** or **!** | Please hand in your homework. |\n| Exclamation | shows strong feeling | **!** | What a brilliant goal! |\n\n**Common mistake:** a question that ends with a full stop. *Do you like pizza.* should be *Do you like pizza?*`,
      ),
      mc('What type of sentence is "Close the window, please."?', ['statement', 'question', 'command', 'exclamation'], 2),
      mc('Which sentence is a question?', ['Where do you live', 'I live near the park', 'Please sit down', 'What a view'], 0, 'It asks for information, so it needs a question mark: "Where do you live?"'),
      mc('Which mark ends the sentence? "What time does the film start__"', ['?', '.', '!'], 0),
      es('we are going to the beach on saturday.', 0, 'We', 'A sentence starts with a capital letter.'),
      es('Do you like pizza.', 3, 'pizza?', 'A question ends with a question mark.'),
      es('My friend lives in delhi.', 4, 'Delhi.', 'The name of a city needs a capital letter.'),
      so(['What', 'time', 'does', 'the', 'match', 'start?']),
      so(['Please', 'hand', 'in', 'your', 'homework', 'tomorrow.']),
      dictation('What a brilliant goal that was!'),
    ]),
    lesson({ title: 'Capital letters', objectives: ['Use capitals for I, names, places, days, months and languages'], skill: 'grammar', words: ['capital letter', 'proper noun'] }, [
      note(
        'When to use capital letters',
        `Use a capital letter for:\n\n- the **first word** of a sentence\n- the word **I**\n- **names** of people and pets: *Priya, Rex*\n- **places**: *Chennai, India, the Pacific Ocean*\n- **days and months**: *Monday, March* (but not seasons: *summer*)\n- **languages and nationalities**: *French, Japanese*\n- **titles**: *Mrs Rao, Dr Khan*`,
      ),
      es('My birthday is in march.', 4, 'March.', 'Months start with a capital letter.'),
      es('Yesterday i played chess with my cousin.', 1, 'I', 'The word "I" is always a capital letter.'),
      es('We study french on Tuesdays.', 2, 'French', 'Languages start with a capital letter.'),
      es('The river ganga is very long.', 1, 'River', 'In a name, the word River is also capitalised.'),
      mc('Which sentence uses capital letters correctly?', ['on monday, I met priya in london.', 'On Monday, I met Priya in London.', 'On Monday, i met priya in London.'], 1),
      mc('Which word needs a capital letter? "my friend sara lives near the park."', ['sara', 'friend', 'park', 'near'], 0, 'Sara is a name. The first word, "my", also needs a capital.'),
      mc('Which is correct?', ['We love summer in august.', 'We love Summer in August.', 'We love summer in August.'], 2, 'Months have capitals, seasons do not.'),
      so(['On', 'Friday', 'we', 'are', 'visiting', 'Chennai']),
      dictation('My cousin Meera starts school again in June.'),
      say('We have football practice on Wednesday and Friday.'),
    ]),
    lesson({ title: 'Question marks and exclamation marks', objectives: ['Choose the correct end mark'], skill: 'reading', words: ['notice', 'trip'] }, [
      mc('Which sentence is punctuated correctly?', ['Can we go now?', 'Can we go now.', 'can we go now?'], 0),
      mc('Which sentence is a command?', ['Turn off your phones.', 'Did you turn off your phone?', 'My phone is off.'], 0),
      mc('Which sentence should end with an exclamation mark?', ['Wow, that was amazing', 'I am at home', 'Where is my bag', 'She likes tea'], 0),
      es('Where are you going.', 3, 'going?', 'A question ends with a question mark.'),
      es('Is this your bag.', 3, 'bag?', 'A question ends with a question mark.'),
      so(['Is', 'this', 'your', 'pencil', 'case?']),
      so(['Stop', 'talking', 'and', 'listen', 'carefully.']),
      reading('Notice: School Trip', 'Year 7 is going to the science museum on Friday 14 March! Please arrive at school by eight o\'clock. Wear your uniform and bring a packed lunch. Do you have a permission form? Hand it in to Mrs Iyer by Wednesday. Remember to wear comfortable shoes, because we will walk a lot. We cannot wait to see you there!', [
        q('When is the trip?', 'On Friday 14 March', ['On Wednesday', 'On 14 April', 'On Monday'], 0),
        q('What should students hand in to Mrs Iyer?', 'A permission form', ['A packed lunch', 'A uniform', 'A museum ticket'], 1),
        q('Which sentence in the notice is a question?', 'Do you have a permission form?', ['Please arrive at school by eight o\'clock.', 'Wear your uniform.', 'We cannot wait to see you there!'], 2),
      ]),
      dictation('Wow, what a fantastic view!'),
      say('Where is the nearest bus stop?'),
    ]),
  ],
);

// ---------------------------------------------------------------- U9 Writing: the paragraph
const u9 = unit(
  {
    title: 'Writing a paragraph',
    description: 'Plan and write a short paragraph with a topic sentence, supporting details and a closing sentence.',
    objectives: ['Write a clear topic sentence', 'Add supporting sentences with reasons and examples', 'Finish with a closing sentence'],
    kind: 'writing',
    imageId: 'book',
  },
  [
    lesson({ title: 'Parts of a paragraph', objectives: ['Identify the topic sentence, supporting sentences and closing sentence'], skill: 'writing', kind: 'learn', words: ['topic sentence', 'supporting sentence', 'closing sentence'] }, [
      note(
        'The paragraph',
        `A good **paragraph** is about **one idea**. It has three parts:\n\n1. **Topic sentence**: says the main idea. *My favourite season is summer.*\n2. **Supporting sentences** (2 to 4): give reasons, examples or details. *The days are long, so I can play outside after school.*\n3. **Closing sentence**: finishes the idea. *That is why summer is the best time of the year.*\n\nUseful linking words: *first, also, for example, because, finally*.\n\nBegin the first line a little to the right (or leave a blank line between paragraphs), and check your capital letters and full stops at the end.`,
      ),
      mc('Which is the best topic sentence for a paragraph about school lunch?', ['Lunch is an important part of my school day.', 'I ate rice.', 'The canteen has tables.', 'Lunch is at one o\'clock and I sat down.'], 0),
      mc('Which sentence is a supporting sentence for the topic "Swimming is good for your health"?', ['It exercises almost every muscle in your body.', 'I went to the pool on Saturday.', 'Swimming is good for your health.', 'That is why everyone should swim.'], 0),
      mc('Which is the best closing sentence for a paragraph about my pet dog?', ['That is why Bruno is my best friend.', 'Bruno eats at six.', 'I have a dog.', 'Dogs have four legs.'], 0),
      mc('Which sentence does NOT belong in a paragraph about my pet dog?', ['Bruno loves to chase a ball.', 'Bruno sleeps on my bed.', 'My cousin plays the violin.', 'Bruno is very friendly.'], 2),
      so(['My', 'favourite', 'season', 'is', 'summer']),
      es('my favourite sport is basketball.', 0, 'My', 'Start every sentence with a capital letter.'),
      cloze('___, I wake up at six. Then I have breakfast.', 'First', ['First', 'However', 'Because']),
      cloze('I like swimming ___ it keeps me healthy.', 'because', ['because', 'but', 'or']),
      reading('A Model Paragraph', 'My favourite day of the week is Saturday. First, I can sleep late, so I feel full of energy. Also, I play football with my friends in the morning. In the afternoon, I often visit my grandparents, and we have tea together. That is why Saturday is the best day of the week.', [
        q('Which sentence is the topic sentence?', 'My favourite day of the week is Saturday.', ['First, I can sleep late, so I feel full of energy.', 'Also, I play football with my friends in the morning.', 'That is why Saturday is the best day of the week.'], 0),
        q('Which word introduces a second reason?', 'Also', ['First', 'Because', 'That'], 1),
        q('What does the writer do in the afternoon?', 'Visits grandparents', ['Plays football', 'Sleeps late', 'Does homework'], 0),
      ]),
    ]),
    lesson({ title: 'Write a paragraph with help', objectives: ['Write a short paragraph from a prompt', 'Use linking words and a closing sentence'], skill: 'writing', words: ['favourite', 'because', 'hobby'] }, [
      mc('Choose the linking word: "I love music. ___, I play the guitar every day."', ['Also', 'Because', 'However', 'Or'], 0),
      cloze('I like football. ___ example, I play with my team on Sundays.', 'For', ['For', 'In', 'At']),
      es('I like art becuase it is relaxing.', 3, 'because', 'Check spelling: because.'),
      es('Our class go to the library every Friday.', 2, 'goes', '"Class" is singular here, so the verb needs -es.'),
      so(['That', 'is', 'why', 'I', 'love', 'Saturdays']),
      guidedWriting({
        prompt: 'Write a short paragraph about your favourite day of the week. Start with a topic sentence, give two reasons, and end with a closing sentence.',
        starters: ['My favourite day of the week is ...', 'I like it because ...', 'Also, ...', 'That is why ...'],
        targetWords: ['favourite', 'because'],
        minWords: 40,
        maxWords: 80,
        modelAnswer: 'My favourite day of the week is Friday. First, it is the last day of school, so everyone feels relaxed and cheerful. Also, we have art and music in the afternoon, and these are my favourite lessons. After school, I often go to the park with my friends because we have no homework. That is why Friday is the best day of the week for me.',
        checklist: ['My first sentence tells the main idea.', 'I gave at least two reasons.', 'I used linking words such as first, also and because.', 'My last sentence finishes the idea.', 'Every sentence starts with a capital letter and ends with a full stop.'],
      }),
      guidedWriting({
        prompt: 'Write a paragraph about a hobby you enjoy. Say what it is, why you like it and how often you do it.',
        starters: ['One hobby I really enjoy is ...', 'I do it ... times a week.', 'For example, ...', 'In conclusion, ...'],
        targetWords: ['enjoy', 'hobby'],
        minWords: 45,
        maxWords: 90,
        modelAnswer: 'One hobby I really enjoy is drawing. I usually draw for an hour after dinner, and I also draw at weekends. First, drawing helps me relax when I feel stressed about school. Also, it makes me more creative because I have to imagine new characters. For example, last week I invented a robot detective and drew a whole comic about him. Overall, drawing is a hobby that makes my free time exciting and calm at the same time.',
        checklist: ['I named the hobby in my first sentence.', 'I explained why I like it.', 'I said how often I do it.', 'I gave an example.', 'I finished with a closing sentence.'],
      }),
      dictation('A good paragraph is about one idea.'),
      mc('How many main ideas should one paragraph have?', ['one', 'two', 'five', 'as many as possible'], 0),
    ]),
    lesson({ title: 'Your first paragraph essay', objectives: ['Write a complete paragraph on a topic', 'Check your work with a checklist'], skill: 'writing', words: ['plan', 'draft', 'check'] }, [
      mc('What should you do first when writing?', ['Plan your ideas', 'Count your words', 'Hand it in', 'Check the spelling of every word'], 0),
      mc('What is the best way to check your writing?', ['Read it aloud slowly', 'Never read it again', 'Delete the first sentence', 'Add more adjectives'], 0),
      es('First, I wake up. then I eat breakfast.', 4, 'Then', 'A new sentence starts with a capital letter.'),
      es('We play football every day, it is fun.', 4, 'day.', 'Two complete sentences need a full stop between them (or a joining word such as because).'),
      cloze('There are two reasons. ___, it is cheap. Second, it is fun.', 'First', ['First', 'Finally', 'But']),
      cloze('In ___, a paragraph needs a topic sentence and a closing sentence.', 'conclusion', ['conclusion', 'addition', 'front']),
      essay({
        genre: 'paragraph',
        register: 'neutral',
        prompt: 'Write a paragraph about a place in your town or city that you like. Describe what it is like, what you do there and why you like it.',
        minWords: 70,
        maxWords: 130,
        paragraphs: [1, 2],
        targetVocab: ['because', 'favourite'],
        expectedTense: 'present_simple',
        planTips: ['Choose one place and write its name in your topic sentence.', 'Write down two or three things you can see or do there.', 'Think of one reason why you like it and one example.', 'Finish with a sentence that sums up your feelings.'],
        modelAnswer: 'My favourite place in my town is the public library near the beach. It is a quiet building with large windows, and from the second floor you can see the sea. First, I go there every Saturday because the shelves are full of exciting adventure books. Also, there is a friendly librarian who always recommends something new for me. For example, last month she suggested a mystery novel, and I finished it in two days. Sometimes I meet my friends there, and we study together at a long wooden table. That is why the library is the best place in my town.',
        checklist: ['I named the place in my first sentence.', 'I described what it looks like.', 'I gave at least two reasons or examples.', 'I used linking words such as first, also and for example.', 'I checked capital letters, full stops and spelling.'],
      }),
      dictation('Read your writing slowly before you hand it in.'),
      say('First, I plan my ideas. Then I write my paragraph.'),
    ]),
  ],
);

// ---------------------------------------------------------------- level
export const level: Level = buildLevel(
  'en-teen',
  {
    code: 'T1',
    cefr: 'A2',
    title: 'Foundations',
    description: 'Nouns, pronouns, present tenses, prepositions of place, adjectives and adverbs, word power, punctuation and your first paragraph.',
    canDo: [
      'I can use articles, plurals and pronouns correctly.',
      'I can describe my day with the present simple and continuous.',
      'I can say where things are with prepositions of place.',
      'I can use opposites, similar words and prefixes to build my vocabulary.',
      'I can write a short paragraph with a topic sentence and a closing sentence.',
    ],
    status: 'available',
  },
  [u1, u2, u3, u4, u5, u6, u7, u8, u9],
);

const g = (word: string, pos: GlossaryEntry['pos'], meaning: string, example: string, synonyms?: string[], antonyms?: string[]): GlossaryEntry => ({
  word,
  pos,
  meaning,
  example,
  ...(synonyms ? { synonyms } : {}),
  ...(antonyms ? { antonyms } : {}),
});

/** Glossary entries for words taught in this level. */
export const glossary: GlossaryEntry[] = [
  g('article', 'noun', 'a small word (a, an, the) that comes before a noun', 'In "the dog", the word "the" is an article.'),
  g('plural', 'noun', 'the form of a word that means more than one', 'The plural of "child" is "children".', undefined, ['singular']),
  g('pronoun', 'noun', 'a word that takes the place of a noun, like he or them', 'In "Mia is late, so call her", the word "her" is a pronoun.'),
  g('homework', 'noun', 'school work that you do at home', 'I have a lot of homework tonight.'),
  g('advice', 'noun', 'an opinion about what someone should do', 'My teacher gave me some good advice.', ['guidance']),
  g('information', 'noun', 'facts about something', 'We need information about the museum.', ['facts']),
  g('patience', 'noun', 'the ability to wait calmly', 'Learning to play the guitar takes patience.'),
  g('friendship', 'noun', 'the relationship between friends', 'Their friendship started in primary school.'),
  g('shelf', 'noun', 'a flat board on a wall for books or other things', 'The books are on the top shelf.'),
  g('between', 'preposition', 'in the space that separates two things', 'The café is between the bank and the library.'),
  g('opposite', 'preposition', 'on the other side of, facing', 'The park is opposite the school.'),
  g('behind', 'preposition', 'at the back of', 'The ball rolled behind the sofa.', undefined, ['in front of']),
  g('above', 'preposition', 'higher than', 'The clock is above the door.', ['over'], ['below']),
  g('under', 'preposition', 'lower than, covered by', 'The cat is under the chair.', ['below'], ['over']),
  g('boring', 'adjective', 'not interesting', 'The film was so boring that I fell asleep.', ['dull'], ['exciting']),
  g('tired', 'adjective', 'needing rest or sleep', 'I was tired after the long walk.', ['exhausted'], ['energetic']),
  g('quickly', 'adverb', 'at a fast speed', 'She finished her homework quickly.', ['rapidly'], ['slowly']),
  g('carefully', 'adverb', 'with attention, so that you do not make mistakes', 'He carried the glasses carefully.', undefined, ['carelessly']),
  g('patiently', 'adverb', 'in a calm way, without getting angry', 'They waited patiently for the bus.', undefined, ['impatiently']),
  g('big', 'adjective', 'large in size', 'We live in a big house.', ['large', 'huge'], ['small']),
  g('enormous', 'adjective', 'extremely big', 'An enormous dog ran across the park.', ['huge', 'giant'], ['tiny']),
  g('tiny', 'adjective', 'extremely small', 'A tiny spider sat on my hand.', ['very small'], ['enormous']),
  g('glad', 'adjective', 'happy or pleased about something', 'I am glad that you came.', ['happy', 'pleased'], ['sad']),
  g('clever', 'adjective', 'good at learning and understanding', 'My sister is very clever at maths.', ['smart', 'intelligent'], ['foolish']),
  g('noisy', 'adjective', 'making a lot of sound', 'The canteen is noisy at lunch time.', ['loud'], ['quiet']),
  g('difficult', 'adjective', 'not easy to do or understand', 'The maths test was difficult.', ['hard'], ['easy']),
  g('purchase', 'verb', 'to buy something', 'We purchased the tickets online.', ['buy']),
  g('afraid', 'adjective', 'feeling fear', 'I was afraid of the dark when I was little.', ['scared'], ['brave']),
  g('ancient', 'adjective', 'very old, from a long time ago', 'We visited an ancient temple.', ['very old'], ['modern']),
  g('increase', 'verb', 'to become bigger or to make something bigger', 'The number of students will increase next year.', ['grow'], ['decrease']),
  g('dangerous', 'adjective', 'likely to cause harm', 'It is dangerous to cross the road here.', ['risky'], ['safe']),
  g('expensive', 'adjective', 'costing a lot of money', 'These trainers are too expensive.', ['costly'], ['cheap']),
  g('messy', 'adjective', 'dirty or not tidy', 'His desk is always messy.', ['untidy'], ['tidy']),
  g('unfair', 'adjective', 'not treating people equally', 'It is unfair to give her extra time.', undefined, ['fair']),
  g('dislike', 'verb', 'to not like something', 'I dislike broccoli.', undefined, ['like']),
  g('disagree', 'verb', 'to have a different opinion', 'I disagree with you about the film.', undefined, ['agree']),
  g('disappear', 'verb', 'to go out of sight', 'The magician made the coin disappear.', ['vanish'], ['appear']),
  g('dishonest', 'adjective', 'not telling the truth', 'It was dishonest to copy my answers.', ['untruthful'], ['honest']),
  g('unusual', 'adjective', 'different from what is normal', 'It was an unusual day for April.', ['strange'], ['usual']),
  g('statement', 'noun', 'a sentence that gives information', '"The match starts at four." is a statement.'),
  g('exclamation', 'noun', 'a sentence that shows strong feeling', '"What a goal!" is an exclamation.'),
  g('topic sentence', 'phrase', 'the sentence that tells the main idea of a paragraph', 'Your topic sentence should come first.'),
  g('closing sentence', 'phrase', 'the last sentence of a paragraph, which finishes the idea', 'A closing sentence often starts with "That is why".'),
  g('favourite', 'adjective', 'liked more than all others', 'My favourite subject is science.'),
  g('hobby', 'noun', 'an activity you enjoy doing in your free time', 'Drawing is her favourite hobby.', ['pastime']),
  g('relax', 'verb', 'to rest and feel calm', 'I relax by listening to music.', ['unwind'], ['worry']),
];
