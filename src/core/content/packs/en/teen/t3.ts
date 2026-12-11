import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, comingSoonUnit, ex, lesson, question, turn, unit } from '../builders';

/**
 * T3 Confident (B1+). Perfect tenses, modals, the passive, conditionals and the essay.
 * Complete units: U1 present perfect, U2 past perfect, U3 modals, U4 passive, U5 conditionals,
 * U9 essay structure, U10 persuasive essay, U11 narrative essay. U6-U8 are announced (coming soon).
 */

/** Multiple choice with the right answer at position `pos` among the distractors. */
const mc = ex.mcAnswer;
const cloze = ex.cloze;

// ---------------------------------------------------------------- U1 Present perfect
const u1 = unit(
  {
    title: 'Present perfect',
    description: 'Talk about experiences, news and things that started in the past and still matter now.',
    objectives: ['Form the present perfect with have/has and a past participle.', 'Use for, since, just, already, yet and ever correctly.', 'Choose between the present perfect and the past simple.'],
    skills: ['grammar', 'reading', 'listening', 'speaking'],
  },
  [
    lesson(
      { title: 'Have you ever...?', objectives: ['Build present perfect sentences, questions and negatives.', 'Use common irregular past participles.'], skill: 'grammar', words: ['experience', 'participle', 'ever', 'never'] },
      [
        ex.grammarNote(
          'Present perfect: have / has + past participle',
          `## Form

We use **have** or **has** with the past participle of the verb.

| Sentence type | Pattern | Example |
|---|---|---|
| Positive | I / you / we / they **have** + participle | We **have seen** that film. |
| Positive | he / she / it **has** + participle | She **has finished** her essay. |
| Negative | have not (haven't) / has not (hasn't) | I **haven't tried** sushi. |
| Question | Have / Has + subject + participle? | **Have** you **ever ridden** a camel? |

## When do we use it?

- For life experiences, when the exact time does not matter: *I have visited Japan.*
- For news and results that matter now: *Priya has broken her phone* (so it is broken now).
- For situations that began in the past and continue now: *We have lived here for ten years.*

\`\`\`
past ........ (time not important) ........ NOW
        I have visited Japan.
\`\`\`

## Common mistakes

- Do not use **has** with I, you, we, they: *I have finished*, not *I has finished*.
- Use the past **participle**, not the past simple: *I have gone*, not *I have went*.
- Use **ever** in questions and **never** in positive sentences: *I have never seen snow.*`
        ),
        cloze('I ___ never eaten sushi.', 'have', ['have', 'has', 'had']),
        cloze('She ___ visited Edinburgh twice.', 'has', ['have', 'has', 'is']),
        mc("What is the past participle of 'write'?", 'written', ['wrote', 'writed', 'writing'], 1, "'Write' is irregular: write, wrote, written."),
        ex.sentenceOrder(['Have', 'you', 'ever', 'ridden', 'a', 'camel?']),
        ex.errorSpotting('She have finished her homework already.', 1, 'has', "With he, she and it we use 'has'."),
        ex.errorSpotting('Have you ever went to a concert?', 3, 'been', "'Went' is the past simple. Use the participle: Have you ever been to a concert?"),
        ex.tenseTransform('I saw that film.', 'past_simple', 'present_perfect', 'Say it as an experience, without a time.', ['I have seen that film.', "I've seen that film."]),
        cloze('They have ___ all the pizza. (eat)', 'eaten'),
        mc('Which sentence is correct?', 'My brother has never played chess.', ['My brother have never played chess.', 'My brother has never play chess.', 'My brother never has played chess.'], 2),
        ex.typeAnswer('Write the question: you / ever / try / sushi', ['Have you ever tried sushi?']),
        ex.speakSentence('Have you ever been to another country?', { audioFirst: true }),
      ]
    ),
    lesson(
      { title: 'For, since, just, already, yet', objectives: ['Use for and since with periods and starting points.', 'Place just, already and yet correctly.'], skill: 'grammar', words: ['since', 'already', 'yet', 'just'] },
      [
        ex.grammarNote(
          'Time words with the present perfect',
          `## For or since?

| Word | Used with | Example |
|---|---|---|
| **for** | a length of time | I have played the guitar **for three years**. |
| **since** | a starting point | I have played the guitar **since 2022**. |

## Just, already, yet

- **just**: a moment ago. *The bus has just left.*
- **already**: sooner than expected. *I have already finished.*
- **yet**: until now, in questions and negatives, usually at the end. *Have you finished yet? I haven't finished yet.*

## Common mistakes

- Not *since three years* but **for three years**.
- Not *for Monday* but **since Monday**.`
        ),
        cloze('I have lived here ___ 2019.', 'since', ['for', 'since']),
        cloze('She has played the violin ___ six years.', 'for', ['for', 'since']),
        cloze('We have ___ finished our project. We handed it in five minutes ago.', 'just', ['just', 'yet', 'since']),
        cloze('Have you done your homework ___?', 'yet', ['yet', 'already', 'just']),
        mc("I haven't seen that film ___.", 'yet', ['already', 'just', 'since'], 2),
        ex.sentenceOrder(['He', 'has', 'already', 'eaten', 'lunch.']),
        ex.errorSpotting('I have known her since five years.', 4, 'for', "'Five years' is a length of time, so use 'for'."),
        ex.errorSpotting('They have lived in Chennai for 2018.', 5, 'since', "'2018' is a starting point, so use 'since'."),
        ex.tenseTransform('Lena has arrived.', 'present_perfect', 'present_perfect', "Add 'just' to show it happened a moment ago.", ['Lena has just arrived.']),
        mc('Which sentence is correct?', "I've been in London since Tuesday.", ["I've been in London for Tuesday.", "I've been in London since three days.", "I've been in London since a week."], 0),
        ex.dictation('She has lived in this town since she was five.'),
      ]
    ),
    lesson(
      { title: 'Present perfect or past simple?', objectives: ['Decide between the two tenses using time clues.', 'Read a short text and find present perfect meanings.'], skill: 'reading', words: ['gap year', 'volunteer', 'recently'] },
      [
        ex.grammarNote(
          'Present perfect or past simple?',
          `## The big difference

- **Past simple**: a finished time. We say or know *when*. *I visited Paris last summer.*
- **Present perfect**: no finished time, or a time that is not finished yet. *I have visited Paris three times.*

| Past simple clues | Present perfect clues |
|---|---|
| yesterday, last week, in 2021, two days ago, when I was ten | ever, never, already, yet, just, so far, recently, this week, for, since |

## Common mistake

Never use a finished time with the present perfect: *I have seen him yesterday* is wrong. Say **I saw him yesterday**.`
        ),
        cloze('I ___ Paris last summer.', 'visited', ['visited', 'have visited']),
        cloze('I ___ Paris three times.', 'have visited', ['visited', 'have visited']),
        mc('We ___ the match yesterday.', 'won', ['have won', 'has won', 'win'], 0),
        mc("She ___ her phone, so she can't call you.", 'has lost', ['lost', 'was losing', 'had lose'], 1),
        ex.tenseTransform('Sam has broken his arm.', 'present_perfect', 'past_simple', "Say when it happened. Use 'last week'.", ['Sam broke his arm last week.', 'Last week Sam broke his arm.']),
        ex.errorSpotting(['I', 'have visited', 'Rome', 'last', 'summer.'], 1, 'visited', "'Last summer' is a finished time, so use the past simple."),
        ex.reading(
          'A year of helping others',
          "Meera is seventeen. Last year she took a gap year before university, and she spent six months in Kerala. She worked as a volunteer at a school near the sea. In the mornings she taught English, and in the afternoons she helped to repair the playground. She has learned a lot since then. She has made friends in three countries, and she has also learned some Malayalam. She has not decided on her university course yet, but she has already applied to two colleges. Meera says the trip has changed the way she thinks about her future.",
          [
            question('Where did Meera volunteer?', 'At a school in Kerala', ['At a hospital in Chennai', 'At a beach hotel', 'At a university'], 1),
            question('Which sentence tells us about something that is not finished or decided?', "'She has not decided on her university course yet.'", ["'She worked as a volunteer.'", "'She taught English in the mornings.'", "'Last year she took a gap year.'"], 2, "'Yet' with the present perfect shows that something has not happened up to now."),
            question('What has Meera already done?', 'Applied to two colleges', ['Finished university', 'Visited three countries this week', 'Learned to repair schools'], 0),
          ]
        ),
        ex.sentenceOrder(['How', 'long', 'have', 'you', 'lived', 'here?']),
        cloze('When ___ you start learning English?', 'did', ['did', 'have', 'do']),
        mc('Which question is correct?', 'Have you ever met a famous person?', ['Did you ever have met a famous person?', 'Have you ever meet a famous person?', 'Has you ever met a famous person?'], 2),
        ex.speakSentence("I haven't finished my project yet."),
      ]
    ),
    lesson(
      { title: 'News and experiences', objectives: ['Tell people your news with the present perfect.', 'Use been and gone correctly.'], skill: 'listening', words: ['achieve', 'attempt', 'complete', 'begin'] },
      [
        ex.listening(
          [
            { speaker: 'Dev', text: "Hi Asha! I haven't seen you for ages. What have you been doing?" },
            { speaker: 'Asha', text: "I've just come back from Kochi. I've been there for a week with my cousins." },
            { speaker: 'Dev', text: 'Lucky you! Have you tried the fish curry yet?' },
            { speaker: 'Asha', text: "Yes, I've eaten it three times! And I've bought a lot of presents for everyone. Have you ever been to Kochi?" },
            { speaker: 'Dev', text: "No, never. But I've wanted to go since I was ten." },
          ],
          [
            question('Where has Asha just been?', 'Kochi', ['Chennai', 'Delhi', 'Mumbai'], 0),
            question('How long was she there?', 'A week', ['A month', 'Three days', 'Two weeks'], 1),
            question('Has Dev been to Kochi?', 'No, he has never been there.', ['Yes, many times.', 'Yes, once.', 'He is there now.'], 0),
          ]
        ),
        mc('Sara is not here. She ___ to the library. (She is there now.)', 'has gone', ['has been', 'went', 'was going'], 1, "'Has gone' means she went and has not come back."),
        mc("I ___ to the library. I'm back home now.", 'have been', ['have gone', 'am going', 'had going'], 2, "'Have been' means you went and came back."),
        ex.synonymMatch([['attempt', 'try'], ['complete', 'finish'], ['begin', 'start'], ['achieve', 'accomplish']]),
        cloze('Have you ___ your room yet? (tidy)', 'tidied'),
        ex.errorSpotting('We has just finished the quiz.', 1, 'have', "With 'we' we use 'have'."),
        ex.tenseTransform('My sister learned to swim.', 'past_simple', 'present_perfect', "Start with 'My sister has' and say it as news.", ['My sister has learned to swim.', 'My sister has learnt to swim.']),
        ex.sentenceOrder(['They', 'have', 'never', 'been', 'late', 'for', 'school.']),
        mc('Which sentence is about a life experience?', 'I have climbed a mountain.', ['I climbed a mountain in 2023.', 'I am climbing a mountain.', 'I will climb a mountain.'], 1),
        ex.dictation("I've never seen a better football match."),
        ex.speakSentence('She has just finished her homework.'),
      ]
    ),
  ]
);

// ---------------------------------------------------------------- U2 Past perfect
const u2 = unit(
  {
    title: 'Past perfect',
    description: 'Show which of two past events happened first, and tell stories in a clear order.',
    objectives: ['Form the past perfect with had and a past participle.', 'Use before, after, when, by the time and already with two past events.', 'Use the past perfect to give background in a story.'],
    skills: ['grammar', 'reading', 'listening', 'writing'],
  },
  [
    lesson(
      { title: 'Had done: the earlier past', objectives: ['Form positive, negative and question forms of the past perfect.'], skill: 'grammar', words: ['already', 'before', 'by the time'] },
      [
        ex.grammarNote(
          'Past perfect: had + past participle',
          `## Form

| Type | Pattern | Example |
|---|---|---|
| Positive | subject + **had** + participle | The film **had started** when we arrived. |
| Negative | subject + **had not** (hadn't) + participle | I **hadn't eaten**, so I was hungry. |
| Question | **Had** + subject + participle? | **Had** you **seen** it before? |

The form is the same for every subject: I had, you had, she had, they had.

## Use

We use the past perfect for the **earlier** of two past events.

\`\`\`
earlier              later               NOW
  |-- film started --|-- we arrived --|
  had started         arrived
\`\`\`

*When we arrived, the film **had started**.* (First the film started, then we arrived.)

## Common mistakes

- Not *They has finished* but **They had finished**.
- Not *He had went* but **He had gone** (use the past participle).`
        ),
        cloze('When we arrived, the film ___ already started.', 'had', ['had', 'has', 'was']),
        cloze('She ___ never seen snow before she moved to Canada.', 'had', ['had', 'has', 'did']),
        mc('By the time I got to the station, the train ___.', 'had left', ['left', 'has left', 'was leaving'], 2),
        ex.sentenceOrder(['The', 'bus', 'had', 'already', 'left', 'when', 'we', 'arrived.']),
        ex.errorSpotting('He had went home before I called.', 2, 'gone', "After 'had' we use the past participle: 'gone'."),
        ex.errorSpotting('They has finished dinner before we arrived.', 1, 'had', "The past perfect uses 'had' with every subject."),
        ex.tenseTransform('When Mia arrived, the concert started.', 'past_simple', 'past_perfect', 'The concert started first. Show this with had.', ['When Mia arrived, the concert had started.']),
        cloze('By eight o\'clock the shop ___ closed.', 'had', ['had', 'has', 'have']),
        mc('We ___ eaten, so we were very hungry.', "hadn't", ["haven't", "didn't", "weren't"], 1),
        cloze('___ you ever seen a tiger before that trip?', 'Had', ['Had', 'Have', 'Did']),
        ex.dictation('She had never flown before that day.'),
        ex.speakSentence('When I got home, everyone had gone to bed.'),
      ]
    ),
    lesson(
      { title: 'Before, after and by the time', objectives: ['Decide which event happened first.', 'Join two events with after, before and by the time.'], skill: 'grammar', words: ['sequence', 'by the time', 'until'] },
      [
        ex.grammarNote(
          'Two events in the past',
          `## Which came first?

| Sentence | First event | Second event |
|---|---|---|
| When I arrived, the match **had started**. | the match started | I arrived |
| **After** she **had finished** her work, she went out. | she finished | she went out |
| I **had** already **eaten** **before** he called. | I ate | he called |
| **By the time** we got there, it **had** closed. | it closed | we got there |

Often the past perfect is used for the first event and the past simple for the second.

With **before** and **after**, the order of the words already shows the order of events, so the past simple is also possible: *After she finished her work, she went out.* The past perfect makes the order extra clear.`
        ),
        mc('When I arrived, the match had started. What happened first?', 'The match started.', ['I arrived.', 'They happened together.', 'We do not know.'], 1),
        mc("Tara had cooked dinner before her friends came. What happened second?", 'Her friends came.', ['Tara cooked dinner.', 'Tara left.', 'Tara slept.'], 0),
        cloze('After she ___ finished her work, she went out.', 'had', ['had', 'has', 'was']),
        cloze('By the time we got to the cinema, the film ___.', 'had finished', ['finished', 'had finished', 'has finished']),
        cloze('He was tired because he ___ all night. (study)', 'had studied', ['had studied', 'has studied', 'studied']),
        ex.sentenceOrder(['I', 'had', 'already', 'left', 'before', 'the', 'rain', 'started.']),
        ex.errorSpotting('After I had eat lunch, I went for a walk.', 3, 'eaten', "The participle of 'eat' is 'eaten'."),
        ex.errorSpotting("The teacher was angry because we hadn't did our homework.", 7, 'done', "After 'hadn't' we use the past participle: 'done'."),
        ex.tenseTransform('I did my homework. Then I played football.', 'past_simple', 'past_perfect', "Join the events with 'after'. Use had.", ['After I had done my homework, I played football.']),
        mc('Which sentence means the same as "I got home. My brother had already left."?', 'My brother left before I got home.', ['My brother left after I got home.', 'My brother is still at home.', 'We left together.'], 2),
        mc("I didn't recognise Sam because he ___ his hair.", 'had cut', ['has cut', 'cuts', 'was cut'], 1),
        ex.dictation('By the time I arrived, everybody had gone home.'),
      ]
    ),
    lesson(
      { title: 'Stories with the past perfect', objectives: ['Understand a story told in two past tenses.', 'Write a short paragraph with the past perfect.'], skill: 'writing', words: ['exhausted', 'enormous', 'delighted', 'terrified'] },
      [
        ex.reading(
          'The missing medal',
          "When Karan woke up on the morning of the race, he felt terrified. He had trained for months, but he had lost his lucky medal the night before. He searched his room, but he had already looked there twice. Then his little sister, Diya, ran in. She had found the medal in the garden. It had fallen off his bag when he had come home. Karan was delighted. He hugged her, put the medal around his neck and ran to the stadium. By the time the race began, he felt calm again. He did not win, but he finished in second place and he had never been happier.",
          [
            question('Why was Karan terrified at the start?', 'He had lost his lucky medal.', ['He had missed the bus.', 'He had broken his leg.', 'He had forgotten the race.'], 1),
            question('Where had the medal been?', 'In the garden', ['In his room', 'In the stadium', 'In his sister\'s bag'], 0),
            question('What happened first?', 'The medal fell off his bag.', ['Diya ran in.', 'Karan hugged Diya.', 'The race began.'], 2, 'The medal fell before Karan woke up, so it is the earliest event.'),
          ]
        ),
        ex.listening(
          [
            { speaker: 'Rohan', text: 'You look exhausted, Meena. What happened?' },
            { speaker: 'Meena', text: "I stayed up until two. I had promised my cousin that I'd finish his poster, and I hadn't even started it." },
            { speaker: 'Rohan', text: 'Did you finish?' },
            { speaker: 'Meena', text: 'Yes, but when I looked at the clock, I realised the whole night had gone. I had never worked so hard!' },
          ],
          [
            question('Why is Meena tired?', 'She worked on a poster until late.', ['She went to a party.', 'She played a game.', 'She was ill.'], 2),
            question("What hadn't Meena done before she promised?", 'Started the poster', ['Finished her homework', 'Eaten dinner', 'Called her cousin'], 1),
          ]
        ),
        ex.synonymMatch([['exhausted', 'very tired'], ['enormous', 'huge'], ['delighted', 'very pleased'], ['terrified', 'very frightened']]),
        cloze('The wall was ___ because it was five metres high.', 'enormous', ['enormous', 'exhausted', 'delighted']),
        mc('When we got to the beach, the tide ___ in.', 'had come', ['has come', 'comes', 'is coming'], 0),
        ex.errorSpotting("I couldn't open the door because I had forgot my key.", 8, 'forgotten', "The participle of 'forget' is 'forgotten'."),
        ex.sentenceOrder(['She', 'was', 'delighted', 'because', 'she', 'had', 'won', 'the', 'prize.']),
        ex.guidedWriting({
          prompt: 'Write a short paragraph about a time when you arrived somewhere and something had already happened. Use at least two past perfect verbs.',
          starters: ['When I arrived at ..., ... had already ...', 'I felt ... because ...', 'By the time ..., I had ...'],
          targetWords: ['arrived', 'already', 'realised'],
          minWords: 40,
          maxWords: 80,
          modelAnswer:
            'Last Saturday I arrived at the school hall for my cousin\'s dance show. Unfortunately, the performance had already started, and the doors were closed. I waited outside for ten minutes. When the first dance ended, a teacher let me in quietly. I realised that my cousin had danced first, so I had missed her solo. She was kind about it, and she showed me her photographs afterwards.',
          checklist: ['I used the past perfect for the earlier event.', 'I used the past simple for the later event.', 'I wrote at least three sentences.', 'I checked my capital letters and full stops.'],
        }),
        ex.tenseTransform('We missed the bus. We left the house late.', 'past_simple', 'past_perfect', 'Say that the bus had gone before we reached the stop. Begin with: When we reached the stop,', ['When we reached the stop, the bus had gone.', 'When we reached the stop, the bus had left.']),
        ex.dictation('The film had already started when we found our seats.'),
      ]
    ),
  ]
);

// ---------------------------------------------------------------- U3 Modal verbs
const u3 = unit(
  {
    title: 'Modal verbs',
    description: 'Give advice, talk about rules, ask politely and guess what is true.',
    objectives: ['Use must, have to, should and ought to for obligation and advice.', 'Use can, could, may and might for ability, permission and possibility.', 'Use mustn\'t and don\'t have to correctly.', 'Make deductions with must be, can\'t be and might be.'],
    skills: ['grammar', 'listening', 'speaking'],
  },
  [
    lesson(
      { title: 'Rules and advice', objectives: ['Use must, have to and should for rules and advice.'], skill: 'grammar', words: ['obligation', 'advice', 'rule'] },
      [
        ex.grammarNote(
          'Must, have to, should',
          `## Modal verbs

Modal verbs (must, should, can, might...) are followed by the **base verb** with no *to* and no -s: *She **must** study*, not *She musts study* or *She must to study*.

| Meaning | Verb | Example |
|---|---|---|
| Strong rule or duty | **must**, **have to** | You **must** wear a helmet. I **have to** wake up at six. |
| Advice | **should**, **ought to** | You **should** drink more water. |
| Weak advice (a question) | **Should I...?** | **Should** I take an umbrella? |

## must or have to?

- **must**: the speaker feels it is necessary, or a written rule. *I must call my gran tonight.*
- **have to**: a rule from outside. *Students have to wear a uniform.* Past: **had to**.

## Common mistakes

- Not *She must to go* but **She must go**.
- Not *He should goes* but **He should go**.
- Not *I must went* but **I had to go** (must has no past form).`
        ),
        cloze('You ___ wear a helmet when you ride a bike.', 'must', ['must', 'musts', 'must to']),
        cloze('She ___ to get up at six every day for school.', 'has', ['has', 'must', 'should']),
        mc('You look tired. You ___ go to bed early tonight.', 'should', ['should to', 'musts', 'are should'], 1),
        mc('Which sentence is correct?', 'He should see a doctor.', ['He should sees a doctor.', 'He should to see a doctor.', 'He shoulds see a doctor.'], 0),
        ex.errorSpotting(['Students', 'must', 'to wear', 'a', 'uniform.'], 2, 'wear', "After a modal verb we use the base verb with no 'to'. Delete 'to'."),
        ex.errorSpotting('Yesterday I must finish my project.', 2, 'had to', "'Must' has no past form. Use 'had to'."),
        ex.sentenceOrder(['You', 'ought', 'to', 'drink', 'more', 'water.']),
        ex.tenseTransform('You study for the exam.', 'present_simple', 'present_simple', "Give strong advice. Use 'should'.", ['You should study for the exam.']),
        cloze('I ___ to finish my homework before dinner yesterday.', 'had', ['had', 'must', 'have']),
        ex.antonymMatch([['obligatory', 'optional'], ['compulsory', 'voluntary'], ['strict', 'relaxed']]),
        ex.speakSentence('You should drink more water and sleep early.'),
      ]
    ),
    lesson(
      { title: 'Ability, permission and possibility', objectives: ['Use can, could, may and might.', 'Ask polite questions.'], skill: 'grammar', words: ['permission', 'possibility', 'polite'] },
      [
        ex.grammarNote(
          'Can, could, may, might',
          `## What do they mean?

| Verb | Use | Example |
|---|---|---|
| **can** / **can't** | ability now, permission | I **can** swim. **Can** I borrow your pen? |
| **could** / **couldn't** | ability in the past, polite requests | I **could** read at four. **Could** you help me? |
| **be able to** | ability in any tense | She **has been able to** run since she was six. |
| **may** | formal permission, possibility | **May** I come in? It **may** rain later. |
| **might** | a weaker possibility | We **might** go to the beach tomorrow. |

## Polite requests (from casual to formal)

*Can I...?* → *Could I...?* → *May I...?*

## Common mistakes

- Not *She can to swim* but **She can swim**.
- Use **was able to** for one particular success in the past: *I was able to finish the race.*`
        ),
        cloze('___ I borrow your pen, please?', 'Could', ['Could', 'Am', 'Do']),
        cloze('We ___ go to the beach tomorrow, but we are not sure yet.', 'might', ['might', 'must', 'have to']),
        mc('When I was three, I ___ swim, but now I swim fast.', "couldn't", ["can't", "don't can", "mustn't"], 2),
        mc('Which request is the most formal?', 'May I use your phone, please?', ['Can I use your phone?', 'Give me your phone.', 'Could I use your phone?'], 0),
        ex.errorSpotting(['She', 'can', 'to swim', 'very', 'fast.'], 2, 'swim', "After 'can' we use the base verb with no 'to'."),
        ex.errorSpotting('He might comes to the party.', 2, 'come', "After a modal verb we use the base verb: 'might come'."),
        ex.sentenceOrder(['Could', 'you', 'open', 'the', 'window,', 'please?']),
        ex.tenseTransform('I swim well now.', 'present_simple', 'past_simple', "Say what you could do when you were young. Begin: 'When I was six,'", ["When I was six, I could swim well.", "When I was six I could swim well."]),
        cloze('Sorry, I ___ come to your party. I have an exam.', "can't", ["can't", 'might', 'may']),
        mc('She ___ finish the whole marathon in the end. (one success)', 'was able to', ['could', 'can', 'is able'], 1),
        ex.synonymMatch([['allowed', 'permitted'], ['possible', 'feasible'], ['ability', 'skill'], ['polite', 'courteous']]),
        ex.speakSentence('Could you tell me where the library is, please?'),
      ]
    ),
    lesson(
      { title: "Mustn't or don't have to?", objectives: ["Tell the difference between mustn't and don't have to."], skill: 'grammar', words: ['prohibited', 'necessary', 'optional'] },
      [
        ex.grammarNote(
          "Mustn't and don't have to",
          `## Two very different meanings

| Form | Meaning | Example |
|---|---|---|
| **mustn't** | it is **forbidden** | You **mustn't** use your phone in the exam. |
| **don't / doesn't have to** | it is **not necessary** (you can, if you want) | You **don't have to** wear a coat, but it is cold. |
| **needn't** | not necessary (a little formal) | You **needn't** hurry. |

## Past forms

- **didn't have to**: it was not necessary. *We didn't have to wear uniforms.*
- Questions with **have to** need do/does/did: ***Do** you have to wear a uniform?*

## Common mistake

Not *You don't must run* but **You mustn't run** (forbidden) or **You don't have to run** (not necessary).`
        ),
        cloze("You ___ talk during the exam. It is against the rules.", "mustn't", ["mustn't", "don't have to", "needn't"]),
        cloze("It's Sunday, so I ___ get up early.", "don't have to", ["don't have to", "mustn't", 'must']),
        mc('Which sentence means "It is not necessary"?', "You don't have to pay for the museum.", ["You mustn't pay for the museum.", "You can't to pay for the museum.", "You must pay for the museum."], 1),
        mc('Which sentence means "It is forbidden"?', "You mustn't park here.", ["You don't have to park here.", "You needn't park here.", "You may park here."], 2),
        ex.errorSpotting(['You', "don't must", 'touch', 'the', 'paintings.'], 1, "mustn't", "'Don't must' does not exist. For 'forbidden' we say 'mustn't'."),
        ex.errorSpotting("She doesn't has to wear a uniform.", 2, 'have', "After 'doesn't' we use the base verb: 'have to'."),
        ex.sentenceOrder(['We', "didn't", 'have', 'to', 'wear', 'uniforms', 'last', 'year.']),
        ex.tenseTransform('You must run in the corridor.', 'present_simple', 'present_simple', "Say that running is forbidden. Use 'mustn't'.", ["You mustn't run in the corridor.", 'You must not run in the corridor.']),
        cloze('___ you have to wear a uniform at your school?', 'Do', ['Do', 'Must', 'Are']),
        ex.antonymMatch([['forbidden', 'allowed'], ['necessary', 'unnecessary'], ['compulsory', 'optional']]),
        ex.dictation("You mustn't forget your passport, but you don't have to bring a map."),
      ]
    ),
    lesson(
      { title: 'It must be true', objectives: ['Make guesses with must be, can\'t be and might be.'], skill: 'listening', words: ['deduce', 'certain', 'probably'] },
      [
        ex.grammarNote(
          'Guessing: must, might, can\'t',
          `## How sure are you?

| Certainty | Verb | Example |
|---|---|---|
| About 95% sure it is true | **must be** | She has been running all day. She **must be** tired. |
| 50% sure | **might / may / could be** | He **might be** at the library. |
| 95% sure it is NOT true | **can't be** | That **can't be** Sam's bag. He has a red one. |

## Past guesses

Use **must have / might have / can't have + past participle**: *The lights are off. They **must have gone** out.*

## Common mistake

For guesses we do not use *mustn't*. Say **can't be**, not *mustn't be*.`
        ),
        ex.listening(
          [
            { speaker: 'Nila', text: 'Look, the lights are on in Mr Rao\'s room. He must be working late.' },
            { speaker: 'Jay', text: 'It can\'t be Mr Rao. He told us he was visiting his sister this week.' },
            { speaker: 'Nila', text: 'Then it might be the cleaner.' },
            { speaker: 'Jay', text: 'Possibly. Or someone may have forgotten to switch the lights off.' },
          ],
          [
            question('Who does Nila think is in the room first?', 'Mr Rao', ['The cleaner', 'Jay', 'A student'], 1),
            question('Why does Jay say it can\'t be Mr Rao?', 'Mr Rao is visiting his sister.', ['Mr Rao is ill.', 'The room is locked.', 'Mr Rao never works late.'], 2),
            question('Which guess is the weakest?', 'It might be the cleaner.', ['He must be working late.', 'It can\'t be Mr Rao.', 'Someone has definitely forgotten.'], 0),
          ]
        ),
        cloze('He has been running all day. He ___ be tired.', 'must', ['must', 'mustn\'t', 'can']),
        cloze("That ___ be Dad's car. His is blue and this one is red.", "can't", ["can't", 'must', 'might to']),
        mc('I am not sure, but Ravi ___ be at the gym.', 'might', ['must', "can't", 'has to'], 1),
        mc('The lights are off, so they ___ gone out.', 'must have', ['must', 'must be', 'have must'], 0),
        ex.errorSpotting("She mustn't be at home. The lights are on and her bike isn't there.", 1, "can't", "For a strong guess that something is NOT true we say 'can't be'."),
        ex.sentenceOrder(['It', "can't", 'be', 'Sam', 'because', 'he', 'is', 'on', 'holiday.']),
        ex.tenseTransform('Ana is probably asleep.', 'present_simple', 'present_simple', "Say you are almost certain. Use 'must'.", ['Ana must be asleep.']),
        ex.synonymMatch([['certain', 'sure'], ['probably', 'most likely'], ['deduce', 'work out'], ['guess', 'suppose']]),
        ex.dictation('He must be exhausted after the long match.'),
        ex.speakSentence('That might be the postman at the door.'),
      ]
    ),
  ]
);

// ---------------------------------------------------------------- U4 Passive voice
const u4 = unit(
  {
    title: 'Passive voice',
    description: 'Describe processes, facts and events when the action matters more than who did it.',
    objectives: ['Form the passive with be + past participle in several tenses.', 'Change active sentences into the passive and back.', 'Decide when to add by + the agent.'],
    skills: ['grammar', 'reading', 'listening', 'speaking'],
  },
  [
    lesson(
      { title: 'Is made, are grown', objectives: ['Form the present simple passive.'], skill: 'grammar', words: ['grow', 'produce', 'export', 'passive'] },
      [
        ex.grammarNote(
          'Passive voice: be + past participle',
          `## Active and passive

| Active (the doer is the subject) | Passive (the receiver is the subject) |
|---|---|
| People **speak** English in many countries. | English **is spoken** in many countries. |
| They **make** these shoes in Kanpur. | These shoes **are made** in Kanpur. |

## How to form the passive

**subject + am / is / are + past participle**

\`\`\`
Active:   Farmers   grow     tea     in Assam.
Passive:  Tea       is grown         in Assam.   (by farmers)
\`\`\`

The object of the active sentence becomes the subject of the passive sentence. The verb *be* shows the tense; the participle never changes.

## Why use the passive?

- The doer is unknown or unimportant: *My bike was stolen.*
- The action or result is more important: *The vaccine is tested carefully.*
- It sounds more formal or scientific: *The samples are heated to 80 degrees.*

Use **by + agent** only when it adds useful information: *The Mona Lisa was painted by Leonardo da Vinci.*

## Common mistakes

- Not *Cars is made here* but **Cars are made here** (the verb *be* agrees with the subject).
- Not *The room is clean every day* but **The room is cleaned every day**.`
        ),
        cloze('English ___ spoken in many countries.', 'is', ['is', 'are', 'was']),
        cloze('These cars ___ made in Chennai.', 'are', ['is', 'are', 'be']),
        mc('Which sentence is passive?', 'Rice is grown in many parts of India.', ['Farmers grow rice in many parts of India.', 'Rice grows in many parts of India.', 'Many parts of India are growing.'], 2),
        ex.tenseTransform('People speak French in Canada.', 'present_simple', 'present_simple', 'Change to the passive.', ['French is spoken in Canada.']),
        ex.tenseTransform('They make shoes here.', 'present_simple', 'present_simple', 'Change to the passive.', ['Shoes are made here.']),
        ex.sentenceOrder(['Rice', 'is', 'grown', 'in', 'many', 'parts', 'of', 'India.']),
        ex.errorSpotting('The classroom is clean every day.', 3, 'cleaned', "The passive needs the past participle: 'is cleaned'."),
        ex.errorSpotting('Cars is made in this factory.', 1, 'are', "'Cars' is plural, so use 'are'."),
        cloze('Milk ___ in cartons. (sell)', 'is sold'),
        ex.typeAnswer("Write in the passive: 'Farmers grow rice in Tamil Nadu.'", ['Rice is grown in Tamil Nadu.']),
        ex.dictation('Tea is grown in Assam and exported all over the world.'),
        ex.speakSentence('Where is this phone made?'),
      ]
    ),
    lesson(
      { title: 'Was built, were stolen', objectives: ['Form the past simple passive.', 'Ask passive questions.'], skill: 'grammar', words: ['invent', 'discover', 'construct', 'destroy'] },
      [
        ex.grammarNote(
          'Past simple passive: was / were + past participle',
          `## Form

| Active | Passive |
|---|---|
| Someone **stole** my bike. | My bike **was stolen**. |
| Workers **built** the bridge in 1932. | The bridge **was built** in 1932. |
| Thieves **took** the paintings. | The paintings **were taken**. |

Use **was** with singular subjects and **were** with plural subjects.

## Questions and negatives

- **When was** the museum **opened**? / **Where were** these photos **taken**?
- The phone **wasn't made** in Japan. The windows **weren't cleaned**.

## Common mistakes

- Not *The window was break* but **The window was broken**.
- Not *The letters was written* but **The letters were written**.`
        ),
        cloze('The Taj Mahal ___ built in the seventeenth century.', 'was', ['was', 'were', 'is']),
        cloze('These paintings ___ stolen in 2010.', 'were', ['was', 'were', 'are']),
        ex.tenseTransform('Someone stole my bike.', 'past_simple', 'past_simple', 'Change to the passive.', ['My bike was stolen.']),
        ex.tenseTransform('Alexander Graham Bell invented the telephone.', 'past_simple', 'past_simple', "Change to the passive. Keep 'by' and the name.", ['The telephone was invented by Alexander Graham Bell.']),
        ex.errorSpotting('The window was break yesterday.', 3, 'broken', 'After was/were we use the past participle: broken.'),
        ex.errorSpotting('The letters was written by hand.', 2, 'were', "'Letters' is plural, so use 'were'."),
        ex.sentenceOrder(['When', 'was', 'the', 'museum', 'opened?']),
        mc('Where ___ these photos taken?', 'were', ['was', 'did', 'are'], 0),
        ex.synonymMatch([['built', 'constructed'], ['discovered', 'found'], ['invented', 'created'], ['destroyed', 'ruined']]),
        mc('Which sentence is correct?', 'The stadium was designed by a famous architect.', ['The stadium designed by a famous architect.', 'The stadium were designed by a famous architect.', 'The stadium was design by a famous architect.'], 2),
        ex.dictation('The first modern Olympic Games were held in Athens in 1896.'),
        ex.speakSentence('This bridge was built more than a hundred years ago.'),
      ]
    ),
    lesson(
      { title: 'Has been done, will be done', objectives: ['Use the passive with the present perfect, will and modal verbs.', 'Decide when to use by + agent.'], skill: 'grammar', words: ['repair', 'announce', 'complete', 'deliver'] },
      [
        ex.grammarNote(
          'More passive forms',
          `## Other tenses

| Tense | Passive pattern | Example |
|---|---|---|
| Present perfect | has / have **been** + participle | The road **has been repaired**. |
| Future with will | will **be** + participle | The results **will be announced** on Friday. |
| Modal verbs | modal + **be** + participle | The work **must be finished** today. |
| Present continuous | am / is / are **being** + participle | The bridge **is being repaired** now. |

## By + agent

Add **by...** only if the doer is interesting or important. *The song was written by my sister.* But do not write *The window was broken by someone.*

## Common mistake

Not *The parcel will deliver tomorrow* but **The parcel will be delivered tomorrow**.`
        ),
        cloze('The road ___ been repaired, so you can drive on it again.', 'has', ['has', 'have', 'is']),
        cloze('The results will ___ announced on Friday.', 'be', ['be', 'been', 'is']),
        cloze('This work must ___ finished today. (modal passive)', 'be', ['be', 'been', 'being']),
        mc('The bridge ___ repaired at the moment.', 'is being', ['is', 'has been', 'will be'], 1),
        ex.tenseTransform('They will deliver the parcel tomorrow.', 'future_will', 'future_will', 'Change to the passive.', ['The parcel will be delivered tomorrow.']),
        ex.tenseTransform('Someone has cleaned the classroom.', 'present_perfect', 'present_perfect', 'Change to the passive.', ['The classroom has been cleaned.']),
        ex.errorSpotting('The new library will build next year.', 4, 'be built', "The passive future is 'will be built'."),
        ex.errorSpotting('Your homework must hand in by Friday.', 3, 'be handed', "Modal passive: 'must be handed in'."),
        ex.sentenceOrder(['The', 'results', 'will', 'be', 'announced', 'on', 'Friday.']),
        mc('Which sentence needs "by + agent"?', 'The song was written by my sister.', ['My bag was stolen by someone.', 'The room was cleaned by somebody.', 'The window was broken by a person.'], 0),
        ex.dictation('The new stadium has been completed and will be opened next month.'),
        ex.speakSentence('Your parcel will be delivered tomorrow morning.'),
      ]
    ),
    lesson(
      { title: 'How is it made?', objectives: ['Read a process text full of passives.', 'Listen for the order of steps.'], skill: 'reading', words: ['process', 'roast', 'grind', 'ingredient'] },
      [
        ex.reading(
          'How chocolate is made',
          'Chocolate begins life as a fruit. Cocoa beans are removed from large pods that grow on trees in warm countries such as Ghana and Ecuador. The beans are left in the sun for several days, and then they are dried and sent to factories all over the world. At the factory, the beans are cleaned and roasted. After that, they are ground into a thick, dark paste. Sugar and milk are added, and the mixture is heated and stirred for many hours until it is smooth. Finally, the chocolate is poured into moulds and cooled. It is then wrapped and delivered to shops.',
          [
            question('Where are cocoa beans taken from?', 'Large pods on trees', ['Underground roots', 'The sea', 'Factory machines'], 1),
            question('What happens straight after the beans are roasted?', 'They are ground into a paste.', ['They are wrapped.', 'They are dried in the sun.', 'They are poured into moulds.'], 2),
            question('Why is the passive used in this text?', 'The process is more important than who does it.', ['Nobody works in the factory.', 'The writer does not like chocolate.', 'It is a story about the past.'], 0),
            question('What is the final step?', 'The chocolate is wrapped and delivered.', ['The beans are roasted.', 'Milk is added.', 'The pods are opened.'], 1),
          ]
        ),
        ex.listening(
          [
            { speaker: 'Guide', text: 'Welcome to the glass factory. First, sand is mixed with other materials. The mixture is then heated to a very high temperature, and it melts.' },
            { speaker: 'Guide', text: 'Next, the hot glass is shaped by machines or by hand. Finally, the bottles are cooled slowly and checked. Only perfect bottles are sent to the shops.' },
          ],
          [
            question('What is mixed with other materials first?', 'Sand', ['Water', 'Sugar', 'Plastic'], 0),
            question('What happens last?', 'Perfect bottles are sent to shops.', ['The sand is mixed.', 'The glass is shaped.', 'The bottles are melted.'], 2),
          ]
        ),
        ex.synonymMatch([['ingredient', 'component'], ['process', 'procedure'], ['deliver', 'transport'], ['roast', 'bake']]),
        cloze('The beans are ___ into a thick paste. (grind)', 'ground'),
        ex.tenseTransform('Workers pour the chocolate into moulds.', 'present_simple', 'present_simple', 'Change to the passive.', ['The chocolate is poured into moulds by workers.', 'The chocolate is poured into moulds.']),
        ex.errorSpotting('The beans are drying in the sun for several days.', 3, 'dried', "A passive needs the past participle: 'are dried'."),
        ex.sentenceOrder(['The', 'cocoa', 'beans', 'are', 'roasted', 'and', 'then', 'ground.']),
        mc('Which verb form completes: "The bottles ___ slowly."', 'are cooled', ['cool are', 'are cooling', 'is cooled'], 1),
        ex.dictation('The mixture is heated and stirred for many hours.'),
      ]
    ),
  ]
);

// ---------------------------------------------------------------- U5 Conditionals 0, 1, 2
const u5 = unit(
  {
    title: 'Conditionals 0, 1 and 2',
    description: 'Talk about facts, real possibilities and imaginary situations with if.',
    objectives: ['Use the zero conditional for facts and rules.', 'Use the first conditional for real future possibilities.', 'Use the second conditional for imaginary or unlikely situations.', 'Choose the right conditional for a situation.'],
    skills: ['grammar', 'listening', 'speaking'],
  },
  [
    lesson(
      { title: 'Zero conditional: facts', objectives: ['Use if + present simple, present simple for facts and routines.'], skill: 'grammar', words: ['melt', 'freeze', 'boil', 'conditional'] },
      [
        ex.grammarNote(
          'Zero conditional: facts and rules',
          `## Form

**If + present simple, present simple**

| If-clause | Result clause |
|---|---|
| If you heat ice, | it melts. |
| If I miss the bus, | I walk to school. |
| If it rains, | the match is cancelled. |

## Use

We use the zero conditional for things that are **always true**: science facts, rules and habits. *If* means almost the same as *when* here: *When you heat ice, it melts.*

The two parts can change places. Use a comma when the if-clause comes first.

- If you press this button, the door opens.
- The door opens if you press this button.

## Common mistakes

- Not *If you will heat ice, it melts* but **If you heat ice, it melts**.
- Not *If water freeze, it becomes ice* but **If water freezes, it becomes ice** (don't forget the -s).`
        ),
        cloze('If you heat ice, it ___.', 'melts', ['melts', 'will melt', 'melted']),
        cloze('Water ___ if you heat it to 100 degrees.', 'boils', ['boils', 'boiled', 'will boil']),
        mc('If I miss the bus, I ___ to school.', 'walk', ['will walked', 'walking', 'am walk'], 1),
        mc('Which sentence is correct?', 'If you mix blue and yellow, you get green.', ['If you will mix blue and yellow, you get green.', 'If you mixed blue and yellow, you gets green.', 'If you mix blue and yellow, you will to get green.'], 2),
        ex.sentenceOrder(['If', 'it', 'rains,', 'the', 'match', 'is', 'cancelled.']),
        ex.errorSpotting('If water freeze, it becomes ice.', 2, 'freezes,', "With 'water' (it) the present simple verb ends in -s."),
        ex.errorSpotting(['If', 'you', 'will press', 'this', 'button,', 'the', 'door', 'opens.'], 2, 'press', 'The if-clause uses the present simple, not will.'),
        ex.tenseTransform('When you heat butter, it melts.', 'present_simple', 'present_simple', "Begin with 'If'.", ['If you heat butter, it melts.']),
        cloze('Plants die if they ___ water. (not get)', "don't get"),
        ex.synonymMatch([['melt', 'turn to liquid'], ['freeze', 'turn to ice'], ['boil', 'bubble with heat'], ['cancel', 'call off']]),
        ex.dictation('If you press this button, the door opens.'),
      ]
    ),
    lesson(
      { title: 'First conditional: real possibilities', objectives: ['Use if + present simple, will + base verb.', 'Use unless.'], skill: 'grammar', words: ['unless', 'probably', 'chance'] },
      [
        ex.grammarNote(
          'First conditional: real future possibilities',
          `## Form

**If + present simple, will + base verb**

| If-clause (present simple) | Result (will / won't) |
|---|---|
| If it rains tomorrow, | we will stay at home. |
| If you study hard, | you will pass the exam. |
| If I don't finish, | I won't go out. |

## Unless

**Unless** means *if ... not*: *Unless you hurry, you will miss the bus.* = *If you don't hurry, you will miss the bus.*

## Other result verbs

You can use **may, might, can, should** in the result clause: *If it is sunny, we might go to the beach.*

## Common mistakes

- Not *If it will rain, we will stay* but **If it rains, we will stay**. Never put *will* in the if-clause.
- Not *Unless you don't hurry* but **Unless you hurry** (unless already has a negative meaning).`
        ),
        cloze('If it rains tomorrow, we ___ stay at home.', 'will', ['will', 'would', 'are']),
        cloze('If you ___ hard, you will pass the exam.', 'study', ['study', 'will study', 'studied']),
        mc('If I finish early, I ___ you.', 'will call', ['would call', 'called', 'will to call'], 0),
        mc('Which sentence means the same as "If you don\'t hurry, you will miss the bus"?', 'Unless you hurry, you will miss the bus.', ["Unless you don't hurry, you will miss the bus.", 'Unless you hurried, you would miss the bus.', 'Unless you will hurry, you miss the bus.'], 1),
        ex.errorSpotting(['If', 'it', 'will rain,', 'we', 'will', 'stay', 'inside.'], 2, 'rains,', "Never use 'will' in the if-clause."),
        ex.errorSpotting(['Unless', 'you', "don't study,", 'you', 'will', 'fail.'], 2, 'study,', "'Unless' already means 'if not', so do not add 'don't'."),
        ex.sentenceOrder(['If', 'you', 'work', 'hard,', 'you', 'will', 'succeed.']),
        ex.tenseTransform("If you don't run, you will miss the train.", 'present_simple', 'present_simple', "Rewrite with 'unless'.", ['Unless you run, you will miss the train.']),
        cloze("If I don't finish my project, I ___ go to the party. (not)", "won't", ["won't", "wouldn't", "don't"]),
        ex.antonymMatch([['succeed', 'fail'], ['certain', 'doubtful'], ['early', 'late']]),
        ex.speakSentence('If the weather is good, we will have a picnic.'),
      ]
    ),
    lesson(
      { title: 'Second conditional: imagine if...', objectives: ['Use if + past simple, would + base verb.', 'Use were for all subjects in the if-clause.'], skill: 'grammar', words: ['imagine', 'unlikely', 'wish'] },
      [
        ex.grammarNote(
          'Second conditional: unreal or unlikely situations',
          `## Form

**If + past simple, would + base verb**

| If-clause (past simple) | Result (would / wouldn't) |
|---|---|
| If I won the lottery, | I would buy a house for my family. |
| If she had more time, | she would learn the piano. |
| If I were you, | I would apologise. |

The past simple here does **not** mean past time. It shows the situation is imaginary or unlikely *now*.

## Use

- Imaginary present or future situations: *If I had a dog, I would walk it every day.*
- Advice: *If I were you, I would talk to your teacher.*

## Were

In formal English we use **were** for every subject in the if-clause: *If I were taller, I would play basketball.* (*Was* is common in speech.)

## Common mistakes

- Not *If I would have a car, I would drive* but **If I had a car, I would drive**.
- Not *If I was you, I will go* but **If I were you, I would go**.`
        ),
        cloze('If I won the lottery, I ___ buy a house.', 'would', ['would', 'will', 'am going to']),
        cloze('If she ___ more time, she would learn the piano.', 'had', ['had', 'has', 'would have']),
        cloze('If I ___ you, I would talk to the teacher.', 'were', ['were', 'am', 'would be']),
        mc('If I had a dog, I ___ it every day.', 'would walk', ['will walk', 'would walked', 'walk'], 1),
        mc("Which sentence is about something imaginary?", 'If I lived on the moon, I would float.', ['If I live on the moon, I will float.', 'If I lived in Madurai, I walk to school.', 'If it snows, we will make a snowman.'], 0),
        ex.errorSpotting(['If', 'I', 'would have', 'a', 'car,', 'I', 'would', 'drive', 'to', 'school.'], 2, 'had', "Do not use 'would' in the if-clause. Use the past simple: 'had'."),
        ex.errorSpotting('If he studied harder, he will pass the test.', 5, 'would', 'The second conditional uses would in the result.'),
        ex.sentenceOrder(['If', 'I', 'were', 'taller,', 'I', 'would', 'play', 'basketball.']),
        ex.tenseTransform("I don't have a car, so I don't drive to school.", 'present_simple', 'past_simple', "Imagine it is different. Begin: 'If I had a car,'", ['If I had a car, I would drive to school.']),
        cloze("If I ___ more money, I would travel the world. (have)", 'had'),
        ex.synonymMatch([['imagine', 'picture in your mind'], ['unlikely', 'improbable'], ['apologise', 'say sorry'], ['realistic', 'practical']]),
        ex.speakSentence('If I were you, I would talk to my teacher.'),
      ]
    ),
    lesson(
      { title: 'Zero, first or second?', objectives: ['Choose the right conditional for facts, plans and daydreams.'], skill: 'listening', words: ['realistic', 'possibility', 'daydream'] },
      [
        ex.listening(
          [
            { speaker: 'Isha', text: "If I pass this exam, I'll celebrate with a big pizza." },
            { speaker: 'Kabir', text: "If I passed the exam without studying, I'd be amazed. But if you study tonight, you'll definitely pass." },
            { speaker: 'Isha', text: 'You are right. If I had more time, I would study all night. But I have football practice.' },
            { speaker: 'Kabir', text: 'If you miss practice, the coach gets angry. He always does.' },
          ],
          [
            question('What will Isha do if she passes?', 'Eat a big pizza', ['Play football', 'Study all night', 'Call the coach'], 2),
            question("Why can't Isha study all night?", 'She has football practice.', ['She is ill.', 'She has no books.', 'She has already passed.'], 0),
            question('Which sentence is a general fact?', 'If you miss practice, the coach gets angry.', ["If you study tonight, you'll pass.", "If I had more time, I would study.", "If I pass, I'll celebrate."], 1),
          ]
        ),
        mc('If you ___ the ice, it melts.', 'heat', ['heated', 'will heat', 'would heat'], 0),
        mc('If it ___ tomorrow, we will cancel the trip.', 'rains', ['rained', 'would rain', 'rain'], 1),
        mc('If I ___ a superpower, I would fly.', 'had', ['have', 'will have', 'would have'], 2),
        ex.errorSpotting(['If', 'I', 'will see', 'Meena,', 'I', 'will', 'tell', 'her.'], 2, 'see', "Use the present simple in the if-clause: 'If I see Meena'."),
        ex.errorSpotting('If I were a bird, I will fly to Goa.', 6, 'would', "An imaginary situation needs 'would' in the result."),
        ex.sentenceOrder(['What', 'would', 'you', 'do', 'if', 'you', 'were', 'invisible?']),
        ex.tenseTransform('If I have time, I will help you.', 'present_simple', 'past_simple', 'Make it unlikely or imaginary.', ['If I had time, I would help you.']),
        cloze('If I ___ rich, I would buy an island. (be)', 'were', ['were', 'am', 'will be']),
        ex.dictation('If you were in my place, what would you do?'),
        ex.speakSentence('What would you do if you won a million rupees?'),
      ]
    ),
  ]
);

// ---------------------------------------------------------------- U9 Essay structure
const u9 = unit(
  {
    title: 'Essay structure',
    description: 'Plan and build an essay with an introduction, body paragraphs, a conclusion and a clear thesis.',
    objectives: ['Name the parts of an essay and what each one does.', 'Write a clear thesis statement.', 'Build a body paragraph with a topic sentence, evidence and explanation.', 'Write an expository essay of four or five paragraphs.'],
    skills: ['writing', 'reading', 'vocabulary'],
    kind: 'writing',
  },
  [
    lesson(
      { title: 'The shape of an essay', objectives: ['Name the parts of an essay.', 'Write an introduction with a hook.'], skill: 'writing', words: ['introduction', 'conclusion', 'hook', 'thesis'] },
      [
        ex.grammarNote(
          'The shape of an essay',
          `## Three parts

| Part | Job | Length |
|---|---|---|
| **Introduction** | Catch the reader's interest, give background, state your main idea (the **thesis**) | 3 to 4 sentences |
| **Body paragraphs** | One main point each, with evidence and explanation | 4 to 6 sentences each |
| **Conclusion** | Remind the reader of your main idea and finish strongly | 2 to 3 sentences |

## Inside the introduction

1. **Hook**: a question, a surprising fact or a short picture. *Imagine waking at six every morning.*
2. **Background**: a sentence or two about the topic.
3. **Thesis**: your main idea, usually the last sentence.

## Good habits

- New idea, new paragraph.
- Do not bring in new arguments in the conclusion.
- Use linking words (*first, moreover, however, in conclusion*) so the essay flows.`
        ),
        mc('What is the main job of a conclusion?', 'To remind the reader of your main idea', ['To add three new arguments', 'To ask the teacher a question', 'To repeat the first paragraph word for word'], 0),
        mc('Where does the thesis usually go?', 'At the end of the introduction', ['In the middle of the conclusion', 'In the title only', 'At the start of every paragraph'], 2),
        ex.sentenceOrder(['Introduction', 'Body paragraph one', 'Body paragraph two', 'Conclusion']),
        mc('Which sentence is a good hook?', 'Have you ever wondered why you feel so tired on Monday mornings?', ['This essay is about sleep.', 'Sleep is sleep.', 'I will now write about sleep and tiredness.'], 1),
        cloze('The ___ is the sentence that states the main idea of an essay.', 'thesis', ['thesis', 'hook', 'title']),
        cloze('Each body paragraph should have only one main ___.', 'point', ['point', 'title', 'hook']),
        ex.synonymMatch([['argue', 'claim'], ['evidence', 'proof'], ['conclude', 'finish'], ['support', 'back up']]),
        ex.reading(
          'A short introduction',
          'Imagine a school day without homework. Many students dream about it, yet teachers say that homework builds good study habits. Homework has been part of school life for over a century, and the debate about its value continues today. In my view, homework should be limited because too much of it harms sleep, family time and interest in learning.',
          [
            question('Which sentence is the hook?', 'Imagine a school day without homework.', ['Homework has been part of school life for over a century.', 'In my view, homework should be limited.', 'Teachers say it builds study habits.'], 1),
            question('Which sentence is the thesis?', 'In my view, homework should be limited because too much of it harms sleep, family time and interest in learning.', ['Many students dream about it.', 'The debate continues today.', 'Homework has been part of school life.'], 0, 'The thesis states the writer\'s opinion and gives three reasons.'),
            question('What does the sentence about a century give the reader?', 'Background', ['A thesis', 'A conclusion', 'A rebuttal'], 2),
          ]
        ),
        mc('Which sentence does NOT belong in a conclusion?', 'Another reason is that homework costs families money.', ['To sum up, homework should be limited.', 'For these reasons, I believe schools must act.', 'Therefore, every school should review its homework rules.'], 0, 'A conclusion sums up your ideas. It does not start a new argument.'),
        ex.guidedWriting({
          prompt: 'Write an introduction (three or four sentences) for an essay called "Why every teenager should learn to cook". Start with a hook and end with your thesis.',
          starters: ['Have you ever ...?', 'Cooking is ... because ...', 'In this essay, I will explain ...'],
          targetWords: ['hook', 'healthy', 'independent'],
          minWords: 40,
          maxWords: 90,
          modelAnswer:
            'Have you ever eaten the same takeaway meal three nights in a row? Many teenagers rely on their parents or on fast food because they have never learned to cook. However, preparing a simple meal is a skill that stays useful for life. I believe that every teenager should learn to cook, because it makes us healthy, independent and confident.',
          checklist: ['My first sentence is a hook.', 'I gave a little background.', 'My last sentence is my thesis.', 'I wrote three or four sentences.'],
        }),
        ex.dictation('An essay needs an introduction, body paragraphs and a conclusion.'),
      ]
    ),
    lesson(
      { title: 'Thesis statements', objectives: ['Tell a strong thesis from a weak one.', 'Write your own thesis statement.'], skill: 'writing', words: ['thesis', 'arguable', 'specific', 'preview'] },
      [
        ex.grammarNote(
          'What makes a strong thesis?',
          `## A thesis answers the question

A strong thesis is:

- **Clear**: one main idea.
- **Specific**: it names your reasons, not only your topic.
- **Arguable**: someone could disagree with it.
- **A preview**: it hints at the order of your paragraphs.

| Weak | Strong |
|---|---|
| This essay is about school uniforms. | School uniforms should stay because they reduce pressure, save time and build community. |
| Pollution is bad. | Cities must reduce traffic pollution by improving buses, building cycle lanes and charging drivers for the most polluting cars. |
| I like sport. | Regular sport improves teenagers' health, concentration and friendships. |

## Useful frames

- *In my opinion, ... because ... , ... and ...*
- *Although some people believe ..., I think ...*
- *There are three main reasons why ...: ...*`
        ),
        mc('Which thesis is the strongest?', 'Teenagers should have a later school start because it improves concentration, health and safety.', ['School starts early.', 'This essay is about school start times.', 'Some people like sleeping.'], 2),
        mc('Which sentence is only a topic announcement, not a thesis?', 'This essay is about online safety.', ['Strong passwords protect teenagers from most online dangers.', 'Schools should teach online safety from the age of ten.', 'Online safety classes are more useful than maths classes.'], 0),
        cloze('A strong thesis is ___, so someone could disagree with it.', 'arguable', ['arguable', 'obvious', 'unclear']),
        cloze('A thesis should give your reasons, not only your ___.', 'topic', ['topic', 'title', 'hook']),
        ex.sentenceOrder(['In', 'my', 'opinion,', 'zoos', 'should', 'close', 'because', 'animals', 'need', 'freedom.']),
        ex.errorSpotting('Pollution is bad and everyone knows it.', 2, 'harmful', "'Bad' is a weak word and the idea is not arguable. Strong theses are specific."),
        ex.synonymMatch([['specific', 'precise'], ['preview', 'sneak peek'], ['arguable', 'open to debate'], ['clear', 'easy to understand']]),
        cloze('Plastic bags should be banned ___ they pollute the oceans and harm animals.', 'because', ['because', 'although', 'unless']),
        ex.guidedWriting({
          prompt: 'Write a thesis statement and two supporting ideas for the question: "Should students have to learn a second language?"',
          starters: ['In my opinion, all students should ... because ...', 'First, ... . Second, ...'],
          targetWords: ['language', 'opportunities', 'communicate'],
          minWords: 35,
          maxWords: 80,
          modelAnswer:
            'In my opinion, all students should learn a second language because it opens doors to new opportunities and improves the brain. First, people who speak two languages can communicate with more people and work in more countries. Second, learning a language trains memory and concentration, so it also helps with other subjects.',
          checklist: ['My thesis gives an opinion.', 'It includes at least two reasons.', 'I used a linking word such as first or second.', 'It is clear and specific.'],
        }),
        ex.dictation('A strong thesis is clear, specific and arguable.'),
      ]
    ),
    lesson(
      { title: 'Body paragraphs that work', objectives: ['Use the PEEL structure.', 'Join ideas with linking words.'], skill: 'writing', words: ['evidence', 'explain', 'topic sentence', 'link'] },
      [
        ex.grammarNote(
          'PEEL: a recipe for a body paragraph',
          `## P - E - E - L

| Letter | Meaning | Example |
|---|---|---|
| **P**oint | A topic sentence that states the main idea | Teenagers need more sleep than adults. |
| **E**vidence | A fact, example or statistic | Doctors recommend eight to ten hours every night. |
| **E**xplain | Say why the evidence proves your point | This is because the brain is still developing. |
| **L**ink | Connect back to the thesis or on to the next paragraph | Therefore, a later school start would help students. |

## Linking words

| Job | Words |
|---|---|
| Order | first, second, finally |
| Add | moreover, in addition, furthermore |
| Contrast | however, on the other hand, although |
| Result | therefore, as a result, consequently |
| Example | for example, for instance |`
        ),
        ex.sentenceOrder(['Point', 'Evidence', 'Explanation', 'Link']),
        mc('Which sentence is the best topic sentence for a paragraph about exercise?', 'Regular exercise improves both physical and mental health.', ['Exercise.', 'I went swimming last Sunday.', 'Many people have bicycles.'], 0),
        mc('Which sentence gives evidence?', 'According to doctors, teenagers should be active for sixty minutes a day.', ['Exercise is great.', 'I think so.', 'Everybody agrees with me.'], 1),
        cloze('Plastic harms animals. ___, we should use fewer plastic bags.', 'Therefore', ['Therefore', 'However', 'Although']),
        cloze('Cycling is cheap. ___, it keeps you fit.', 'Moreover', ['Moreover', 'Unless', 'Despite']),
        cloze('Cars are fast. ___, they pollute the air.', 'However', ['However', 'Therefore', 'Moreover']),
        ex.synonymMatch([['moreover', 'in addition'], ['therefore', 'as a result'], ['for example', 'for instance'], ['however', 'on the other hand']]),
        ex.errorSpotting('Cycling is cheap, however it keeps you fit.', 3, 'Moreover,', "'However' shows contrast, but these ideas add to each other. Use an addition word such as 'moreover'."),
        ex.reading(
          'One body paragraph',
          'Reading for pleasure improves a student\'s vocabulary. A study of thousands of pupils found that regular readers knew far more words than classmates who rarely opened a book. This happens because readers meet new words many times in context, so they remember their meaning. As a result, they also write more clearly in exams.',
          [
            question('Which sentence is the point?', 'Reading for pleasure improves a student\'s vocabulary.', ['This happens because readers meet new words many times.', 'They write more clearly in exams.', 'A study found regular readers knew more words.'], 1),
            question('Which sentence is the evidence?', 'A study of thousands of pupils found that regular readers knew far more words.', ['As a result, they write more clearly.', 'Readers meet new words many times.', 'Reading improves vocabulary.'], 0),
          ]
        ),
        ex.guidedWriting({
          prompt: 'Write one body paragraph (4 to 6 sentences) for an essay about why teenagers should do sport. Follow PEEL: point, evidence, explain, link.',
          starters: ['Firstly, sport ...', 'For example, ...', 'This is because ...', 'Therefore, ...'],
          targetWords: ['health', 'energy', 'concentrate'],
          minWords: 60,
          maxWords: 110,
          modelAnswer:
            'Firstly, regular sport improves teenagers\' health in several ways. For example, doctors recommend that young people exercise for at least an hour every day, because this keeps the heart and bones strong. Moreover, exercise gives students more energy, so they can concentrate in lessons for longer. This is because active muscles send signals that wake up the brain. Therefore, schools should give every pupil time to play sport each week.',
          checklist: ['My first sentence is a clear point.', 'I gave evidence or an example.', 'I explained why it matters.', 'I used at least two linking words.', 'My last sentence links back to my main idea.'],
        }),
        ex.dictation('Every body paragraph needs a point, evidence and an explanation.'),
      ]
    ),
    lesson(
      { title: 'Write an expository essay', objectives: ['Plan and write a four or five paragraph expository essay.'], skill: 'writing', words: ['expository', 'recommend', 'concentrate', 'memory'] },
      [
        ex.grammarNote(
          'Expository essays explain',
          `## What is an expository essay?

An expository essay **explains** a topic clearly and fairly. It does not try to persuade; it informs. Typical question words: *explain, describe, why, how*.

## Your plan

| Paragraph | What to write |
|---|---|
| 1 Introduction | Hook, background, thesis (what you will explain) |
| 2 Body | First reason or idea, with evidence |
| 3 Body | Second reason or idea, with evidence |
| 4 Body | Third reason or idea (optional) |
| 5 Conclusion | Sum up the main ideas, finish with a final thought |

Use the **present simple** for general facts, and use linking words to guide the reader.`
        ),
        mc('In an expository essay, your main job is to...', 'explain a topic clearly', ['tell a story', 'persuade the reader to act', 'write a letter'], 1),
        ex.sentenceOrder(['First,', 'doctors', 'recommend', 'eight', 'hours', 'of', 'sleep.']),
        cloze('Use the present ___ for general facts.', 'simple', ['simple', 'perfect', 'future']),
        cloze('Sleep helps our ___ to store information.', 'memory', ['memory', 'mood', 'muscles']),
        ex.antonymMatch([['rested', 'exhausted'], ['alert', 'drowsy'], ['regular', 'irregular']]),
        ex.errorSpotting('Teenagers needs more sleep than adults.', 1, 'need', "'Teenagers' is plural, so the verb is 'need'."),
        ex.essay({
          genre: 'expository',
          register: 'neutral',
          prompt: 'Explain why teenagers need enough sleep. Describe at least two benefits of a good night\'s rest and finish with a clear conclusion.',
          minWords: 180,
          maxWords: 300,
          paragraphs: [4, 5],
          targetVocab: ['concentrate', 'memory', 'mood'],
          expectedTense: 'present_simple',
          planTips: ['Hook the reader in the first sentence, then give your thesis.', 'Choose two or three benefits: learning, health, mood.', 'Use PEEL for each body paragraph.', 'Use linking words: first, second, finally, in conclusion.', 'End with a recommendation, not a new idea.'],
          modelAnswer:
            'Many teenagers stay up late to finish homework, chat with friends or watch videos. However, doctors recommend between eight and ten hours of rest each night for people of this age. In this essay, I will explain how enough sleep improves learning, protects health and lifts our mood.\n\nFirst, a rested brain learns more effectively. During the night, the brain sorts the information of the day and stores the most useful facts in long-term memory. As a result, students who sleep well can concentrate for longer in lessons and recall formulas more easily in exams. In contrast, a tired student often forgets what the teacher explained that morning.\n\nSecond, sleep protects the body. While we rest, the body repairs muscles and strengthens the immune system. Teenagers who sleep regularly therefore catch fewer colds, and they have more energy for sport. Furthermore, studies show that tired people are more likely to eat sugary snacks, which can lead to weight problems.\n\nFinally, enough rest improves mood. Although exams and social media create stress, a calm and rested mind handles problems patiently. Tired teenagers, on the other hand, become irritable and argue more often with family and friends.\n\nIn conclusion, sleep supports learning, health and happiness. Therefore, every teenager should switch off screens early, keep a regular bedtime and treat rest as an important part of the daily routine.',
          checklist: ['I have an introduction with a hook and a thesis.', 'Each body paragraph has one main idea with evidence.', 'I used linking words to connect my paragraphs.', 'My conclusion sums up my ideas without new arguments.', 'I checked spelling, capital letters and punctuation.'],
        }),
        ex.dictation('In conclusion, sleep supports learning, health and happiness.'),
      ]
    ),
  ]
);

// ---------------------------------------------------------------- U10 Persuasive essay
const u10 = unit(
  {
    title: 'Persuasive essay',
    description: 'Argue your side, answer the other side and convince your reader with clear reasons and strong language.',
    objectives: ['Recognise persuasive techniques.', 'Include a counterargument and a rebuttal.', 'Use a formal, convincing register.', 'Write a complete persuasive essay.'],
    skills: ['writing', 'reading', 'listening', 'vocabulary'],
    kind: 'writing',
  },
  [
    lesson(
      { title: 'How writers persuade', objectives: ['Name persuasive techniques.', 'Use stronger words.'], skill: 'reading', words: ['persuade', 'convince', 'crucial', 'rhetorical'] },
      [
        ex.grammarNote(
          'Persuasive techniques',
          `## Tools of persuasion

| Technique | What it does | Example |
|---|---|---|
| **Rhetorical question** | Makes the reader think; no answer needed | Do we really want a generation of exhausted students? |
| **Rule of three** | Three points sound complete and memorable | Safer, cleaner, cheaper. |
| **Facts and statistics** | Give your argument proof | Eight out of ten pupils said they felt calmer. |
| **Direct address** | Speaks to the reader as *you* or *we* | We can change this today. |
| **Emotive language** | Triggers feelings | It is heartbreaking to see animals suffer. |
| **Strong adjectives** | Make your point forceful | crucial, essential, dangerous, outstanding |

Do not overuse them: two or three techniques in an essay are enough.

## Stronger words

Replace weak words: *important* → **crucial**, *bad* → **harmful**, *good* → **beneficial**, *big* → **significant**.`
        ),
        ex.reading(
          'A speech for the school council',
          'Dear classmates, can we honestly say that our canteen is doing its job? Every day, hundreds of us choose between greasy chips and sugary drinks. That is unacceptable. A healthy lunch is not a luxury; it is essential for our concentration, our energy and our future. Last term, the school next door introduced a salad bar, and attendance rose. We can do the same. Let us demand fresh fruit, balanced meals and fair prices. The change starts with us.',
          [
            question('Which technique is used in "can we honestly say that our canteen is doing its job?"', 'A rhetorical question', ['A statistic', 'Rule of three', 'A definition'], 0),
            question('Find the rule of three.', 'concentration, energy and future', ['chips and drinks', 'attendance rose', 'the school next door'], 2),
            question('What is the writer asking the audience to do?', 'Demand healthier lunches', ['Leave the school', 'Cook at home', 'Close the canteen'], 1),
          ]
        ),
        mc('Which sentence uses emotive language?', 'It is heartbreaking to watch litter destroy our beautiful beach.', ['The beach has litter on it.', 'There is litter in many places.', 'The council collects litter on Mondays.'], 1),
        mc('Which sentence uses direct address?', 'You can make a difference today.', ['People can make a difference.', 'A difference was made.', 'Differences exist.'], 0),
        ex.synonymMatch([['crucial', 'essential'], ['harmful', 'damaging'], ['beneficial', 'helpful'], ['significant', 'considerable']]),
        cloze('Recycling is ___ for the future of our planet. (very important)', 'crucial', ['crucial', 'optional', 'minor']),
        cloze('Eight out of ten students said they felt happier. This is a ___.', 'statistic', ['statistic', 'question', 'hook']),
        ex.antonymMatch([['beneficial', 'harmful'], ['essential', 'unnecessary'], ['significant', 'trivial']]),
        mc('"Safer streets, cleaner air and quieter nights." Which technique is this?', 'Rule of three', ['Rhetorical question', 'Statistic', 'Direct address'], 2),
        ex.errorSpotting('Homework is a very bad thing for students.', 4, 'harmful', "Replace the weak word 'bad' with a stronger one such as 'harmful'."),
        ex.dictation('Can we really ignore a problem that affects every one of us?'),
      ]
    ),
    lesson(
      { title: 'Answering the other side', objectives: ['Write a counterargument and a rebuttal.'], skill: 'writing', words: ['counterargument', 'rebuttal', 'admittedly', 'nevertheless'] },
      [
        ex.grammarNote(
          'Counterargument and rebuttal',
          `## Be fair, then win

A strong persuasive essay shows that you understand the other side, then explains why you still disagree.

1. **Counterargument**: *Some people argue that ...*
2. **Concession (optional)**: *It is true that ...* / *Admittedly, ...*
3. **Rebuttal**: *However, ...* / *Nevertheless, ...* / *This argument ignores ...*

| Part | Example |
|---|---|
| Counterargument | Some people argue that a later start would make the school day too long. |
| Concession | It is true that clubs would need new times. |
| Rebuttal | However, this problem is small compared with the damage caused by tired students. |

## Useful phrases

- Opponents claim that ... / Critics argue that ...
- Although this is partly true, ...
- This view overlooks the fact that ...`
        ),
        ex.sentenceOrder(['Some', 'people', 'argue', 'that', 'uniforms', 'limit', 'creativity.']),
        mc('Which phrase introduces a counterargument?', 'Critics argue that', ['In conclusion,', 'For example,', 'Firstly,'], 1),
        mc('Which phrase starts a rebuttal?', 'However, this view overlooks the fact that', ['Critics argue that', 'To begin with,', 'It is often said that'], 2),
        cloze('Admittedly, the plan is expensive. ___, it will save money in the long run.', 'Nevertheless', ['Nevertheless', 'Moreover', 'Firstly']),
        cloze('___ this is partly true, a total ban is not the answer.', 'Although', ['Although', 'Because', 'Unless']),
        ex.synonymMatch([['claim', 'argue'], ['overlook', 'ignore'], ['admittedly', 'it is true that'], ['oppose', 'be against']]),
        ex.errorSpotting('Critics argues that exams cause stress.', 1, 'argue', "'Critics' is plural, so use 'argue'."),
        ex.errorSpotting(['Although', 'it', 'is', 'expensive,', 'but the', 'project', 'is', 'worth', 'it.'], 4, 'the', "Do not use 'but' after 'although'. Delete 'but'."),
        ex.tenseTransform('Some people say phones are distracting.', 'present_simple', 'present_simple', "Make it a rebuttal. Begin: 'However,'", ['However, phones can also be useful learning tools.', 'However, phones are also useful learning tools.']),
        ex.guidedWriting({
          prompt: 'Some people say that school sport should not be compulsory. Write a paragraph (4 to 6 sentences) that gives this counterargument and then answers it with a rebuttal.',
          starters: ['Some people argue that ...', 'It is true that ...', 'However, ...', 'For this reason, ...'],
          targetWords: ['compulsory', 'argue', 'however'],
          minWords: 60,
          maxWords: 110,
          modelAnswer:
            'Some people argue that school sport should not be compulsory because not every student enjoys it. It is true that a few pupils feel nervous in team games. However, this view overlooks the fact that exercise benefits everyone, including students who prefer quiet activities. Teachers can also offer many choices, such as swimming, yoga or walking clubs, so that each pupil finds an activity that suits them. For this reason, regular sport should remain a normal part of the school week.',
          checklist: ['I stated the other side fairly.', 'I used a concession or a phrase such as admittedly.', 'I answered with however or nevertheless.', 'I finished with a sentence that supports my own view.'],
        }),
        ex.dictation('Critics argue that exams cause stress; however, they also teach discipline.', ['Critics argue that exams cause stress; however, they also teach discipline.', 'Critics argue that exams cause stress, however, they also teach discipline.']),
      ]
    ),
    lesson(
      { title: 'Convincing and formal', objectives: ['Keep a formal register.', 'Write a strong conclusion with a call to action.'], skill: 'writing', words: ['formal', 'urge', 'conclusion', 'call to action'] },
      [
        ex.grammarNote(
          'Formal, convincing language',
          `## Register

Persuasive essays use a **formal or neutral** register.

| Avoid | Use instead |
|---|---|
| contractions: *don't, can't, it's* | *do not, cannot, it is* |
| slang: *kids, loads of, guys* | *children, many, people* |
| weak words: *very, nice, thing* | *extremely, pleasant, issue* |
| *I think maybe* | *I strongly believe that* |

## Conclusions with a call to action

A strong ending: **sum up**, then **tell the reader what to do**.

- *To sum up, ... Therefore, schools must ...*
- *For these reasons, I urge every headteacher to ...*
- *It is time for us to ...*`
        ),
        ex.listening(
          [
            { speaker: 'Chair', text: "Today's motion is: schools should ban single-use plastic. Meena, please begin." },
            { speaker: 'Meena', text: 'Thank you. Every year, millions of plastic bottles end up in our oceans. This is not only unsightly; it is deadly for sea creatures. Banning plastic in schools would send a powerful message.' },
            { speaker: 'Chair', text: 'Thank you. Arjun, your response?' },
            { speaker: 'Arjun', text: "I agree with the aim, but a complete ban is unrealistic. Instead, schools should offer water refill stations so that students can use their own bottles." },
          ],
          [
            question('What does Meena want?', 'A ban on single-use plastic in schools', ['More plastic bottles', 'No water at school', 'A new canteen'], 0),
            question('Which technique does Meena use?', 'Emotive language', ['A rhetorical question', 'A definition', 'A joke'], 1),
            question("What is Arjun's alternative?", 'Water refill stations', ['Selling bottles', 'Closing the canteen', 'Banning phones'], 2),
          ]
        ),
        mc('Which sentence is the most formal?', 'Many students do not have enough time to sleep.', ["Loads of kids can't get enough sleep.", "Kids don't sleep much.", "It's a problem that guys don't sleep."], 1),
        mc('Which is the best call to action?', 'I urge every headteacher to move the first bell to nine o\'clock.', ['I guess schools could maybe change.', 'That is all I wanted to say.', 'Thanks for reading my essay.'], 0),
        ex.errorSpotting("It's essential that schools act now.", 0, 'It is', 'In formal writing, avoid contractions.'),
        ex.errorSpotting('Kids need more time to relax.', 0, 'Children', "'Kids' is informal. Use 'children' or 'young people'."),
        cloze('To ___ up, a later start benefits everyone.', 'sum', ['sum', 'make', 'put']),
        ex.antonymMatch([['formal', 'informal'], ['persuade', 'discourage'], ['support', 'oppose']]),
        ex.synonymMatch([['urge', 'strongly encourage'], ['aim', 'goal'], ['unrealistic', 'impractical'], ['respond', 'reply']]),
        ex.guidedWriting({
          prompt: 'Write a conclusion (three or four sentences) for a persuasive essay arguing that every school should have a vegetable garden. Sum up your reasons and end with a call to action.',
          starters: ['To sum up, ...', 'For these reasons, ...', 'I urge ...'],
          targetWords: ['therefore', 'urge', 'healthy'],
          minWords: 40,
          maxWords: 90,
          modelAnswer:
            'To sum up, a school vegetable garden teaches pupils where food comes from, encourages healthy eating and brings the community together. Therefore, I strongly believe that every school should create one. For these reasons, I urge headteachers and parents to start a garden this term.',
          checklist: ['I summed up my reasons.', 'I used a linking word such as therefore.', 'I ended with a call to action.', 'I avoided contractions.'],
        }),
        ex.dictation('For these reasons, I urge every school to act now.'),
      ]
    ),
    lesson(
      { title: 'Write a persuasive essay', objectives: ['Plan and write a persuasive essay of four or five paragraphs.'], skill: 'writing', words: ['persuasive', 'alert', 'evidence', 'benefit'] },
      [
        ex.grammarNote(
          'Planning a persuasive essay',
          `## A plan that works

| Paragraph | Content |
|---|---|
| 1 | Hook (a question or picture) and **thesis** with three reasons |
| 2 | Reason one: point, evidence, explain, link |
| 3 | Reason two: point, evidence, explain, link |
| 4 | **Counterargument and rebuttal** |
| 5 | Conclusion: sum up and call to action |

## Before you write

- Choose your side and stay on it.
- Write your thesis first.
- Use at least three kinds of linking words: sequence, addition, contrast, cause, conclusion.
- Keep a formal register: no contractions or slang.`
        ),
        ex.sentenceOrder(['Introduction', 'Reason one', 'Reason two', 'Counterargument and rebuttal', 'Conclusion']),
        mc('Where does the counterargument usually go?', 'In the paragraph before the conclusion', ['In the title', 'After the last sentence', 'Before the hook'], 1),
        cloze('Use ___ language to keep the essay formal and avoid contractions.', 'formal', ['formal', 'casual', 'secret']),
        ex.synonymMatch([['alert', 'wide awake'], ['benefit', 'advantage'], ['evidence', 'proof'], ['vital', 'extremely important']]),
        ex.errorSpotting("In my opinion, schools shouldn't start so early.", 4, 'should not', 'Avoid contractions in a formal essay.'),
        ex.essay({
          genre: 'persuasive',
          register: 'formal',
          prompt: 'Should schools start later in the morning? Write a persuasive essay that gives your opinion, supports it with at least two reasons and answers the opposite view.',
          minWords: 200,
          maxWords: 320,
          paragraphs: [4, 5],
          targetVocab: ['evidence', 'alert', 'benefit'],
          expectedTense: 'present_simple',
          planTips: ['Open with a hook such as a picture of an early morning, then state your position.', 'Give two or three reasons: alertness, health, safety.', 'Include one counterargument and answer it.', 'Close with a call to action.', 'Check that you used formal language and no contractions.'],
          modelAnswer:
            'Imagine waking at six o\'clock every morning, long before the sun is fully up. For millions of students, this is normal life. I strongly believe that schools should start at nine o\'clock, because a later start improves learning, health and family life.\n\nFirst of all, teenagers are more alert later in the day. Research shows that the teenage body clock shifts, so most young people fall asleep after eleven at night. If lessons begin at eight, they lose hours of vital rest. Consequently, they struggle to concentrate in the first two periods, and teachers must repeat their instructions.\n\nMoreover, a later start brings a clear benefit for health. Students who sleep for eight hours or more are ill less often and feel happier. Several schools that moved their first bell later have reported fewer absences and calmer classrooms.\n\nSome people argue that a later start would make the school day end too late, which would disturb sports clubs and family routines. However, this problem is easy to solve. Schools can shorten the lunch break slightly, and clubs can move to a flexible timetable. Therefore, the inconvenience is small compared with the advantages.\n\nIn conclusion, a later start would create alert students, healthier teenagers and calmer mornings at home. For these reasons, I urge every headteacher to move the first bell to nine o\'clock. Our students deserve a rested start to the day.',
          checklist: ['My thesis states a clear position.', 'I gave at least two reasons with evidence.', 'I included a counterargument and a rebuttal.', 'I used formal language and no contractions.', 'My conclusion ends with a call to action.'],
        }),
        ex.dictation('Schools should start later because rested students learn better.'),
      ]
    ),
    lesson(
      { title: 'Give your opinion', objectives: ['Write an opinion essay that disagrees politely.'], skill: 'writing', words: ['opinion', 'distract', 'responsibility', 'rather than'] },
      [
        ex.grammarNote(
          'Opinion essays: agree or disagree?',
          `## Giving and softening opinions

| Purpose | Phrases |
|---|---|
| State your view | In my opinion, ... / I firmly believe that ... / I am convinced that ... |
| Disagree politely | I see the point, but ... / I respectfully disagree because ... |
| Give a reason | The main reason is ... / This is because ... |
| Offer a better idea | Rather than ..., schools should ... / A better solution is to ... |

Stay on topic: every paragraph should help to prove your opinion.`
        ),
        mc('Which phrase disagrees politely?', 'I respectfully disagree because...', ['That is stupid because...', 'Nobody agrees because...', 'Obviously wrong because...'], 2),
        mc('Which sentence offers a better idea?', 'Rather than banning phones, schools should teach students to use them wisely.', ['Schools should ban phones and nothing else.', 'Phones are everywhere.', 'Many students own phones.'], 0),
        cloze('___ than banning phones, schools should set clear rules.', 'Rather', ['Rather', 'More', 'Better']),
        cloze('I am ___ that a total ban is a mistake.', 'convinced', ['convinced', 'convincing', 'convince']),
        ex.synonymMatch([['distract', 'take attention away'], ['responsible', 'trustworthy'], ['mistake', 'error'], ['firmly', 'strongly']]),
        ex.antonymMatch([['agree', 'disagree'], ['allow', 'ban'], ['useful', 'useless']]),
        ex.errorSpotting('Phones is useful tools for learning.', 1, 'are', "'Phones' is plural, so use 'are'."),
        ex.essay({
          genre: 'opinion',
          register: 'formal',
          prompt: 'Some schools ban mobile phones completely. Do you agree or disagree? Give reasons for your opinion and answer the opposite view.',
          minWords: 200,
          maxWords: 320,
          paragraphs: [4, 5],
          targetVocab: ['distract', 'responsibility', 'learning'],
          expectedTense: 'present_simple',
          planTips: ['State clearly whether you agree or disagree in your first paragraph.', 'Use two reasons in separate body paragraphs.', 'Answer the opposite view politely in paragraph four.', 'Suggest a better solution than a complete ban.', 'Use formal words and no contractions.'],
          modelAnswer:
            'Few topics divide teachers and students as sharply as mobile phones in lessons. Some headteachers want a complete ban. In my opinion, such a ban is a mistake, because devices are useful learning tools, they improve safety and they teach responsibility.\n\nFirstly, a mobile is a powerful learning tool. Students can look up a word in a dictionary, translate a sentence or watch a short science video within seconds. For instance, in many English lessons, a quick search helps pupils to understand unfamiliar vocabulary without interrupting the teacher.\n\nSecondly, handsets keep students safe. Parents can contact their children if a bus is late or a plan changes, and students can call for help in an emergency. In addition, teenagers who travel alone feel more confident when they carry one.\n\nOn the other hand, critics claim that phones distract students from their lessons. Although this is partly true, a total ban is not the best solution. Schools can create clear rules instead, such as keeping devices on silent in bags unless the teacher allows them. In this way, students develop self-control, which is a valuable skill for adult life.\n\nTo sum up, mobiles support learning, safety and independence when they are used wisely. Therefore, schools should manage them carefully rather than forbid them completely.',
          checklist: ['I stated my opinion in the introduction.', 'I gave at least two reasons.', 'I answered the opposite view politely.', 'I suggested a better solution.', 'I kept a formal register.'],
        }),
        ex.dictation('A total ban is not the best solution; clear rules work better.', ['A total ban is not the best solution; clear rules work better.', 'A total ban is not the best solution, clear rules work better.']),
      ]
    ),
  ]
);

// ---------------------------------------------------------------- U11 Narrative essay
const u11 = unit(
  {
    title: 'Narrative essay',
    description: 'Tell a story with a clear beginning, middle and end, and make your reader see, hear and feel it.',
    objectives: ['Plan a story with exposition, a problem, a climax and an ending.', 'Show feelings and settings instead of just telling.', 'Keep past tenses consistent.', 'Write a narrative essay.'],
    skills: ['writing', 'reading', 'vocabulary'],
    kind: 'writing',
  },
  [
    lesson(
      { title: 'How a story is built', objectives: ['Identify the stages of a story.', 'Use sequencing words and precise speech verbs.'], skill: 'reading', words: ['climax', 'resolution', 'whispered', 'eventually'] },
      [
        ex.grammarNote(
          'Story structure',
          `## Five stages

| Stage | What happens |
|---|---|
| **Opening** | We meet the characters and the setting. |
| **Problem** | Something goes wrong or changes. |
| **Climax** | The most exciting or tense moment. |
| **Resolution** | The problem is solved (or not). |
| **Ending** | How the character feels or what changed. |

## Tenses

Tell the main events in the **past simple**. Use the **past continuous** for the scene (*It was raining*) and the **past perfect** for earlier events (*She had lost her key*).

## Sequencing words

*at first, then, suddenly, after that, meanwhile, eventually, in the end*

## Better than "said"

*whispered, shouted, muttered, replied, announced, admitted*`
        ),
        ex.reading(
          'The last ten seconds',
          'The score was tied at the final whistle, so the match went to a penalty shoot-out. At first, Nisha felt calm. Then her team-mates missed two penalties in a row, and the crowd fell silent. Her hands trembled as she walked to the ball. "You can do it," whispered the goalkeeper from the other end. Nisha closed her eyes, kicked, and heard the roar of the crowd. The ball had flown into the top corner. Eventually, the referee blew his whistle: her team had won. She sank to her knees, laughing and crying at the same time.',
          [
            question('What is the problem in the story?', 'Her team-mates missed two penalties.', ['The match was cancelled.', 'Nisha lost her boots.', 'The referee was late.'], 0),
            question('What is the climax?', 'Nisha takes the last penalty.', ['The match begins.', 'The crowd arrives.', 'She goes to bed.'], 2),
            question('Which word shows how the goalkeeper spoke?', 'whispered', ['announced', 'shouted', 'complained'], 1),
          ]
        ),
        ex.sentenceOrder(['The', 'crowd', 'fell', 'silent', 'as', 'she', 'walked', 'to', 'the', 'ball.']),
        mc('Which word means the same as "at the end of a long time"?', 'eventually', ['meanwhile', 'suddenly', 'at first'], 0),
        cloze('"I am sorry," she ___ quietly, so nobody could hear.', 'whispered', ['whispered', 'shouted', 'announced']),
        cloze('It ___ raining when we left the cinema. (past continuous)', 'was', ['was', 'is', 'had']),
        ex.synonymMatch([['muttered', 'spoke quietly and unclearly'], ['announced', 'declared publicly'], ['admitted', 'confessed'], ['replied', 'answered']]),
        ex.errorSpotting('She opened the door and sees a tiny kitten.', 5, 'saw', 'Keep the same past tense throughout the story.'),
        ex.errorSpotting('Suddenly, the lights go out and everyone screamed.', 3, 'went', 'Stay in the past: went out.'),
        ex.tenseTransform('Nisha kicks the ball and the crowd roars.', 'present_simple', 'past_simple', 'Put the sentence into the past, as in a story.', ['Nisha kicked the ball and the crowd roared.']),
        ex.dictation('Suddenly, a tiny blue light appeared above us.'),
      ]
    ),
    lesson(
      { title: 'Show, do not tell', objectives: ['Replace plain statements with vivid details.', 'Write a descriptive paragraph that sets the scene.'], skill: 'writing', words: ['trembled', 'gloomy', 'echoed', 'glanced'] },
      [
        ex.grammarNote(
          'Showing instead of telling',
          `## Telling and showing

| Telling | Showing |
|---|---|
| She was nervous. | Her hands trembled and her voice cracked. |
| The house was scary. | The old door creaked, and cold air drifted down the dark corridor. |
| He was happy. | He jumped up, grinning from ear to ear. |

## How to show

- Use the **five senses**: what could you see, hear, smell, touch, taste?
- Choose strong **verbs** (*stumbled* instead of *walked badly*).
- Add one or two specific details, not ten.
- Let characters speak: dialogue shows personality.

## Punctuating speech

"Hurry up," she whispered. / She whispered, "Hurry up."`
        ),
        mc('Which sentence SHOWS that Tom was embarrassed?', 'Tom stared at the floor, and his cheeks turned red.', ['Tom was embarrassed.', 'Tom felt embarrassed in the room.', 'Tom had embarrassment.'], 1),
        mc('Which sentence is more vivid?', 'The old gate creaked as the wind whistled through the trees.', ['The gate was old and the wind was there.', 'There was a gate and there were trees.', 'The weather was bad.'], 2),
        cloze('Her hands ___ as she opened the envelope. (shook)', 'trembled', ['trembled', 'smiled', 'floated']),
        cloze('The ___ corridor smelled of dust and old books.', 'gloomy', ['gloomy', 'delighted', 'enormously']),
        ex.synonymMatch([['gloomy', 'dark and sad'], ['glance', 'quick look'], ['echo', 'sound that repeats'], ['tremble', 'shake slightly']]),
        ex.antonymMatch([['whisper', 'shout'], ['gloomy', 'cheerful'], ['calm', 'frantic']]),
        ex.errorSpotting('The door creak open slowly and nobody was there.', 2, 'creaked', 'Use the past simple: creaked.'),
        ex.sentenceOrder(['"Be', 'careful,"', 'whispered', 'Anil', 'as', 'the', 'floor', 'creaked.']),
        ex.listening(
          [
            { speaker: 'Narrator', text: 'The attic smelled of dust and old paper. Light from a tiny window fell across a wooden chest. Maya knelt down, and her fingers trembled as she lifted the lid. Inside, wrapped in faded silk, lay a silver compass.' },
          ],
          [
            question('What did the attic smell of?', 'Dust and old paper', ['Fresh paint', 'Smoke', 'Flowers'], 1),
            question('How do we know Maya was nervous?', 'Her fingers trembled.', ['She laughed.', 'She ran away.', 'She sang.'], 0),
          ]
        ),
        ex.guidedWriting({
          prompt: 'Write a descriptive paragraph (5 to 7 sentences) in the past tense that sets the scene for a story in an empty school at night. Show feelings through details; do not just name them.',
          starters: ['The corridor was ...', 'My footsteps echoed ...', 'Suddenly, ...'],
          targetWords: ['echoed', 'trembled', 'suddenly'],
          minWords: 60,
          maxWords: 120,
          modelAnswer:
            'The school corridor was dark and silent when I returned for my forgotten bag. My footsteps echoed on the stone floor, and every shadow seemed to move. I held my breath and listened. Somewhere in the distance, a door creaked slowly. My hands trembled as I reached for the light switch, but nothing happened. Suddenly, a warm yellow glow appeared at the end of the hall, and I heard the caretaker humming a cheerful tune.',
          checklist: ['I wrote in the past tense.', 'I used at least two senses.', 'I showed feelings with actions, not just words.', 'I used a sequencing word such as suddenly.'],
        }),
        ex.dictation('My footsteps echoed down the gloomy corridor.'),
      ]
    ),
    lesson(
      { title: 'Write a narrative essay', objectives: ['Write a narrative essay with a clear structure and consistent past tenses.'], skill: 'writing', words: ['narrative', 'relief', 'whispered', 'suddenly'] },
      [
        ex.grammarNote(
          'Planning your story',
          `## A plan for a short story

| Paragraph | Content |
|---|---|
| 1 | Opening: setting, character, a sentence that grabs attention |
| 2 | Build-up: what happens next; show feelings |
| 3 | Climax: the surprising or tense moment |
| 4 | Resolution: how the problem ends |
| 5 | Ending: how the character feels or what he or she learned |

## Checklist

- Past tenses throughout (past simple for events, past perfect for earlier events).
- Sequencing words: *at first, then, suddenly, eventually, in the end*.
- Show, do not tell.
- One strong ending line.`
        ),
        ex.sentenceOrder(['Opening', 'Build-up', 'Climax', 'Resolution', 'Ending']),
        mc('Which sentence is the best opening for a mystery story?', 'The lights went out and everyone fell silent.', ['This story is about lights.', 'I will tell you about a day.', 'The end.'], 0),
        cloze('Everybody laughed when the lights ___ back on. (come)', 'came'),
        cloze('Ten minutes earlier, our class ___ arrived at the museum.', 'had', ['had', 'has', 'was']),
        ex.errorSpotting('We explore the museum when the power cut happened.', 1, 'were exploring', 'Use the past continuous for an action in progress: were exploring.'),
        ex.synonymMatch([['relief', 'comfort after worry'], ['gasp', 'breathe in suddenly'], ['faint', 'weak and quiet'], ['grin', 'smile widely']]),
        ex.essay({
          genre: 'narrative',
          register: 'neutral',
          prompt: 'Write a story that begins: "The lights went out and everyone fell silent." Say where you were, what happened next and how the story ended.',
          minWords: 200,
          maxWords: 320,
          paragraphs: [4, 5],
          targetVocab: ['suddenly', 'whispered', 'relief'],
          expectedTense: 'past_simple',
          planTips: ['Start with the given sentence and add the setting.', 'Show feelings: what did you see, hear and feel?', 'Build up to one surprising moment.', 'Use past tenses and sequencing words.', 'Finish with a thought or feeling about the event.'],
          modelAnswer:
            'The lights went out and everyone fell silent. Ten minutes earlier, our class had arrived at the old science museum in Pune, and we were exploring the planetarium with our teacher, Mrs Nair. Now there was only darkness, and the faint sound of my own breathing.\n\nAt first, nobody moved. Then somebody giggled nervously, and Mrs Nair whispered, "Stay exactly where you are." My heart pounded as I held on to Rohan\'s sleeve. I could not see my hands, but I could feel the cold air from the vents moving across my face.\n\nSuddenly, a tiny blue light appeared above us. It grew brighter and brighter until it filled the whole dome with stars. We gasped. Planets turned slowly across the ceiling, and a deep voice began to describe the universe. The power cut had restarted the show from the beginning.\n\nWhen the lights came back on, we all burst out laughing. The guide apologised and explained that a storm had damaged the electricity supply, but the emergency system had saved the show. Mrs Nair, who had looked so serious in the dark, was grinning wider than any of us.\n\nOn the bus home, I felt a strange mixture of relief and excitement. I had been frightened for a few minutes, but I had also seen the sky in a way I would never forget.',
          checklist: ['I began with the given sentence.', 'My story has a build-up, a climax and an ending.', 'I used past tenses consistently.', 'I used sequencing words such as suddenly and eventually.', 'I showed feelings with details.'],
        }),
        ex.dictation('On the bus home, I felt a strange mixture of relief and excitement.'),
      ]
    ),
  ]
);

// ---------------------------------------------------------------- announced units
const u6 = comingSoonUnit({
  title: 'Reported speech',
  description: 'Report what other people said, asked and told you, with the right tense and pronoun changes.',
  objectives: ['Backshift tenses in reported statements.', 'Report questions and commands.', 'Use say, tell and ask correctly.'],
  skills: ['grammar', 'writing'],
});
const u7 = comingSoonUnit({
  title: 'Relative clauses',
  description: 'Join ideas and add detail with who, which, that, whose, where and when.',
  objectives: ['Use defining relative clauses.', 'Use non-defining clauses with commas.', 'Choose between who, which, that and whose.'],
  skills: ['grammar', 'writing'],
});
const u8 = comingSoonUnit({
  title: 'Word families, homophones and collocations',
  description: 'Build your vocabulary with related words, words that sound the same and words that go together.',
  objectives: ['Form nouns, verbs and adjectives from the same root.', 'Tell common homophones apart.', 'Use natural collocations such as make a decision and do homework.'],
  skills: ['vocabulary', 'writing'],
});

export const level: Level = buildLevel(
  'en-teen',
  {
    code: 'T3',
    cefr: 'B1',
    title: 'Confident',
    description: 'Perfect tenses, modals, the passive, conditionals and essay writing.',
    canDo: ['I can use the present perfect and past perfect.', 'I can give advice and make guesses with modal verbs.', 'I can use the passive and conditionals.', 'I can write a structured essay with a clear thesis.', 'I can write a persuasive and a narrative essay.'],
    status: 'available',
  },
  [u1, u2, u3, u4, u5, u6, u7, u8, u9, u10, u11]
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
  g('experience', 'noun', 'something that you have done or that has happened to you', 'Climbing the mountain was an unforgettable experience.'),
  g('participle', 'noun', 'a verb form such as eaten or finished, used in perfect tenses and the passive', 'The past participle of write is written.'),
  g('already', 'adverb', 'before now, or sooner than expected', 'I have already finished my homework.'),
  g('yet', 'adverb', 'until now (in questions and negatives)', 'Have you eaten yet?'),
  g('recently', 'adverb', 'not long ago', 'We have recently moved to a new flat.', ['lately']),
  g('attempt', 'verb', 'to try to do something', 'She attempted the climb twice.', ['try']),
  g('achieve', 'verb', 'to succeed in doing something difficult', 'He achieved his goal of running a marathon.', ['accomplish']),
  g('complete', 'verb', 'to finish something', 'They completed the project on time.', ['finish'], ['start']),
  g('exhausted', 'adjective', 'extremely tired', 'We were exhausted after the long hike.', ['worn out'], ['energetic']),
  g('enormous', 'adjective', 'extremely large', 'An enormous wave hit the beach.', ['huge', 'gigantic'], ['tiny']),
  g('delighted', 'adjective', 'very pleased', 'She was delighted with her results.', ['thrilled'], ['disappointed']),
  g('terrified', 'adjective', 'extremely frightened', 'I was terrified of the dark as a child.', ['petrified'], ['fearless']),
  g('obligation', 'noun', 'something you must do because of a rule or duty', 'Voting is a civic obligation.', ['duty']),
  g('advice', 'noun', 'a suggestion about what someone should do', 'My teacher gave me useful advice.'),
  g('permission', 'noun', 'the right to do something that someone allows', 'You need permission to leave early.'),
  g('possibility', 'noun', 'something that might happen or be true', 'There is a possibility of rain tonight.', ['chance']),
  g('compulsory', 'adjective', 'something you must do by law or rule', 'School is compulsory until sixteen.', ['obligatory'], ['optional']),
  g('forbidden', 'adjective', 'not allowed', 'Phones are forbidden in the exam hall.', ['prohibited'], ['allowed']),
  g('deduce', 'verb', 'to reach a conclusion from clues', 'We deduced that he had left early.', ['work out']),
  g('certain', 'adjective', 'completely sure', 'I am certain that I locked the door.', ['sure'], ['doubtful']),
  g('produce', 'verb', 'to make or grow something', 'The factory produces thousands of bottles a day.', ['manufacture']),
  g('export', 'verb', 'to sell and send goods to another country', 'India exports tea all over the world.', undefined, ['import']),
  g('invent', 'verb', 'to create something completely new', 'Bell invented the telephone.', ['create']),
  g('discover', 'verb', 'to find something for the first time', 'Scientists discovered a new species.', ['find']),
  g('construct', 'verb', 'to build something', 'They constructed the bridge in two years.', ['build'], ['demolish']),
  g('destroy', 'verb', 'to damage something so badly that it cannot be used', 'The storm destroyed many houses.', ['ruin'], ['build']),
  g('repair', 'verb', 'to fix something that is broken', 'The mechanic repaired my bike.', ['fix'], ['break']),
  g('announce', 'verb', 'to tell people something officially', 'The school announced the winners.', ['declare']),
  g('ingredient', 'noun', 'one of the foods used to make a dish', 'Flour is the main ingredient of bread.'),
  g('process', 'noun', 'a series of steps that lead to a result', 'The process of making paper has several stages.', ['procedure']),
  g('melt', 'verb', 'to change from solid to liquid because of heat', 'Ice melts at zero degrees.', undefined, ['freeze']),
  g('unless', 'conjunction', 'if not', 'Unless you hurry, you will miss the bus.'),
  g('imagine', 'verb', 'to form a picture of something in your mind', 'Imagine that you can fly.', ['picture']),
  g('unlikely', 'adjective', 'not probable', 'Snow is unlikely in Chennai.', ['improbable'], ['likely']),
  g('apologise', 'verb', 'to say sorry', 'He apologised for being late.', ['say sorry']),
  g('introduction', 'noun', 'the first part of an essay that presents the topic', 'A good introduction catches the reader\'s attention.'),
  g('conclusion', 'noun', 'the last part of an essay that sums up the ideas', 'The conclusion repeats the main idea.', ['ending'], ['introduction']),
  g('thesis', 'noun', 'the main idea or argument of an essay, in one sentence', 'Your thesis should come at the end of the introduction.'),
  g('hook', 'noun', 'an opening sentence that makes the reader want to continue', 'A surprising fact makes a strong hook.'),
  g('evidence', 'noun', 'facts or examples that show something is true', 'The scientists collected evidence for their idea.', ['proof']),
  g('argue', 'verb', 'to give reasons to support an idea', 'She argued that schools should start later.', ['claim']),
  g('moreover', 'adverb', 'in addition (used to add a stronger point)', 'The park is free. Moreover, it is open all night.', ['furthermore']),
  g('therefore', 'adverb', 'for that reason', 'It was raining; therefore, we stayed inside.', ['consequently']),
  g('however', 'adverb', 'but; used to show contrast', 'The film was long. However, I enjoyed it.', ['nevertheless']),
  g('persuade', 'verb', 'to make someone agree or do something by giving reasons', 'He persuaded me to join the team.', ['convince']),
  g('crucial', 'adjective', 'extremely important', 'Sleep is crucial for teenagers.', ['essential', 'vital'], ['trivial']),
  g('harmful', 'adjective', 'causing damage or injury', 'Too much sugar is harmful.', ['damaging'], ['beneficial']),
  g('beneficial', 'adjective', 'helpful; having a good effect', 'Exercise is beneficial for everyone.', ['helpful'], ['harmful']),
  g('significant', 'adjective', 'large or important enough to matter', 'There was a significant improvement in her marks.', ['considerable'], ['trivial']),
  g('counterargument', 'noun', 'an argument made by the opposite side', 'A good essay answers the main counterargument.'),
  g('rebuttal', 'noun', 'a reply that shows why an argument is wrong', 'Her rebuttal was calm and clear.'),
  g('admittedly', 'adverb', 'used to accept that something is true before disagreeing', 'Admittedly, the plan is costly, but it will pay off.'),
  g('nevertheless', 'adverb', 'in spite of that', 'It was cold. Nevertheless, we went swimming.', ['however']),
  g('urge', 'verb', 'to strongly encourage someone to do something', 'I urge you to vote.', ['encourage']),
  g('formal', 'adjective', 'serious and correct, used in official or written English', 'Use formal language in an essay.', undefined, ['informal']),
  g('alert', 'adjective', 'awake and ready to think', 'Students are more alert after breakfast.', ['wide awake'], ['drowsy']),
  g('distract', 'verb', 'to take someone\'s attention away from something', 'Noise can distract students.'),
  g('responsibility', 'noun', 'a duty to take care of something or someone', 'Looking after a pet is a big responsibility.'),
  g('climax', 'noun', 'the most exciting or important moment of a story', 'The climax of the film was the final race.'),
  g('resolution', 'noun', 'the part of a story where the problem is solved', 'The resolution came when the lost dog returned.'),
  g('whisper', 'verb', 'to speak very quietly', 'She whispered the secret in my ear.', ['murmur'], ['shout']),
  g('eventually', 'adverb', 'after a long time or a lot of effort', 'Eventually, the bus arrived.', ['finally']),
  g('tremble', 'verb', 'to shake slightly because of fear or cold', 'His hands trembled with nerves.', ['shake']),
  g('gloomy', 'adjective', 'dark and sad', 'The gloomy corridor was silent.', ['dark', 'dismal'], ['cheerful']),
  g('relief', 'noun', 'a feeling of comfort when a worry ends', 'She felt relief when the test was over.'),
];
