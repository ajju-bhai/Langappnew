import type { ComprehensionQuestion, ExerciseDraft, GlossaryEntry, Level } from '../../../types';
import { buildLevel, ex, lesson, question, turn, unit } from '../builders';
import type { LessonDraft, UnitDraft } from '../builders';

// ------------------------------------------------------------------ small authoring helpers (also used by b2.ts and c1.ts)

/** Deterministic position 0..n-1 from a string, so correct answers are spread over the options. */
export const spread = (s: string, n: number): number => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % n;
};
/** Multiple choice; the right answer is placed deterministically among the wrong ones. */
export const mc = (prompt: string, answer: string, wrong: string[], explanation?: string): ExerciseDraft =>
  ex.mcAnswer(prompt, answer, wrong, spread(prompt + answer, wrong.length + 1), explanation);
/** Cloze with a choice list (answer placed deterministically). */
export const cz = (sentence: string, answer: string, wrong: string[]): ExerciseDraft => {
  const pos = spread(sentence + answer, wrong.length + 1);
  const options = [...wrong];
  options.splice(pos, 0, answer);
  return ex.cloze(sentence, answer, options);
};
/** Preposition/word choice with a blank. */
export const pc = (sentence: string, answer: string, wrong: string[]): ExerciseDraft => {
  const pos = spread(sentence + answer, wrong.length + 1);
  const options = [...wrong];
  options.splice(pos, 0, answer);
  return ex.prepositionChoice(sentence, options, pos);
};
/** Comprehension question with spread answer position. */
export const q = (prompt: string, answer: string, wrong: string[], explanation?: string): ComprehensionQuestion =>
  question(prompt, answer, wrong, spread(prompt + answer, wrong.length + 1), explanation);
/** Sentence split into word tiles (final punctuation stays on the last word). */
export const order = (sentence: string, distractors?: string[]): ExerciseDraft => ex.sentenceOrder(sentence.split(' '), distractors);
/** Error spotting: tokens are the sentence split on spaces. */
export const err = (sentence: string, errorIndex: number, correction: string, explanation: string): ExerciseDraft => ex.errorSpotting(sentence, errorIndex, correction, explanation);
export const note = ex.grammarNote;
export const say = (target: string): ExerciseDraft => ex.speakSentence(target, { audioFirst: true });
export const dict = (text: string, alt: string[] = []): ExerciseDraft => ex.dictation(text, [text, ...alt], 0.85);
export const conv = ex.conversation;
export const npc = turn.npc;
export const you = turn.user;
export const line = (speaker: string, text: string) => ({ speaker, text });
const tt = ex.tenseTransform;

const GOALS = { everyday: ['everyday'], work: ['work'], travel: ['travel'], exam: ['exam'] } as const;

// ------------------------------------------------------------------ U1 present perfect vs past simple

const u1 = unit(
  {
    title: 'Present perfect or past simple?',
    description: 'Talk about experience, change and unfinished time, and keep finished past time separate.',
    objectives: ['Form the present perfect with have/has and a past participle', 'Choose between present perfect and past simple', 'Use for and since correctly'],
    kind: 'core',
    goalTags: ['everyday', 'work'],
  },
  [
    lesson({ title: 'Experience and results: the present perfect', objectives: ['Form the present perfect', 'Talk about life experience and results now', 'Use for and since'], skill: 'grammar', words: ['experience', 'result', 'recently'] }, [
      note(
        'The present perfect',
        '**Form:** have / has + past participle (visited, seen, been, lost).\n\nWe use the present perfect when the time is not finished, or when the exact time does not matter. It connects the past with now.\n\n- **Experience:** I have visited Singapore twice.\n- **Result now:** She has lost her keys, so she cannot get in.\n- **Unfinished time:** We have lived here since 2019.\n\nUse **for** with a length of time (for three years) and **since** with a starting point (since 2021, since Monday).\n\nUseful words: ever, never, already, yet, just, recently, so far.'
      ),
      mc('Which sentence is correct?', 'I have seen that film three times.', ['I have seen that film yesterday.', 'I seen that film three times.', 'I have saw that film three times.'], 'Use have + past participle (seen). Do not add a finished time like yesterday.'),
      cz('I have never ___ sushi.', 'eaten', ['ate', 'eat']),
      cz('Have you ever ___ to Japan?', 'been', ['went', 'go']),
      cz('My brother has ___ his phone, so he cannot call you.', 'lost', ['lose', 'losed']),
      pc('We have known each other ___ 2015.', 'since', ['for', 'from']),
      pc('Rohit has been a pilot ___ ten years.', 'for', ['since', 'from']),
      tt('Karan lost his passport.', 'past_simple', 'present_perfect', 'Rewrite the sentence to say the result matters now.', ['Karan has lost his passport.', "Karan's lost his passport."]),
      err('She has visit Paris twice.', 2, 'visited', 'After has or have we use the past participle: visited.'),
      err('Have you ever try Kerala fish curry?', 3, 'tried', 'Have you ever + past participle: tried.'),
      order('Have you ever tried Kerala fish curry?', ['did', 'been']),
      mc('They ___ the report yet.', "haven't finished", ["didn't finish", "hasn't finished", "haven't finish"], 'With they we use have; yet goes with the present perfect in negatives and questions.'),
    ]),
    lesson({ title: 'Finished time or not? Choosing the tense', objectives: ['Use the past simple for finished times', 'Contrast the two tenses', 'Spot common mistakes'], skill: 'grammar' }, [
      note(
        'Present perfect or past simple?',
        '**Past simple** = a finished time. We say when it happened, or the time is clear from context: yesterday, last year, in 2019, two weeks ago, when I was a child.\n\n- I visited Singapore in 2022.\n- Did you see the match last night?\n\n**Present perfect** = no finished time, or a time that is not over: today, this week, this year, so far, ever, never, recently.\n\n- I have visited Singapore. (when is not important)\n- I have had three meetings this week. (the week is not over)\n\nTip: when you ask *When?*, you must use the past simple.'
      ),
      mc('Choose the correct sentence.', 'We moved to Chennai in 2018.', ['We have moved to Chennai in 2018.', 'We have been moved to Chennai in 2018.', 'We moves to Chennai in 2018.']),
      cz('Priya ___ the email two hours ago.', 'sent', ['has sent', 'has send']),
      cz('I ___ three cups of coffee today, and it is only eleven in the morning.', 'have had', ['had', 'have have']),
      cz('When ___ you start working here?', 'did', ['have', 'do']),
      pc('I have not seen him ___ last Friday.', 'since', ['for', 'in']),
      tt('I have lived in Mumbai. (2015 to 2019)', 'present_perfect', 'past_simple', 'Rewrite with a finished time: I lived in Mumbai ...', ['I lived in Mumbai from 2015 to 2019.', 'I lived in Mumbai between 2015 and 2019.'], undefined, 'The period is finished, so we use the past simple.'),
      err('I have bought this laptop last month.', 1, "Delete 'have'", 'Last month is a finished time. Use the past simple: I bought this laptop last month.'),
      err('Did you ever visit the Taj Mahal?', 0, 'Have', 'Ask about life experience with the present perfect: Have you ever visited ...?'),
      order('She has worked in finance since she left university.', ['for', 'did']),
      order('We went to the beach on Sunday.', ['have']),
      ex.typeAnswer('Write the correct form: "We ___ (not / receive) your payment yet."', ["haven't received", 'have not received']),
    ]),
    lesson({ title: 'Listening and reading: a career story', objectives: ['Follow a short interview', 'Pick out time expressions', 'Write what you hear'], skill: 'listening' }, [
      ex.listening(
        [
          line('Interviewer', 'So, Meera, you have worked in logistics for eight years. Tell me about your last role.'),
          line('Meera', 'I joined a shipping company in Chennai in 2018. Since then I have managed a team of twelve people.'),
          line('Interviewer', 'Have you ever worked abroad?'),
          line('Meera', 'Yes. I spent six months in Rotterdam in 2021. It was a great experience, and I have kept in touch with the clients there.'),
          line('Interviewer', 'And why do you want to leave your current job?'),
          line('Meera', "I have learned a lot, but I haven't had a promotion for three years, so I am ready for a new challenge."),
        ],
        [
          q('How long has Meera worked in logistics?', 'Eight years', ['Three years', 'Six months', 'Twelve years']),
          q('When did she work in Rotterdam?', 'In 2021', ['In 2018', 'Last month', 'For eight years']),
          q('Why does she want a new job?', 'She has not been promoted for three years.', ['She dislikes her team.', 'She wants to move to Rotterdam.', 'Her company has closed.']),
        ]
      ),
      dict('I have lived in Bengaluru since 2016.', ['I have lived in Bangalore since 2016.']),
      dict('We have not received your invoice yet.', ["We haven't received your invoice yet."]),
      dict('She joined the company in March.'),
      ex.reading('A new start', 'Arun has just moved to Pune for a new job. He has been there for two weeks, and he has already made a few friends at the office. Last Saturday he explored the old city with a colleague, and they tried misal pav for lunch. Arun has not found a flat yet, so he is staying in a small guest house. He has looked at six flats so far, but they were all too expensive. This weekend he is going to visit two more.', [
        q('How long has Arun been in Pune?', 'Two weeks', ['Two months', 'Six days', 'Since last year']),
        q('Has Arun found a flat?', 'No, he is still looking.', ['Yes, he has rented a flat near the office.', 'Yes, but it was expensive.', 'He is not interested in flats.']),
        q('What did he do last Saturday?', 'He explored the old city.', ['He looked at six flats.', 'He moved house.', 'He started his new job.']),
      ]),
      mc('"He has looked at six flats so far" means ...', 'He has seen six flats up to now.', ['He saw six flats last week.', 'He will see six flats soon.', 'He looked at six flats and stopped.']),
      cz('Arun ___ misal pav last Saturday.', 'tried', ['has tried', 'try']),
      cz('He has ___ made a few friends.', 'already', ['yesterday', 'ago']),
    ]),
    lesson({ title: 'Talk about your experience', objectives: ['Ask and answer Have you ever questions', 'Describe recent news', 'Say sentences with natural stress'], skill: 'speaking' }, [
      say('Have you ever worked in a team abroad?'),
      say("I've lived in this city for about ten years."),
      say("I haven't finished the report yet, but I've started it."),
      say('We moved to a bigger office last year.'),
      conv('A job interview: your experience', [
        npc('Good morning. Have you worked in customer service before?'),
        you([
          ['Yes, I have worked in customer service for four years.', true, 'Correct. Four years up to now, so the present perfect with for.'],
          ['Yes, I worked in customer service for four years now.', false, 'Not quite. With "now" use the present perfect: I have worked ... for four years.'],
          ['Yes, I have worked in customer service in 2020.', false, 'In 2020 is a finished time. Say: I worked ... in 2020, or I have worked ... since 2020.'],
        ]),
        npc('Great. And what is the biggest problem you have solved recently?'),
        you([
          ["I've reorganised our complaints process, so customers now get an answer within a day.", true, 'Very good. A recent result that still matters: present perfect.'],
          ['I reorganise our complaints process since last month.', false, 'Use the present perfect with since: I have reorganised ... since last month.'],
          ['I have reorganised it yesterday.', false, 'Yesterday is finished. Use: I reorganised it yesterday.'],
        ]),
      ]),
      conv('Catching up with a colleague', [
        npc('Hi Sanjay! I have not seen you for ages. What have you been doing?'),
        you([
          ["I've been on a training course in Hyderabad. I got back on Monday.", true, 'Natural and correct: present perfect continuous for the activity, past simple for Monday.'],
          ['I was on a training course in Hyderabad since two weeks.', false, 'With since or for we usually need the present perfect.'],
          ['I have got back on Monday.', false, 'On Monday is a finished time, so use the past simple: I got back on Monday.'],
        ]),
        npc('Was it useful?'),
        you([
          ['Yes, very. I have learned a lot about project planning.', true, 'Good. The result is still with you, so the present perfect works.'],
          ['Yes, very. I learn a lot about project planning.', false, 'This is about something completed. Use have learned.'],
        ]),
      ]),
      ex.synonymMatch([['recently', 'lately'], ['experience', 'background'], ['so far', 'up to now'], ['already', 'before now']], ['tomorrow']),
      mc('"I have been to Goa" is different from "I have gone to Goa". Which is true?', 'Been means I visited and came back; gone means I am still there.', ['They mean exactly the same.', 'Gone means I visited and came back.', 'Been is only used in the past simple.']),
    ]),
  ]
);

// ------------------------------------------------------------------ U2 first and second conditionals

const u2 = unit(
  {
    title: 'If and would: first and second conditionals',
    description: 'Talk about real possibilities and imaginary situations, and give advice with If I were you.',
    objectives: ['Use the first conditional for real future possibilities', 'Use the second conditional for unreal or unlikely situations', 'Give advice with If I were you'],
    kind: 'core',
    goalTags: ['everyday', 'work'],
  },
  [
    lesson({ title: 'First conditional: real possibilities', objectives: ['Form the first conditional', 'Use unless and as long as', 'Predict results'], skill: 'grammar', words: ['unless', 'as long as'] }, [
      note(
        'First conditional',
        '**Form:** If + present simple, will + base verb.\n\nWe use it for things that are possible in the future, and for their likely results.\n\n- If it rains, we will stay at home.\n- If you send the file today, I will check it tonight.\n\nWe do **not** use will in the if-clause (we do not say "If it will rain").\n\nOther useful words:\n- **unless** = if ... not: Unless you hurry, you will miss the train.\n- **as long as** = only if: I will lend you the car as long as you drive carefully.\n\nThe if-clause can come second, with no comma: We will stay at home if it rains.'
      ),
      cz('If the meeting ___ late, I will call you.', 'finishes', ['will finish', 'finished']),
      cz('If you ___ the deadline, the client will be unhappy.', 'miss', ['will miss', 'missed']),
      cz('I ___ you at the station if my train is on time.', 'will meet', ['met', 'would meet']),
      mc('Which sentence is correct?', 'If it snows, the flight will be cancelled.', ['If it will snow, the flight is cancelled.', 'If it snowed, the flight will be cancelled.', 'If it snows, the flight would be cancelled.']),
      pc('You will not get a refund ___ you have the receipt.', 'unless', ['if', 'because']),
      pc('I will come to the party ___ I finish work on time.', 'as long as', ['unless', 'although']),
      tt('I will help you if you ask me.', 'future_will', 'present_simple', 'Which sentence puts the if-clause first?', ['If you ask me, I will help you.', 'If you ask me, I will help you'], undefined, 'Put the if-clause first and use a comma.'),
      err('If it rained tomorrow, we will cancel the trip.', 2, 'rains', 'The first conditional uses the present simple in the if-clause: If it rains tomorrow, we will cancel the trip.'),
      err('Unless you do not hurry, you will miss the bus.', 3, "Delete 'not'", 'Unless already means "if ... not", so the verb stays positive: Unless you hurry ...'),
      order('If you leave now, you will catch the train.', ['would', 'left']),
      order('We will start the meeting as soon as everyone arrives.', ['will arrive']),
      ex.typeAnswer('Complete: "If I ___ (finish) early, I will call you."', ['finish']),
    ]),
    lesson({ title: 'Second conditional: imaginary situations', objectives: ['Form the second conditional', 'Use were for all persons', 'Give advice with If I were you'], skill: 'grammar' }, [
      note(
        'Second conditional',
        '**Form:** If + past simple, would + base verb.\n\nWe use it for situations that are imaginary, unlikely or not true now.\n\n- If I won the lottery, I would buy a house by the sea. (I probably will not win.)\n- If she had more time, she would learn French.\n\nThe past tense here does not mean past time. It shows the situation is not real.\n\n**With be**, we often use **were** for every person: If I were taller, I would play basketball.\n\n**Advice:** If I were you, I would talk to your manager.\n\n**First or second?** Possible: If I get the job, I will move to Delhi. Imaginary: If I got the job, I would move to Delhi.'
      ),
      cz('If I ___ more money, I would travel around the world.', 'had', ['have', 'would have']),
      cz('She would speak better English if she ___ abroad.', 'lived', ['lives', 'would live']),
      cz('If I ___ you, I would ask for a higher salary.', 'were', ['am', 'will be']),
      mc('Which sentence is correct?', 'If we had a bigger budget, we would hire two more engineers.', ['If we would have a bigger budget, we hired two more engineers.', 'If we have a bigger budget, we would hire two more engineers.', 'If we had a bigger budget, we will hire two more engineers.']),
      tt('If I have time, I will join the course.', 'present_simple', 'past_simple', 'Make the situation unlikely (second conditional).', ['If I had time, I would join the course.', "If I had time, I'd join the course."], undefined, 'Past simple in the if-clause, would + base verb in the result.'),
      tt('If he earns more, he will buy a car.', 'present_simple', 'past_simple', 'Make the situation imaginary.', ['If he earned more, he would buy a car.', "If he earned more, he'd buy a car."]),
      err('If I would know the answer, I would tell you.', 2, 'Delete would: If I knew', 'Do not use would in the if-clause: If I knew the answer, I would tell you.'),
      err('If I was you, I will take the job.', 5, 'would', 'Advice uses would: If I were you, I would take the job.'),
      order('If I were you, I would speak to the manager.', ['will', 'am']),
      order('What would you do if you lost your passport?', ['will', 'did']),
      mc('A friend says: "I never have enough time." Which is the best advice?', 'If I were you, I would make a weekly plan.', ['If I am you, I will make a weekly plan.', 'If I were you, I will make a weekly plan.', 'If I would be you, I would make a weekly plan.']),
    ]),
    lesson({ title: 'Listening and reading: what would you do?', objectives: ['Understand advice and hypotheses', 'Read a short magazine text', 'Write conditional sentences from dictation'], skill: 'listening' }, [
      ex.listening(
        [
          line('Nisha', "I've been offered a job in Singapore, but the salary is only slightly higher than I earn now."),
          line('Tom', 'And would you have to leave your family?'),
          line('Nisha', "My parents live in Chennai, so yes. If I moved, I would see them only twice a year."),
          line('Tom', "If I were you, I would ask for a relocation allowance. Companies often say yes if you ask politely."),
          line('Nisha', "That's a good idea. If they agree, I will probably accept. If they refuse, I'll stay where I am."),
        ],
        [
          q('What is Nisha worried about?', 'Living far from her parents', ['The cost of flights', 'Her boss', 'Learning a new language']),
          q("What is Tom's advice?", 'Ask for a relocation allowance', ['Refuse the job', 'Move immediately', 'Ask her parents']),
          q('What will Nisha do if the company refuses?', 'Stay in her current job', ['Accept anyway', 'Move to Chennai', 'Ask for more money']),
        ]
      ),
      dict("If I had a car, I would drive to work."),
      dict('If it rains, we will move the lunch indoors.'),
      dict("If I were you, I'd check the contract again.", ['If I were you, I would check the contract again.']),
      ex.reading('Would you work four days a week?', 'Many companies are testing a four-day working week. Supporters say that if employees had a longer weekend, they would be happier and more productive. Several firms report that staff take fewer sick days, and that meetings are shorter because people do not want to waste time. Critics worry about customer service: if the office closes on Fridays, clients will complain. Some managers also say that if they reduced working hours, they would need to hire more people. So far, results are encouraging, but each company will have to decide for itself.', [
        q('What do supporters believe?', 'Employees would be happier and more productive.', ['Customers would pay more.', 'Meetings would be longer.', 'Managers would work less.']),
        q('What worries critics?', 'Poor customer service on Fridays', ['Higher salaries', 'Too many holidays', 'Expensive offices']),
        q('What does the writer conclude?', 'Each company must make its own decision.', ['The change will fail.', 'Every company should try it now.', 'Only small firms can do it.']),
      ]),
      cz('If the office closes on Fridays, clients ___ complain.', 'will', ['would', 'did']),
      cz('If employees had a longer weekend, they ___ happier.', 'would be', ['will be', 'were']),
      mc('Which idea do the critics support?', 'Customers may complain if the office closes on Fridays.', ['Staff take more sick days.', 'Meetings become longer.', 'Hiring fewer people is easy.']),
      mc('"Staff take fewer sick days" means ...', 'Staff are ill less often.', ['Staff are ill more often.', 'Staff work fewer days.', 'Staff are paid less.']),
    ]),
    lesson({ title: 'Speaking: advice and possibilities', objectives: ['Give advice politely', 'Discuss possible and imaginary situations', 'Practise natural contractions'], skill: 'speaking' }, [
      say("If it rains, we'll hold the meeting online."),
      say("If I were you, I'd talk to HR first."),
      say('What would you do if you missed your flight?'),
      say("I'll send the documents as long as you confirm the address."),
      conv('A colleague asks for advice', [
        npc("I'm so tired. I work until nine every night. What should I do?"),
        you([
          ["If I were you, I'd talk to your manager about the workload.", true, 'Good advice with If I were you + would.'],
          ["If I am you, I'd talk to your manager.", false, 'We say If I were you, not If I am you.'],
          ['If I would be you, I will talk to your manager.', false, 'No would in the if-clause, and use would in the main clause: If I were you, I would ...'],
        ]),
        npc('But my manager might say no.'),
        you([
          ["If she says no, you'll at least know your options.", true, 'First conditional: a real possibility.'],
          ['If she would say no, you will know your options.', false, 'No would in the if-clause: If she says no ...'],
        ]),
      ]),
      conv('A hypothetical question', [
        npc('What would you do if you could change your job tomorrow?'),
        you([
          ['I would start my own training business.', true, 'A natural second conditional answer.'],
          ['I will start my own training business.', false, 'The question is imaginary, so answer with would.'],
          ['I would started my own training business.', false, 'After would use the base verb: would start.'],
        ]),
        npc('Interesting! And what if it failed?'),
        you([
          ["If it failed, I'd look for a job in a similar company.", true, 'Past simple in the if-clause and would in the result.'],
          ["If it fails, I'd look for a job.", false, 'The situation is imaginary, so use failed.'],
        ]),
      ]),
      mc('Your friend says: "I might fail my driving test." What is the best encouraging reply?', "If you practise every day, you'll probably pass.", ["If you would practise every day, you'll probably pass.", "If you practised every day, you'll probably pass.", "If you will practise every day, you pass."]),
      cz("If I ___ the lottery, I'd buy a farm.", 'won', ['win', 'would win']),
      ex.synonymMatch([['unless', 'if ... not'], ['as long as', 'only if'], ['imaginary', 'not real'], ['relocate', 'move to a new place']], ['although']),
    ]),
  ]
);

// ------------------------------------------------------------------ U3 modals of obligation and advice

const u3 = unit(
  {
    title: 'Must, have to and should: obligation and advice',
    description: 'Talk about rules, necessity and advice, and say what is not allowed or not necessary.',
    objectives: ['Use must, have to, should and ought to', 'Say the difference between mustn\'t and don\'t have to', 'Give polite advice and warnings'],
    kind: 'core',
    goalTags: ['everyday', 'work'],
  },
  [
    lesson({ title: 'Rules and necessity', objectives: ['Use must and have to', 'Use mustn\'t and don\'t have to', 'Talk about rules at work'], skill: 'grammar', words: ['obligation', 'compulsory'] }, [
      note(
        'Obligation and prohibition',
        '**must / have to** = it is necessary.\n- You must wear a helmet. (the speaker or the rule says so)\n- I have to work on Saturday. (an outside rule or situation)\n\nIn the past we use **had to**: I had to wait for an hour.\n\n**mustn\'t** = it is forbidden: You mustn\'t use your phone here.\n\n**don\'t have to** = it is not necessary (but it is allowed): You don\'t have to wear a tie.\n\n**needn\'t** has a similar meaning to don\'t have to.\n\nThese two have very different meanings, so take care!'
      ),
      mc('There is a "No Smoking" sign. You ...', "mustn't smoke here.", ["don't have to smoke here.", "needn't smoke here.", 'might not smoke here.']),
      mc('Your company says shirts are optional on Fridays. You ...', "don't have to wear a formal shirt.", ["mustn't wear a formal shirt.", 'must wear a formal shirt.', 'should not wear a shirt.']),
      cz('Visitors ___ report to reception when they arrive.', 'have to', ['has to', 'having to']),
      cz('Yesterday I ___ stay late to finish the report.', 'had to', ['have to', 'must']),
      cz('You ___ park here. It is a fire exit.', "mustn't", ["don't have to", "haven't to"]),
      cz("She doesn't ___ come in on Saturday; it's optional.", 'have to', ['must', 'has to']),
      pc('Employees ___ wear safety shoes on the factory floor.', 'must', ['mustn\'t', 'needn\'t']),
      err('She must to leave early today.', 2, "Delete 'to'", 'After must we use the base verb with no to: She must leave early.'),
      err('You don\'t must touch the machine.', 1, "mustn't", "Use mustn't for a prohibition. Do not use don't with must."),
      err('He has to went to the bank.', 3, 'go', 'After has to we use the base verb: go.'),
      order("You don't have to book in advance.", ['mustn\'t']),
      order('Passengers must show their boarding pass.', ['to', 'mustn\'t']),
    ]),
    lesson({ title: 'Advice and recommendations', objectives: ['Use should, ought to and had better', 'Soften advice', 'Choose the right strength'], skill: 'grammar' }, [
      note(
        'Giving advice',
        '**should / shouldn\'t** = good advice: You should see a doctor.\n\n**ought to** = similar, a little more formal: You ought to apologise.\n\n**had better** = strong advice with a warning: You\'d better leave now, or you will miss the train. (Form: had better + base verb; it refers to now or the future.)\n\n**Why don\'t you ...? / You could ...** = suggestions: Why don\'t you ask your manager? You could try again tomorrow.\n\nTo sound polite, add **I think** or **maybe**: I think you should wait for a reply.'
      ),
      cz('You look tired. You ___ get some rest.', 'should', ['must to', 'would to']),
      cz('You ___ better check the contract before you sign it.', 'had', ['would', 'should']),
      mc('Which is the strongest advice?', "You'd better apologise today.", ['You could apologise.', 'You might apologise.', 'Why not apologise?']),
      mc('A friend has a toothache. Which advice is natural?', 'You ought to see a dentist.', ['You ought see a dentist.', 'You should to see a dentist.', 'You had better to see a dentist.']),
      tt('You do not save enough. (advice)', 'present_simple', 'present_simple', 'Rewrite as advice with should.', ['You should save more.', 'You should save more money.', 'You should save enough.'], undefined, 'should + base verb.'),
      err('You shouldn\'t to drive in this weather.', 2, "Delete 'to'", 'After should/shouldn\'t use the base verb with no to.'),
      err('You had better to call the bank today.', 3, "Delete 'to'", 'had better + base verb, with no to.'),
      order('I think you should ask for a receipt.', ['to', 'must']),
      order("You'd better not tell anyone yet.", ['to']),
      ex.synonymMatch([['should', 'ought to'], ['advice', 'recommendation'], ['compulsory', 'required'], ['forbidden', 'not allowed']], ['optional']),
      ex.typeAnswer('Complete with one word: "You ___ better take an umbrella; it looks like rain."', ['had', "'d"]),
    ]),
    lesson({ title: 'Listening and reading: workplace rules', objectives: ['Understand rules and advice in context', 'Read a company notice', 'Dictate sentences with modals'], skill: 'listening' }, [
      ex.listening(
        [
          line('Manager', "Welcome to the team, Kavya. First, the rules. You must wear your ID badge at all times in the building."),
          line('Kavya', 'Understood. Do I have to wear a suit?'),
          line('Manager', "No, you don't have to. Smart casual is fine. But you mustn't wear shorts when clients are visiting."),
          line('Kavya', 'And what about working from home?'),
          line('Manager', "You can work from home on Wednesdays. You should tell your team the day before, and you ought to be online by nine."),
        ],
        [
          q('What must Kavya always wear?', 'An ID badge', ['A suit', 'Smart shoes', 'A uniform']),
          q('What is true about clothes?', 'She can wear smart casual clothes.', ['She must wear a suit.', 'She can wear shorts for clients.', 'She must wear a uniform.']),
          q('When can she work from home?', 'On Wednesdays', ['Every day', 'On Fridays', 'Never']),
        ]
      ),
      dict('Visitors must sign in at reception.'),
      dict("You don't have to bring your laptop to the meeting.", ['You do not have to bring your laptop to the meeting.']),
      dict('You should back up your files every week.'),
      ex.reading('Office notice: new security rules', 'From Monday 3 March, all staff must carry an access card. Visitors have to register at reception and wear a visitor badge. You mustn\'t let anyone follow you through the security doors; ask them to use their own card. If you lose your card, you should report it to the Security Office at once. There is a charge of five pounds for a replacement. Staff who work from home do not have to collect a card until they next visit the office. Thank you for helping us keep the building safe.', [
        q('What must staff do from 3 March?', 'Carry an access card', ['Work from home', 'Pay five pounds', 'Register at reception']),
        q('What should you do if you lose your card?', 'Report it to the Security Office', ['Pay a fine', 'Ask a visitor for help', 'Wait until Monday']),
        q('Who does not need a card yet?', 'People who work from home', ['Visitors', 'New staff', 'Security staff']),
      ]),
      mc('"You mustn\'t let anyone follow you" means ...', 'It is not allowed.', ['It is not necessary.', 'It is a good idea.', 'It is possible.']),
      cz('Staff ___ collect a card until they next visit the office.', "don't have to", ["mustn't", 'must']),
    ]),
    lesson({ title: 'Speaking: rules, advice and warnings', objectives: ['Explain rules clearly', 'Ask for and give advice', 'Say contractions naturally'], skill: 'speaking' }, [
      say("You mustn't use your phone during the exam."),
      say("You don't have to pay now; you can pay on arrival."),
      say("I think you should speak to the customer today."),
      say('What do I have to do to apply?'),
      conv('At a gym reception', [
        npc('Welcome! Before you start, you have to complete this form.'),
        you([
          ['Of course. Do I have to pay today, or can I pay later?', true, 'Natural and polite: Do I have to ...?'],
          ['Of course. Must I to pay today?', false, 'After must we do not use to, and Do I have to ... is more natural.'],
          ['Of course. Am I have to pay today?', false, 'Questions with have to use do/does: Do I have to ...?'],
        ]),
        npc("You don't have to pay today. But you must bring a towel to every session."),
        you([
          ["Thank you. And should I book classes in advance?", true, 'Good: should for advice and recommendation.'],
          ['Thank you. And I should to book classes in advance?', false, 'After should we do not use to.'],
        ]),
      ]),
      conv('Advice for a new colleague', [
        npc("I'm new here and I feel nervous about my first presentation."),
        you([
          ["You should practise it out loud. And you'd better arrive early to test the equipment.", true, 'Should for advice, had better for a stronger recommendation.'],
          ['You should to practise out loud.', false, 'No to after should.'],
          ["You don't should be nervous.", false, "The negative is shouldn't: You shouldn't be nervous."],
        ]),
        npc('Thanks. Do I have to use the company template?'),
        you([
          ["Yes, you have to use it. It's company policy.", true, 'Have to for an outside rule.'],
          ['Yes, you must to use it.', false, 'No to after must.'],
        ]),
      ]),
      ex.antonymMatch([['compulsory', 'optional'], ['forbidden', 'permitted'], ['necessary', 'unnecessary'], ['strict', 'flexible']], ['formal']),
    ]),
  ]
);

// ------------------------------------------------------------------ U4 passive voice

const u4 = unit(
  {
    title: 'The passive: how things are done',
    description: 'Describe processes, report news and write formally by focusing on the action rather than the person.',
    objectives: ['Form the passive in common tenses', 'Decide when to use the passive and when to include by', 'Describe a process'],
    kind: 'core',
    goalTags: ['everyday', 'work', 'exam'],
  },
  [
    lesson({ title: 'Forming the passive', objectives: ['Use be + past participle', 'Change active sentences into passive', 'Use passive in the present, past, perfect and future'], skill: 'grammar', words: ['process', 'produce', 'deliver'] }, [
      note(
        'The passive',
        '**Form:** subject + be + past participle. The tense is shown by the verb **be**.\n\n- Present simple: Tea **is grown** in Assam.\n- Past simple: The bridge **was built** in 1998.\n- Present perfect: The package **has been delivered**.\n- Will: The results **will be announced** on Friday.\n- Modal: Passwords **must be changed** every month.\n\nThe object of the active sentence becomes the subject of the passive sentence: *Workers pick the tea* becomes *The tea is picked by workers.*\n\nWe add **by + agent** only when it is important or surprising: *Hamlet was written by Shakespeare.*'
      ),
      cz('Rice ___ in many parts of India.', 'is grown', ['grows', 'is growing']),
      cz('This airport ___ in 2012.', 'was opened', ['opened', 'has opened']),
      cz('Your order has already ___ shipped.', 'been', ['be', 'being']),
      cz('The new policy ___ next week.', 'will be announced', ['will announce', 'is announce']),
      mc('Which sentence is correct?', 'The invoices were sent yesterday.', ['The invoices sent yesterday.', 'The invoices were send yesterday.', 'The invoices was sent yesterday.']),
      tt('The company builds the cars in Chennai.', 'present_simple', 'present_simple', 'Rewrite in the passive.', ['The cars are built in Chennai by the company.', 'The cars are built in Chennai.'], undefined, 'The object (the cars) becomes the subject: are built.'),
      tt('They cancelled the flight.', 'past_simple', 'past_simple', 'Rewrite in the passive without by.', ['The flight was cancelled.']),
      tt('Someone has stolen my bike.', 'present_perfect', 'present_perfect', 'Rewrite in the passive.', ['My bike has been stolen.']),
      err('The windows were clean yesterday.', 3, 'cleaned', 'Use the past participle after was/were: cleaned.'),
      err('English is speak in many countries.', 2, 'spoken', 'The passive needs the past participle: spoken.'),
      order('The report has been sent to all managers.', ['was', 'sending']),
      order('Meals are served between seven and ten.', ['serve']),
    ]),
    lesson({ title: 'When do we use the passive?', objectives: ['Choose active or passive', 'Use by correctly', 'Recognise formal passive style'], skill: 'grammar' }, [
      note(
        'Choosing the passive',
        'We use the passive when:\n- we do not know who did the action: *My wallet was stolen.*\n- who did it is not important: *The office is cleaned every night.*\n- we want to focus on the result or process: *The documents will be checked first.*\n- we want a formal, impersonal style: *Applications must be submitted by 30 June.*\n\nUse the **active** when the person doing the action matters: *Our team designed the app.*\n\nAvoid long passive sentences when a simple active one is clearer.'
      ),
      mc('Which sentence sounds best on a notice?', 'Shoes must be removed before entering.', ['We must remove shoes before entering.', 'Someone must remove shoes before entering.', 'Removing shoes must you.']),
      mc('Why is the passive used? "The road was closed because of flooding."', 'The person who closed it is not important.', ['The speaker is the person who closed it.', 'The road closed itself.', 'The sentence is in the future.']),
      cz('Smoking ___ in this building.', 'is not allowed', ['not allow', 'does not allowed']),
      cz('My laptop ___ at the airport last week.', 'was stolen', ['has stolen', 'stole']),
      pc('The novel was written ___ Arundhati Roy.', 'by', ['from', 'with']),
      pc('The concert has been cancelled ___ the bad weather.', 'because of', ['by', 'for']),
      tt('Customers can return goods within 14 days.', 'present_simple', 'present_simple', 'Rewrite in the passive.', ['Goods can be returned within 14 days.', 'Goods can be returned within 14 days by customers.']),
      tt('Somebody must check the figures before Friday.', 'present_simple', 'present_simple', 'Rewrite in the passive.', ['The figures must be checked before Friday.']),
      err('The meeting was been postponed.', 3, "Delete 'been'", 'Use only one form of be: The meeting was postponed.'),
      err('A new bridge is building near my house.', 4, 'being built', 'The passive continuous is is being built.'),
      order('The winners will be told by email.', ['tell', 'are']),
      ex.typeAnswer('Complete: "The parcel ___ (deliver) yesterday morning." (passive)', ['was delivered']),
    ]),
    lesson({ title: 'Listening and reading: how is it made?', objectives: ['Follow a description of a process', 'Understand a factory report', 'Write passive sentences from dictation'], skill: 'reading' }, [
      ex.reading('From leaf to cup', 'Darjeeling tea is grown in the hills of West Bengal, at heights of up to 2,000 metres. The leaves are picked by hand, usually in the early morning. Then they are carried to the factory, where they are spread out and left to dry for several hours. Next, the leaves are rolled and left to oxidise, which gives the tea its flavour and colour. Finally, the tea is heated, sorted by size and packed. It is then exported to more than forty countries. Because the work is done carefully, Darjeeling is sometimes called the champagne of teas.', [
        q('When are the leaves usually picked?', 'In the early morning', ['At night', 'After oxidation', 'In the factory']),
        q('What gives the tea its flavour and colour?', 'Oxidising the rolled leaves', ['Heating and packing', 'Picking by hand', 'Drying in the sun']),
        q('What happens last in the process?', 'The tea is sorted and packed.', ['The leaves are picked.', 'The leaves are rolled.', 'The tea is grown.']),
      ]),
      ex.listening(
        [
          line('Guide', 'Welcome to the printing works. Newspapers are printed here every night. The first pages are checked at ten, and the printing machines are started at midnight.'),
          line('Guide', 'About eighty thousand copies are produced each night. They are packed into bundles and loaded onto vans. By four in the morning, the papers have been delivered to shops across the city.'),
        ],
        [
          q('When are the printing machines started?', 'At midnight', ['At ten', 'At four', 'At dawn']),
          q('How many copies are produced each night?', 'About 80,000', ['About 8,000', 'About 800,000', 'About 18,000']),
          q('What has happened by four in the morning?', 'The papers have been delivered.', ['The papers have been checked.', 'The machines have been stopped.', 'The vans have been loaded.']),
        ]
      ),
      dict('The goods are packed and sent the same day.'),
      dict('Your application has been received.'),
      dict('The match was cancelled because of the rain.'),
      mc('"The leaves are rolled and left to oxidise." Who rolls the leaves?', 'It is not stated and not important.', ['The guide', 'The reader', 'The tea itself']),
      cz('Darjeeling tea ___ to more than forty countries.', 'is exported', ['exports', 'is exporting']),
    ]),
    lesson({ title: 'Speaking: describing a process and reporting problems', objectives: ['Describe a process with the passive', 'Report a problem formally', 'Use sequencing words'], skill: 'speaking' }, [
      say('First, the form is filled in and signed.'),
      say('Your documents will be checked within two working days.'),
      say("My order hasn't been delivered, and nobody has told me why."),
      say('Cars are assembled in this factory and then exported abroad.'),
      conv('At a parcel counter', [
        npc('Good afternoon. How can I help you?'),
        you([
          ['My parcel was sent two weeks ago, but it has not been delivered yet.', true, 'Correct passive forms: was sent, has not been delivered.'],
          ['My parcel sent two weeks ago, but it did not deliver yet.', false, 'Use the passive: was sent ... has not been delivered.'],
          ['I sent my parcel was two weeks ago.', false, 'Word order: My parcel was sent two weeks ago.'],
        ]),
        npc("I'll check the system. It says the parcel was returned to the sender because the address was incomplete."),
        you([
          ['I see. Can it be sent again if I give you the full address?', true, 'Modal passive: can be sent.'],
          ['I see. Can it send again?', false, 'Say: Can it be sent again?'],
        ]),
      ]),
      conv('Explaining how a product is made', [
        npc('Can you tell me how your bags are made?'),
        you([
          ['The fabric is cut by machine, and then every bag is stitched by hand.', true, 'Good use of the present simple passive.'],
          ['The fabric cuts by machine, and then every bag stitches by hand.', false, 'Use is cut and is stitched: the fabric does not cut itself.'],
          ['We are cut the fabric by machine.', false, 'Choose active (We cut the fabric) or passive (The fabric is cut).'],
        ]),
        npc('And where are they sold?'),
        you([
          ['They are sold online and in forty shops across the country.', true, 'Correct passive: are sold.'],
          ['They sell online and in forty shops.', false, 'The bags do not sell anything. Use the passive: They are sold ...'],
        ]),
      ]),
      ex.synonymMatch([['produce', 'make'], ['deliver', 'bring to someone'], ['process', 'series of steps'], ['export', 'sell to other countries']], ['borrow']),
    ]),
  ]
);

// ------------------------------------------------------------------ U5 relative clauses

const u5 = unit(
  {
    title: 'Who, which and where: relative clauses',
    description: 'Add information to nouns, define people and things, and join short sentences smoothly.',
    objectives: ['Use who, which, that, where and whose', 'Tell defining from non-defining clauses', 'Leave out the relative pronoun when you can'],
    kind: 'core',
    goalTags: ['everyday', 'exam'],
  },
  [
    lesson({ title: 'Defining relative clauses', objectives: ['Choose who, which, that, where, whose', 'Join two sentences', 'Leave out the pronoun'], skill: 'grammar', words: ['colleague', 'neighbour'] }, [
      note(
        'Defining relative clauses',
        'A relative clause tells us **which** person or thing we mean.\n\n- **who / that** = people: The woman **who** called you is my manager.\n- **which / that** = things: The app **which** I downloaded is free.\n- **where** = places: This is the café **where** we met.\n- **whose** = belongs to: He is the man **whose** car was stolen.\n\nWhen the pronoun is the **object** of the clause, you can leave it out: The book (that) I bought was expensive.\n\nYou cannot leave out the pronoun when it is the subject: The man **who** lives next door is a doctor.\n\nDo not add a second pronoun (we do not say "The man who he lives next door").'
      ),
      cz('The colleague ___ sits next to me speaks four languages.', 'who', ['which', 'whose']),
      cz('This is the restaurant ___ we celebrated our anniversary.', 'where', ['who', 'which']),
      cz('She is the engineer ___ team won the award.', 'whose', ['who', 'where']),
      cz('I lost the umbrella ___ you gave me.', 'that', ['who', 'whose']),
      mc('Which sentence is correct?', 'The film we watched was brilliant.', ['The film we watched it was brilliant.', 'The film what we watched was brilliant.', 'The film who we watched was brilliant.']),
      mc('In which sentence can you leave out the pronoun?', 'The phone (that) I bought is great.', ['The man (who) lives next door is a doctor.', 'The company (which) employs 500 people is near here.', 'The woman (who) answered the phone was polite.']),
      tt('I met a man. He works at the airport.', 'present_simple', 'present_simple', 'Join the sentences with who.', ['I met a man who works at the airport.']),
      tt('This is the hotel. We stayed there last year.', 'past_simple', 'past_simple', 'Join the sentences with where.', ['This is the hotel where we stayed last year.']),
      err('The man who he lives upstairs is very noisy.', 3, "Delete 'he'", 'Do not repeat the subject: The man who lives upstairs ...'),
      err('She is the manager which approved my leave.', 4, 'who', 'Use who (or that) for people.'),
      order('That is the shop where I bought my laptop.', ['who']),
      order('The teacher whose class I joined is very patient.', ['who', 'which']),
    ]),
    lesson({ title: 'Non-defining clauses and extra information', objectives: ['Use commas with extra information', 'Use which for a whole idea', 'Avoid that in non-defining clauses'], skill: 'grammar' }, [
      note(
        'Non-defining relative clauses',
        'A **non-defining** clause adds extra information. We already know which person or thing. It goes between **commas**, and we cannot use *that*.\n\n- My brother, **who** lives in Dubai, is an accountant.\n- Mumbai, **which** is the financial capital of India, is very crowded.\n- The hotel, **where** we stayed last year, has closed.\n\nCompare:\n- My sister who lives in Pune is a nurse. (I have more than one sister.)\n- My sister, who lives in Pune, is a nurse. (I have only one sister.)\n\n**which** can refer to a whole sentence: The train was late, **which** made me miss the meeting.'
      ),
      cz('My manager, ___ is from Kolkata, speaks fluent Bengali.', 'who', ['that', 'which']),
      cz('The Eiffel Tower, ___ was completed in 1889, attracts millions of visitors.', 'which', ['that', 'who']),
      cz('The flight was delayed for five hours, ___ made everyone angry.', 'which', ['who', 'what']),
      mc('Which sentence is punctuated correctly?', 'Our office, which is on the tenth floor, has a great view.', ['Our office which is on the tenth floor, has a great view.', 'Our office, that is on the tenth floor, has a great view.', 'Our office, which is on the tenth floor has a great view.']),
      mc('"My brother, who lives in Delhi, is a lawyer." This means ...', 'I have one brother.', ['I have several brothers.', 'My brother lives in Delhi and Dubai.', 'I am a lawyer.']),
      tt('Anita is a doctor. She works at the city hospital.', 'present_simple', 'present_simple', 'Join the sentences with who, using commas.', ['Anita, who works at the city hospital, is a doctor.', 'Anita is a doctor, who works at the city hospital.'], undefined, 'Extra information goes between commas.'),
      err('Chennai that is my hometown has great food.', 1, 'which', 'Use commas and which: Chennai, which is my hometown, has great food.'),
      err('My laptop, that I bought last year, has stopped working.', 2, 'which', 'We cannot use that in a non-defining clause. Use which.'),
      order('The conference, which was held in Goa, lasted three days.', ['that']),
      ex.synonymMatch([['colleague', 'co-worker'], ['neighbour', 'person next door'], ['attract', 'draw'], ['crowded', 'full of people']], ['empty']),
      ex.typeAnswer('Complete with a relative pronoun: "The woman ___ car was stolen called the police."', ['whose']),
    ]),
    lesson({ title: 'Listening and reading: describing people and places', objectives: ['Identify people from descriptions', 'Understand a travel text', 'Write relative clauses from dictation'], skill: 'reading' }, [
      ex.reading('A city that never sleeps', 'Kolkata, which was the capital of British India until 1911, is a city where old and new live side by side. It is home to the Victoria Memorial, which is one of the most visited monuments in the country. Visitors who enjoy food should try the street stalls where vendors sell rolls, puchka and sweets. People who live in the city are proud of their literary tradition: Rabindranath Tagore, whose poems are known across the world, was born here. The best time to visit is winter, when the weather is cool and dry.', [
        q('What is Victoria Memorial?', 'One of the most visited monuments in India', ['A food stall', 'A poet', 'A railway station']),
        q('Who was born in Kolkata?', 'Rabindranath Tagore', ['The vendors', 'A British governor', 'A famous cook']),
        q('When is the best time to visit?', 'In winter', ['In summer', 'During the monsoon', 'In spring']),
      ]),
      ex.listening(
        [
          line('Ravi', "I'm looking for the man who was sitting at reception this morning. He promised to send me a brochure."),
          line('Clerk', "Oh, you mean Mr Alvarez, who is the sales manager? He's in a meeting, which should finish at three."),
          line('Ravi', 'Could you give him this card, please? It has the number that he can reach me on.'),
          line('Clerk', "Of course. And if you'd like to wait, there is a café on the corner where you can get a coffee."),
        ],
        [
          q('Who is Ravi looking for?', 'The sales manager', ['A café owner', 'A receptionist', 'A driver']),
          q('When should the meeting finish?', 'At three', ['At noon', 'At five', 'At ten']),
          q('What is on the corner?', 'A café', ['A bank', 'A hotel', 'A shop']),
        ]
      ),
      dict("That's the shop where I bought my phone."),
      dict('The man whose car was stolen called the police.'),
      dict('My sister, who lives in Hyderabad, is visiting us.'),
      cz('Tagore, ___ poems are known across the world, was born in Kolkata.', 'whose', ['who', 'which']),
      mc('"Visitors who enjoy food should try the street stalls." Who should try them?', 'Only visitors who like food', ['All visitors', 'Only local people', 'Only vendors']),
    ]),
    lesson({ title: 'Speaking: describing and identifying', objectives: ['Describe people, things and places', 'Ask about something you cannot name', 'Link ideas with relative clauses'], skill: 'speaking' }, [
      say('The man who is wearing the blue jacket is our new director.'),
      say("It's a tool that helps you plan your week."),
      say('I work for a company which makes medical equipment.'),
      say('Could you recommend a restaurant where we can talk quietly?'),
      conv('Asking for a thing you cannot name', [
        npc('Sorry, what are you looking for?'),
        you([
          ["It's the thing that you use to connect a laptop to a projector.", true, 'A good way to describe an object when you do not know its name.'],
          ["It's the thing what you use to connect a laptop to a projector.", false, 'Use that (or which), not what.'],
          ['It is thing for connect laptop.', false, 'Try a full relative clause: ... that you use to connect ...'],
        ]),
        npc('Oh, you mean an HDMI cable. I think there is one in the cupboard where we keep the cables.'),
        you([
          ["That's it. Thank you. Is the person who looks after the cupboard here today?", true, 'Neat use of who.'],
          ['That is it. Thank you. The person which looks after it is here?', false, 'Use who for people.'],
        ]),
      ]),
      conv('Recommending a hotel', [
        npc('We want a hotel that is close to the station. Do you know one?'),
        you([
          ['Yes, the Orchid, which has a great breakfast, is two minutes from the station.', true, 'Extra information between commas with which.'],
          ['Yes, the Orchid that has a great breakfast, is two minutes from the station.', false, 'Use which with commas for extra information.'],
        ]),
        npc('Perfect. Is it the one where the film crew stayed?'),
        you([
          ["That's right. It's the hotel where they stayed last month.", true, 'Where for places.'],
          ["That's right. It's the hotel who they stayed last month.", false, 'Use where for a place.'],
        ]),
      ]),
    ]),
  ]
);

// ------------------------------------------------------------------ U6 reported speech

const u6 = unit(
  {
    title: 'He said that ...: reported speech',
    description: 'Report what people said, asked and told you, with the right tense and word changes.',
    objectives: ['Move the tense back in reported statements', 'Report questions and requests', 'Change pronouns and time words'],
    kind: 'core',
    goalTags: ['everyday', 'work', 'exam'],
  },
  [
    lesson({ title: 'Reporting statements', objectives: ['Backshift the tense', 'Use say and tell correctly', 'Change time and place words'], skill: 'grammar', words: ['mention', 'announce'] }, [
      note(
        'Reported statements',
        'When we report what someone said, the tense usually moves one step back.\n\n- am / is / are -> was / were\n- present simple -> past simple: "I work here." -> She said she **worked** there.\n- present continuous -> past continuous\n- present perfect / past simple -> past perfect: "I have finished." -> He said he **had finished**.\n- will -> would, can -> could\n\nPronouns and time words change too: **today -> that day**, **tomorrow -> the next day**, **yesterday -> the day before**, **now -> then**, **here -> there**.\n\n**say** + no person: He said that he was busy. **tell** + person: He told me that he was busy.\n\nIf the situation is still true, the tense need not change: She said she lives in Pune.'
      ),
      cz('"I am tired," said Rina. -> Rina said she ___ tired.', 'was', ['is', 'has been']),
      cz('"We will call you," they said. -> They said they ___ call me.', 'would', ['will', 'could']),
      cz('"I have finished the report." -> He said he ___ the report.', 'had finished', ['has finished', 'finished']),
      mc('Which sentence is correct?', 'She told me that she was leaving.', ['She told that she was leaving.', 'She said me that she was leaving.', 'She told to me that she was leaving.'], 'Use tell + person, or say without a person.'),
      pc('"I\'ll see you tomorrow." -> He said he would see me ___.', 'the next day', ['tomorrow', 'yesterday']),
      tt('"I work in a bank," said Dev.', 'present_simple', 'past_simple', 'Report what Dev said.', ['Dev said he worked in a bank.', 'Dev said that he worked in a bank.']),
      tt('"We are moving to Delhi," they said.', 'present_continuous', 'past_continuous', 'Report what they said.', ['They said they were moving to Delhi.', 'They said that they were moving to Delhi.']),
      tt('"I can help you," said Maya.', 'present_simple', 'past_simple', 'Report what Maya said.', ['Maya said she could help me.', 'Maya said that she could help me.']),
      err('She said me that the train was late.', 1, 'told', 'Say is not followed by a person. Use told me or said that.'),
      err('He said he will come later.', 3, 'would', 'Move will back to would in reported speech.'),
      order('The manager told us that the office would close early.', ['said', 'will']),
      order('She said that she had already paid the bill.', ['told', 'has']),
    ]),
    lesson({ title: 'Reporting questions and requests', objectives: ['Report yes/no and wh- questions', 'Report orders and requests', 'Use ask, tell and suggest'], skill: 'grammar' }, [
      note(
        'Questions, orders and requests',
        '**Questions:** no question word order and no question mark. Use **if / whether** for yes/no questions.\n- "Do you like it?" -> She asked **if** I liked it.\n- "Where do you live?" -> He asked me **where I lived**.\n\n**Orders and requests:** ask / tell + person + (not) to + base verb.\n- "Please sit down." -> She asked me **to sit down**.\n- "Don\'t touch it!" -> He told us **not to touch** it.\n\n**Advice and suggestions:** He advised me to see a doctor. She suggested going by train.'
      ),
      cz('"Are you ready?" -> He asked me ___ I was ready.', 'if', ['that', 'what']),
      cz('"Where do you work?" -> She asked me where I ___.', 'worked', ['do work', 'work']),
      cz('"Please close the window." -> He asked me ___ the window.', 'to close', ['closing', 'close']),
      mc('Which sentence is correct?', 'She asked me what time the meeting started.', ['She asked me what time did the meeting start.', 'She asked me what time the meeting starts?', 'She asked me what time started the meeting.']),
      mc('"Don\'t park here." -> The guard told us ...', 'not to park there.', ['to not park here.', "don't park there.", 'that not park there.']),
      tt('"Do you speak French?" she asked me.', 'present_simple', 'past_simple', 'Report the question.', ['She asked me if I spoke French.', 'She asked me whether I spoke French.']),
      tt('"What is your name?" he asked.', 'present_simple', 'past_simple', 'Report the question.', ['He asked me what my name was.', 'He asked what my name was.']),
      tt('"Send me the file, please," said Kiran.', 'present_simple', 'past_simple', 'Report the request with asked.', ['Kiran asked me to send him the file.', 'Kiran asked me to send her the file.']),
      err('He asked me where did I live.', 4, "Delete 'did'", 'In reported questions use normal word order: where I lived.'),
      err('She asked if could I help her.', 3, 'I could', 'Use statement order: if I could help her.'),
      order('He asked me whether I had booked a table.', ['did', 'have']),
      order('The nurse told him not to eat anything.', ['to not']),
    ]),
    lesson({ title: 'Listening and reading: who said what?', objectives: ['Follow reported messages', 'Understand a news report', 'Dictate reported sentences'], skill: 'listening' }, [
      ex.listening(
        [
          line('Receptionist', 'Hello, Ms Shah. Your assistant called this morning. He said that the client had moved the meeting to Thursday.'),
          line('Ms Shah', 'Thursday? Did he say what time?'),
          line('Receptionist', "Yes, he said it would start at ten. He also asked if you could bring the contract, and he told me not to forget the price list."),
          line('Ms Shah', "Thank you. Could you tell him I'll be there?"),
        ],
        [
          q('What did the assistant report?', 'The meeting had been moved to Thursday.', ['The meeting was cancelled.', 'The contract was lost.', 'The client was late.']),
          q('What time will the meeting start?', 'At ten', ['At nine', 'At noon', 'At three']),
          q('What did the assistant ask Ms Shah to bring?', 'The contract and price list', ['The client', 'A laptop', 'A report']),
        ]
      ),
      ex.reading('Mayor announces new bus lanes', 'The mayor announced yesterday that the city would build twelve kilometres of bus lanes by next summer. She said that the project had been planned for two years and that the council had already approved the budget. A reporter asked whether car drivers would be affected, and the mayor replied that they would have a little less road space but shorter journeys overall. She also told residents not to worry about noise, because the work would be done at night. A spokesperson for local shops said that traders hoped customers would still be able to park nearby.', [
        q('What did the mayor announce?', 'New bus lanes would be built.', ['A new airport would open.', 'Car parks would close.', 'Bus fares would rise.']),
        q('What did she tell residents?', 'Not to worry about noise', ['To use their cars', 'To move house', 'To pay more tax']),
        q('What do local traders hope?', 'Customers can still park nearby.', ['The project will stop.', 'There will be more buses.', 'Roads will be wider.']),
      ]),
      dict('He said that he had missed the train.'),
      dict('She asked me if I could help her.'),
      dict('They told us not to wait.'),
      cz('The mayor said the council ___ already approved the budget.', 'had', ['has', 'will']),
      mc('"A reporter asked whether car drivers would be affected." The original question was ...', '"Will car drivers be affected?"', ['"Would car drivers affect?"', '"Are car drivers affecting?"', '"Did car drivers affect?"']),
    ]),
    lesson({ title: 'Speaking: passing on messages', objectives: ['Report what someone said', 'Pass on a phone message', 'Ask reported questions politely'], skill: 'speaking' }, [
      say('She said that she would be late for the meeting.'),
      say('He asked me if I could send him the invoice.'),
      say('The manager told us not to share the password.'),
      say('I wanted to know whether the shop was open on Sundays.'),
      conv('Taking a phone message', [
        npc("Hello, is Mr Iyer there? It's Julia from Brightline."),
        you([
          ["I'm sorry, he's in a meeting. Can I take a message?", true, 'Polite and clear.'],
          ["He isn't here. You tell me what you want.", false, 'Too abrupt for a business call. Offer to take a message politely.'],
        ]),
        npc('Yes, please tell him that the samples will arrive on Friday, and ask him to confirm the address.'),
        you([
          ["Of course. I'll tell him that the samples will arrive on Friday and ask him to confirm the address.", true, 'Good: the message passed on directly.'],
          ['Of course. I will say him the samples arrive on Friday.', false, 'Use tell + person, or say + that.'],
        ]),
      ]),
      conv('Reporting a meeting to your team', [
        npc('So, what did the client say about the delay?'),
        you([
          ['She said that she understood, but she asked us to finish by the end of the month.', true, 'Backshift: understood. Asked + person + to + verb.'],
          ['She said me that she understands, but she asks us finish by the end of the month.', false, 'Use said that, and ask someone to do something.'],
          ['She said she will understand, but she asked finish by the end of month.', false, 'Check the tense and the structure ask + person + to.'],
        ]),
        npc('And did she ask about the price?'),
        you([
          ['Yes, she asked if we could keep the original price.', true, 'Reported yes/no question with if.'],
          ['Yes, she asked could we keep the original price?', false, 'Use if/whether, and no question order.'],
        ]),
      ]),
      ex.synonymMatch([['announce', 'say publicly'], ['mention', 'refer to briefly'], ['reply', 'answer'], ['advise', 'recommend']], ['ignore']),
    ]),
  ]
);

// ------------------------------------------------------------------ U7 goal: problem-solving and complaints (everyday)

const u7 = unit(
  {
    title: 'Fixing problems and making complaints',
    description: 'Explain a problem calmly, complain politely in shops, banks and services, and ask for a solution.',
    objectives: ['Describe faulty goods and poor service', 'Make polite complaints and requests', 'Suggest and accept solutions'],
    kind: 'goal',
    goalTags: ['everyday'],
  },
  [
    lesson({ title: 'Problem words and phrases', objectives: ['Learn words for faulty goods and bad service', 'Use useful complaint phrases', 'Choose a polite tone'], skill: 'vocabulary', words: ['faulty', 'refund', 'replacement', 'complaint'] }, [
      ex.synonymMatch([['faulty', 'not working properly'], ['refund', 'money paid back'], ['replacement', 'a new item instead'], ['inconvenience', 'trouble or difficulty']], ['discount']),
      ex.synonymMatch([['complaint', 'a statement of dissatisfaction'], ['apologise', 'say sorry'], ['compensation', 'money for a problem'], ['receipt', 'proof of payment']], ['guarantee']),
      cz('The washing machine stopped working after a week. It is clearly ___.', 'faulty', ['fluent', 'fragile']),
      cz('I would like a ___, please. I paid on Monday and the product has not arrived.', 'refund', ['reduction', 'review']),
      cz('Could you send a ___ for the damaged cup?', 'replacement', ['reservation', 'receipt']),
      mc('Which is the most polite way to start a complaint?', "I'm afraid there's a problem with my order.", ['Your service is terrible!', 'You must fix this now.', 'This is your fault.']),
      mc('A waiter brings the wrong dish. What can you say?', "Excuse me, I think there's been a mistake. I ordered the vegetable curry.", ['You are stupid.', 'Take this away.', 'I want to speak to your boss immediately.']),
      pc('I am writing to complain ___ the poor service I received.', 'about', ['for', 'with']),
      pc('The package was damaged ___ delivery.', 'during', ['while', 'since']),
      err('I want that you give me a refund.', 2, 'you to', 'After want we use an object and to: I want you to give me a refund.'),
      err('I am writing to complain for the delay.', 5, 'about', 'We complain about something: I am writing to complain about the delay.'),
      order("I'm afraid the heating isn't working in my room.", ['no']),
      order('Could you please arrange a replacement for me?', ['arranging']),
      ex.typeAnswer('Complete the polite request: "I would be ___ if you could look into this." (one word)', ['grateful', 'thankful']),
    ]),
    lesson({ title: 'Complaining politely in person', objectives: ['Explain what went wrong', 'Ask for a solution', 'Respond to an offer'], skill: 'speaking' }, [
      say("Excuse me, I bought this blender last week, and it doesn't work."),
      say('I would like to exchange it for a different model, please.'),
      say("I'm sorry to bother you, but the room is very noisy."),
      say('Could you tell me when the engineer will arrive?'),
      conv('Returning a faulty phone', [
        npc('Good morning. How can I help you?'),
        you([
          ["Hello. I bought this phone ten days ago, but the battery doesn't last more than an hour.", true, 'Clear, calm and specific.'],
          ['Your phones are rubbish!', false, 'This is rude and gives no information. Explain the problem calmly.'],
          ['This phone is broken. Fix it.', false, 'Too direct. Explain the problem and ask politely.'],
        ]),
        npc("I'm sorry about that. Do you have the receipt?"),
        you([
          ["Yes, here it is. Would it be possible to get a replacement?", true, 'Polite request with a clear outcome.'],
          ['No, I lost it, so give me my money.', false, 'Do not demand. Explain and ask what is possible.'],
        ]),
        npc("We can offer a replacement, but it will take three days. Or I can give you a full refund today."),
        you([
          ["I'd prefer a refund, please. I need a phone today.", true, 'You make your choice and give a reason.'],
          ['Whatever.', false, 'Be clear about what you want.'],
        ]),
      ]),
      conv('A problem in a hotel', [
        npc('Reception, how can I help?'),
        you([
          ["Hello, this is room 304. The air conditioning isn't working, and it's very hot.", true, 'State the room and the problem.'],
          ['Room 304. Hot. Fix.', false, 'Too short and impolite.'],
        ]),
        npc("I'm so sorry. I'll send someone up right away. Would you like to move to another room?"),
        you([
          ["Thank you. If someone can fix it within half an hour, I'll stay. Otherwise, I'd like to move.", true, 'A clear and reasonable condition (first conditional idea).'],
          ["No. I want a free night.", false, 'Asking for compensation too soon sounds aggressive.'],
        ]),
      ]),
      ex.antonymMatch([['polite', 'rude'], ['satisfied', 'dissatisfied'], ['helpful', 'unhelpful'], ['calm', 'furious']], ['polished']),
    ]),
    lesson({ title: 'Listening and reading: customer complaints', objectives: ['Understand a customer complaint call', 'Read a complaint email and reply', 'Write key phrases from dictation'], skill: 'listening' }, [
      ex.listening(
        [
          line('Customer', "Hello, I ordered a sofa three weeks ago. It was supposed to arrive last Friday, but nothing has come."),
          line('Agent', "I'm very sorry. Let me check. Can I have your order number?"),
          line('Customer', "It's 48213."),
          line('Agent', "Thank you. I can see there was a delay at the warehouse. The sofa will be delivered on Wednesday between nine and one."),
          line('Customer', "I'm afraid I'm at work then. Could you deliver it on Saturday instead?"),
          line('Agent', "Certainly. I'll make a note, and I'll add a discount on your next order for the inconvenience."),
        ],
        [
          q('What is the problem?', 'The sofa has not arrived.', ['The sofa is damaged.', 'The sofa is the wrong colour.', 'The customer wants a refund.']),
          q('Why can the customer not accept Wednesday?', 'He or she is at work.', ['The shop is closed.', 'He or she is travelling.', 'The sofa is too big.']),
          q('What will the agent do for the inconvenience?', 'Give a discount on the next order', ['Give a refund', 'Send a free chair', 'Cancel the order']),
        ]
      ),
      ex.reading('A complaint email and a reply', 'Dear Customer Service, I bought a pair of running shoes from your website on 2 May (order 7710). When they arrived, the left sole was already coming off. I have only worn them once, indoors. I would like a replacement or a full refund. I attach photographs and my receipt. I look forward to hearing from you. Regards, Imran Qureshi.\n\nDear Mr Qureshi, thank you for contacting us, and we are sorry about the fault. We have checked your photographs, and we will send a replacement pair free of charge. Please use the label enclosed to return the faulty pair within 14 days. We hope you enjoy your new shoes. Kind regards, Customer Care.', [
        q('What was wrong with the shoes?', 'The sole was coming off.', ['They were too small.', 'They arrived late.', 'They were the wrong colour.']),
        q('What did Mr Qureshi ask for?', 'A replacement or a refund', ['A discount', 'A gift card', 'An apology only']),
        q('What must he do now?', 'Return the faulty shoes within 14 days', ['Send more photographs', 'Pay for postage', 'Phone customer care']),
      ]),
      dict('I would like to speak to someone about my order.'),
      dict('The item arrived damaged, so I am returning it.'),
      dict("I'm afraid there has been a mistake with my bill.", ['I am afraid there has been a mistake with my bill.']),
      mc('"Free of charge" means ...', 'You do not pay.', ['You pay half.', 'You pay later.', 'You pay by card.']),
      cz('Please use the label enclosed to ___ the faulty pair.', 'return', ['retire', 'repeat']),
    ]),
  ]
);

// ------------------------------------------------------------------ U8 goal: presentations and phone calls (work)

const u8 = unit(
  {
    title: 'Presentations and phone calls',
    description: 'Open and close a short presentation, sign-post your talk, and handle business calls clearly.',
    objectives: ['Structure a short presentation with signposting language', 'Start, manage and end a business call', 'Spell and check details on the phone'],
    kind: 'goal',
    goalTags: ['work'],
  },
  [
    lesson({ title: 'Giving a short presentation', objectives: ['Open and close a talk', 'Use signposting phrases', 'Present data in simple language'], skill: 'speaking', words: ['signpost', 'overview', 'figures'] }, [
      note(
        'Signposting your talk',
        'Good presenters tell the audience where they are going.\n\n- **Opening:** Good morning, everyone. Thank you for coming. Today I would like to talk about ...\n- **Outline:** I will start by looking at ... Then I will move on to ... Finally, I will suggest ...\n- **Moving on:** That brings me to my next point. Let us now turn to ...\n- **Data:** As you can see from this chart, sales rose by 12 per cent.\n- **Closing:** To sum up, ... Thank you for listening. I am happy to take any questions.'
      ),
      mc('Which sentence best opens a presentation?', 'Good morning, everyone. Today I would like to talk about our new app.', ['So... um... I think I start now.', 'Okay, you see my slides.', 'Now I finish.']),
      mc('Which phrase moves to the next point?', "That brings me to my next point: costs.", ["That's all, thanks.", 'Sorry, one moment.', 'In my opinion, nothing.']),
      cz('I will ___ by looking at last quarter\'s results.', 'start', ['starting', 'started']),
      cz('As you can ___ from this chart, sales rose by 12 per cent.', 'see', ['saw', 'seen']),
      cz('To ___ up, we need a bigger budget and more staff.', 'sum', ['add', 'turn']),
      pc('Sales have risen ___ 12 per cent since January.', 'by', ['of', 'on']),
      pc('The cost went ___ from five to eight lakh rupees.', 'up', ['out', 'over']),
      say('Good morning, everyone. Thank you for coming.'),
      say('Today I would like to talk about our plan for next year.'),
      say('As you can see from this chart, sales rose by twelve per cent.'),
      say('To sum up, we need more time and a bigger team.'),
      order('That brings me to my final point.', ['last']),
      ex.synonymMatch([['overview', 'general summary'], ['figures', 'numbers and data'], ['rise', 'go up'], ['fall', 'go down']], ['stand']),
    ]),
    lesson({ title: 'Business phone calls', objectives: ['Start and end a call politely', 'Ask someone to repeat or spell', 'Take and pass on messages'], skill: 'speaking', words: ['put through', 'hold'] }, [
      note(
        'Phone language',
        '- **Starting:** Good morning, Delta Systems, Rahul speaking. How can I help you?\n- **Asking who:** May I ask who is calling? / Could I have your name, please?\n- **Connecting:** Please hold. I will put you through to Ms Das.\n- **Not available:** I am afraid she is in a meeting. Can I take a message?\n- **Checking:** Could you spell that, please? Let me read that back to you.\n- **Ending:** Thank you for calling. Have a good day.'
      ),
      cz("I'll ___ you through to the sales department.", 'put', ['push', 'pass']),
      cz("I'm afraid Mr Nair is not available. Can I take a ___?", 'message', ['mission', 'massage']),
      cz('Could you ___ that for me, please? I want to be sure I have the right name.', 'spell', ['say', 'speak']),
      mc('The line is bad and you cannot hear. What do you say?', "I'm sorry, the line is bad. Could you repeat that, please?", ['What? Louder!', 'I cannot talk to you.', 'Speak English.']),
      mc('You want to end a call politely. What do you say?', 'Thank you for calling. Have a good day.', ['Right, bye.', 'Finished.', 'I have no more time for you.']),
      conv('Calling a supplier', [
        npc('Good afternoon, Kumar Packaging, Anita speaking.'),
        you([
          ["Good afternoon. This is Sam Lee from Northwind. Could I speak to Mr Kumar, please?", true, 'Give your name and company, then ask politely.'],
          ['I want Kumar.', false, 'Too abrupt. Introduce yourself first.'],
        ]),
        npc("I'm afraid he's out of the office until Thursday. Can I take a message?"),
        you([
          ["Yes, please. Could you ask him to call me back about the order for 5,000 boxes? My number is 0044 20 7946 0321.", true, 'Clear message with a number.'],
          ['No. I will not call again.', false, 'Not polite and not helpful.'],
        ]),
        npc("Of course. Let me read that back to you: call Sam Lee about the 5,000 boxes."),
        you([
          ["That's right. Thank you for your help.", true, 'Confirm politely.'],
          ["No, no, no, you said it wrong!", false, 'Be polite, and correct details calmly if needed.'],
        ]),
      ]),
      say('Could you spell your surname for me, please?'),
      say("I'm afraid he's in a meeting. Can I take a message?"),
      say("I'm calling about the invoice we sent last week."),
      ex.sentenceOrder(['Could', 'you', 'speak', 'more', 'slowly,', 'please?'], ['fastly']),
      err("I'm calling to ask for informations about prices.", 5, 'information', 'Information is uncountable. Say: some information, or details.'),
    ]),
    lesson({ title: 'Listening and reading: meetings, voicemails and talks', objectives: ['Understand a voicemail', 'Follow a short presentation', 'Check key phone details'], skill: 'listening' }, [
      ex.listening(
        [
          line('Voicemail', "Hello, this is Priya Menon from Orion Travel. I'm calling about your booking for the sales conference in Lisbon. The hotel you chose is now full, so I have reserved the Hotel Aurora instead, which is about ten minutes' walk from the venue. Could you call me back before five o'clock today on 4 4 7 3 9 2 0 1 8 6? Thank you."),
        ],
        [
          q('Why did Priya call?', 'The first hotel is full.', ['The flight was cancelled.', 'The conference moved.', 'The price went up.']),
          q('How far is the new hotel from the venue?', 'About ten minutes on foot', ['An hour by bus', 'Next door', 'Two kilometres']),
          q('What should the listener do?', 'Call back before five today', ['Email tomorrow', 'Cancel the trip', 'Pay in cash']),
        ]
      ),
      ex.listening(
        [
          line('Presenter', "Good morning, everyone. I'll start with an overview of our customer numbers. As you can see from the chart, we gained two thousand new customers this year, which is twenty per cent more than last year. Then I'll move on to the reasons behind this growth, and finally I'll suggest three actions for next quarter."),
        ],
        [
          q('How many new customers did the company gain?', 'Two thousand', ['Twenty', 'Twelve thousand', 'Two hundred']),
          q('What will the presenter discuss after the overview?', 'The reasons for the growth', ['The budget', 'A new product', 'Staff holidays']),
          q('What comes last?', 'Three suggested actions', ['Questions from the audience', 'A video', 'A coffee break']),
        ]
      ),
      dict('Please call me back before five o clock.', ['Please call me back before five oclock.', "Please call me back before five o'clock."]),
      dict('I will put you through to the accounts team.'),
      dict('Thank you for your patience.'),
      ex.reading('Email: preparing for the client presentation', 'Hi all, a quick reminder about Thursday. The presentation to Brightway starts at 10:30, so please arrive by 10:00 to test the equipment. Neha will open the talk and introduce the team. Vikram will then present the figures, which show that the pilot reduced delivery times by 18 per cent. I will talk about next steps and take questions. Please send me your slides by Wednesday noon, and keep them short: no more than six slides each. Thanks, Ayesha.', [
        q('What time should the team arrive?', '10:00', ['10:30', '12:00', '9:00']),
        q('Who will present the figures?', 'Vikram', ['Neha', 'Ayesha', 'The client']),
        q('What is the deadline for slides?', 'Wednesday at noon', ['Thursday at 10:30', 'Tuesday evening', 'Friday']),
      ]),
    ]),
  ]
);

// ------------------------------------------------------------------ U9 goal: booking issues (travel)

const u9 = unit(
  {
    title: 'Booking problems when you travel',
    description: 'Change or cancel bookings, sort out mistakes with hotels, flights and trains, and ask for help.',
    objectives: ['Report a problem with a booking', 'Change, cancel or confirm travel plans', 'Understand delays and policies'],
    kind: 'goal',
    goalTags: ['travel'],
  },
  [
    lesson({ title: 'Booking and changing: language you need', objectives: ['Learn booking vocabulary', 'Ask about changes and cancellations', 'Understand fare rules'], skill: 'vocabulary', words: ['reservation', 'cancel', 'overbooked', 'fare'] }, [
      ex.synonymMatch([['reservation', 'booking'], ['cancel', 'call off'], ['postpone', 'move to a later time'], ['confirm', 'say that something is certain']], ['depart']),
      ex.synonymMatch([['overbooked', 'more reservations than places'], ['fare', 'price of a journey'], ['itinerary', 'plan of a journey'], ['refundable', 'can be paid back']], ['luggage']),
      cz('I made a ___ for two nights, but the hotel has no record of it.', 'reservation', ['reputation', 'reaction']),
      cz('Our flight was ___, so we were put on the next one.', 'overbooked', ['overcooked', 'overdue']),
      cz('This ticket is not ___, so we cannot get our money back.', 'refundable', ['reasonable', 'remarkable']),
      mc('You want to change your flight date. What do you ask?', 'Is it possible to change my flight to the 14th?', ['Can you flight change the 14th?', 'I am wanting changing flight.', 'The 14th is my flight.']),
      mc('The booking confirmation shows the wrong name. What do you say?', 'There seems to be a mistake with the spelling of my name. Could you correct it?', ['Your system is useless.', 'My name is wrong because you.', 'Change my name.']),
      pc('Could I change my booking ___ Friday to Sunday?', 'from', ['since', 'on']),
      pc('There is a charge ___ cancelling within 24 hours.', 'for', ['to', 'at']),
      tt('The airline cancelled our flight.', 'past_simple', 'past_simple', 'Rewrite in the passive.', ['Our flight was cancelled.', 'Our flight was cancelled by the airline.']),
      err('I have booked a room for two night, but it is not in your system.', 7, 'nights,', 'After two we need a plural noun: two nights.'),
      err('Can I to change my reservation?', 2, "Delete 'to'", 'After can we use the base verb: Can I change ...?'),
      order("I'd like to cancel my reservation for tomorrow night.", ['canceling']),
      order('Is it possible to move our flight to the evening?', ['moving']),
    ]),
    lesson({ title: 'At the desk: sorting out problems', objectives: ['Explain a booking problem', 'Ask for alternatives', 'Stay polite under stress'], skill: 'speaking' }, [
      conv('No room under your name', [
        npc('Good evening. Do you have a reservation?'),
        you([
          ["Yes, I booked a double room for three nights under the name Rao. Here's my confirmation email.", true, 'Clear and complete: room type, nights, name, proof.'],
          ['I booked. It is there.', false, 'Give more detail so the desk can find the booking.'],
        ]),
        npc("I'm so sorry, Mr Rao, but I can't find your booking. We're also fully booked tonight."),
        you([
          ["I see. Could you check whether you've received it under a different name or date, and, if not, help me find a nearby hotel?", true, 'Polite, practical, offers two steps.'],
          ["That's your problem. I want a room now!", false, 'Anger does not help. Ask what can be done.'],
        ]),
        npc("We'll arrange a room at our sister hotel, and we'll pay for the taxi."),
        you([
          ["That's very kind. Thank you. Could you write down the address, please?", true, 'Accept politely and ask for the next detail.'],
          ['Fine.', false, 'A little more warmth is more natural.'],
        ]),
      ]),
      conv('Missed connection at the airport', [
        npc('How can I help you?'),
        you([
          ["My first flight was delayed, so I missed my connection to Frankfurt. What are my options?", true, 'Clear explanation and a useful question.'],
          ['Your airline made me miss the plane.', false, 'Describe the problem and ask for options.'],
        ]),
        npc('I can rebook you on the 6.40 flight tomorrow morning, and we will provide a hotel voucher.'),
        you([
          ["Is there anything earlier? If not, I'll take the 6.40, please.", true, 'Asks for an alternative, then accepts.'],
          ['No, I will go to another airline.', false, 'Check the options before leaving.'],
        ]),
      ]),
      say('I booked a room for three nights under the name Rao.'),
      say('Is it possible to change the date of my flight?'),
      say('My train was cancelled, so I need to rebook.'),
      say("I'd like a refund, please, if the ticket is refundable."),
      ex.antonymMatch([['arrive', 'depart'], ['refundable', 'non-refundable'], ['confirm', 'cancel'], ['early', 'delayed']], ['land']),
    ]),
    lesson({ title: 'Listening and reading: delays and policies', objectives: ['Understand station and airport announcements', 'Read a cancellation policy', 'Write travel phrases from dictation'], skill: 'listening' }, [
      ex.listening(
        [
          line('Announcer', "Attention, please. Flight AI 302 to Delhi has been delayed by approximately two hours due to heavy fog. The new departure time is 6.45 pm. Passengers are asked to remain in the departure lounge. Meal vouchers are available at Gate 9. We apologise for the inconvenience."),
        ],
        [
          q('Why is the flight delayed?', 'There is heavy fog.', ['There is a strike.', 'The plane is broken.', 'The crew is late.']),
          q('What is the new departure time?', '6.45 pm', ['4.45 pm', '8.45 pm', '6.15 pm']),
          q('Where can passengers get meal vouchers?', 'At Gate 9', ['At reception', 'At the check-in desk', 'Online']),
        ]
      ),
      ex.reading('Hotel cancellation policy', 'You may cancel your booking free of charge up to 48 hours before arrival. If you cancel within 48 hours of arrival, we will charge the first night. If you do not arrive and have not told us (a "no-show"), the full cost of the stay will be charged. Bookings made with the "Saver" rate are non-refundable and cannot be changed. To change dates, please contact us at least three days before your stay. All changes depend on availability. Guests who need to cancel because of illness should send a medical certificate; we will consider each case.', [
        q('When can you cancel free of charge?', 'Up to 48 hours before arrival', ['At any time', 'Only on the day', 'Never']),
        q('What happens with a no-show?', 'The full cost is charged.', ['Nothing is charged.', 'The first night is charged.', 'The booking is moved.']),
        q('What is true of the Saver rate?', 'It cannot be refunded or changed.', ['It can be cancelled free.', 'It includes breakfast.', 'It is only for business guests.']),
      ]),
      dict('Your flight has been delayed by two hours.'),
      dict('Please keep your boarding pass with you.'),
      dict('We apologise for any inconvenience.'),
      mc('"A no-show" means ...', 'A guest who does not arrive and does not tell the hotel', ['A guest who arrives early', 'A hidden fee', 'A guest who cancels by phone']),
      cz('Changes depend ___ availability.', 'on', ['of', 'in']),
    ]),
  ]
);

// ------------------------------------------------------------------ U10 goal: exam reading strategies (exam)

const u10 = unit(
  {
    title: 'Reading strategies for exams',
    description: 'Skim, scan and read for detail; work out words from context; handle True / False / Not given and heading tasks.',
    objectives: ['Skim a text for the main idea', 'Scan for specific information', 'Decide True, False or Not given', 'Work out unknown words from context'],
    kind: 'goal',
    goalTags: ['exam'],
  },
  [
    lesson({ title: 'Skimming and scanning', objectives: ['Find the main idea quickly', 'Find names, numbers and dates', 'Use the question words as a guide'], skill: 'reading', words: ['skim', 'scan', 'main idea'] }, [
      note(
        'Skim, scan, read closely',
        '**Skimming** = reading fast to understand the main idea. Read the title, the first and last sentence of each paragraph, and ignore details.\n\n**Scanning** = looking quickly for one piece of information (a number, a name, a date). Know what you are looking for before you read.\n\n**Close reading** = reading carefully to answer detailed questions.\n\nSteps for most exam texts:\n- Read the questions first.\n- Skim the text for the topic.\n- Scan for key words from each question.\n- Read the sentences around the answer closely.'
      ),
      ex.reading('The rise of remote work', 'Before 2020, only a small number of people worked from home. Then, within a few months, millions of employees around the world were asked to stay away from their offices. The change was sudden, but it was not a complete surprise: technology for video calls, shared documents and online messaging already existed. Surveys now show that about four in ten employees prefer a mix of office and home working. Managers say that teamwork and training are harder at a distance, but many staff save two hours a day because they no longer commute. Some cities have seen shops near offices close, while neighbourhood cafés and co-working spaces have grown. Experts believe that most companies will keep a flexible model in the future.', [
        q('What is the main idea of the text?', 'Remote work has changed how many people work and may continue.', ['Offices are about to disappear.', 'Video calls are difficult.', 'Cities are growing quickly.']),
        q('What percentage prefer a mix of office and home working?', 'About 40 per cent', ['About 14 per cent', 'About 60 per cent', 'About 4 per cent']),
        q('What problem do managers mention?', 'Teamwork and training are harder at a distance.', ['Employees are late.', 'Technology is too expensive.', 'Offices are too small.']),
        q('What has grown near homes?', 'Cafes and co-working spaces', ['Shopping malls', 'Large offices', 'Car parks']),
      ]),
      mc('You have 30 seconds to find the year a company was founded. What should you do?', 'Scan for numbers that look like years.', ['Read every word slowly.', 'Skim the first paragraph only.', 'Translate the whole text.']),
      mc('To skim a text, you should read ...', 'the title and the first sentence of each paragraph.', ['every word.', 'only the last line.', 'only the numbers.']),
      mc('Before reading a text, it is best to ...', 'read the questions first.', ['look up every unknown word.', 'memorise the text.', 'write a summary.']),
      ex.synonymMatch([['commute', 'travel to work'], ['flexible', 'able to change'], ['sudden', 'quick and unexpected'], ['survey', 'set of questions asked to many people']], ['stable']),
      cz('Scanning means looking quickly for ___ information.', 'specific', ['hidden', 'moral']),
      cz('Skimming helps you understand the ___ idea.', 'main', ['minor', 'empty']),
    ]),
    lesson({ title: 'True, False, Not given', objectives: ['Tell False from Not given', 'Check each word of the statement', 'Avoid using your own knowledge'], skill: 'reading' }, [
      note(
        'True, False or Not given?',
        '- **True** = the text says the same thing (in different words).\n- **False** = the text says the opposite or something different.\n- **Not given** = the text does not say. It may seem likely, but you cannot find it.\n\nTips: use only the text, not your own knowledge. Check numbers, names, and words like *all*, *only*, *never*. Do not choose Not given just because you cannot find the exact words: look for synonyms.'
      ),
      ex.reading('A new library for the town', 'The town council has agreed to build a new public library next to the railway station. The building will have three floors and cost about eight million pounds. Work will start in January, and the library should open in autumn two years later. There will be a children\'s section, a café and rooms that people can book for study groups. The council says it chose this site because it is easy to reach by bus and train. Some residents have asked for more car parking, but the plan includes only twenty spaces, mostly for people with disabilities.', [
        q('"The library will cost less than five million pounds." This is ...', 'False', ['True', 'Not given']),
        q('"The library will open two years after work starts." This is ...', 'True', ['False', 'Not given']),
        q('"There will be a swimming pool in the building." This is ...', 'Not given', ['True', 'False']),
        q('"All residents support the plan." This is ...', 'Not given', ['True', 'False']),
        q('"The site was chosen because it is easy to reach by public transport." This is ...', 'True', ['False', 'Not given']),
      ]),
      mc('A text says "Most of the staff arrive before nine." A statement says "All the staff arrive before nine." This is ...', 'False', ['True', 'Not given'], 'Most is not the same as all.'),
      mc('A text says "The museum is open on weekdays." A statement says "The museum is open on Sundays." This is ...', 'False', ['True', 'Not given'], 'Weekdays are Monday to Friday, so Sunday is not included.'),
      mc('A text says "She works for a bank." A statement says "She likes her job." This is ...', 'Not given', ['True', 'False'], 'The text does not tell us how she feels.'),
      mc('The text says "Sales increased slightly." The statement says "Sales grew a little." This is ...', 'True', ['False', 'Not given'], 'Increased slightly and grew a little have the same meaning.'),
      cz('If the text does not say anything about the statement, the answer is "Not ___".', 'given', ['true', 'false']),
      cz('Words like "all", "never" and "only" are ___ to check carefully.', 'important', ['impossible', 'useless']),
    ]),
    lesson({ title: 'Words in context and headings', objectives: ['Guess meaning from context', 'Match headings to paragraphs', 'Paraphrase'], skill: 'reading' }, [
      ex.reading('Can plants help us stay calm?', 'Paragraph A: Researchers in Japan found that people who spend time in forests have lower stress levels than those who walk in cities. The effect appears after only fifteen minutes. Paragraph B: Indoors, plants can have a similar, though smaller, effect. Office workers with a plant on their desk reported feeling more relaxed and said they could concentrate for longer. Paragraph C: However, scientists warn that plants are not a cure for stress. Workload, noise and lack of sleep are far more important, and employers should not ignore them.', [
        q('Which heading matches Paragraph A?', 'Nature and stress: the evidence from forests', ['A cure for stress at last', 'Why offices are noisy', 'Plants that need little water']),
        q('Which heading matches Paragraph B?', 'A smaller benefit indoors', ['The importance of sleep', 'Walking in cities', 'Plants versus technology']),
        q('Which heading matches Paragraph C?', 'Plants are not the whole answer', ['Forests are dangerous', 'Employers love plants', 'Stress has disappeared']),
        q('In paragraph C, "ignore" means ...', 'not pay attention to', ['pay for', 'spread', 'invite']),
      ]),
      ex.reading('Context clues', 'The new manager was known for being meticulous. She checked every figure twice, corrected small spelling errors in emails, and never missed a deadline. Her team was a little nervous at first, but they soon realised that her careful approach prevented costly mistakes.', [
        q('What does "meticulous" mean?', 'very careful about details', ['very friendly', 'often late', 'quick to change plans']),
        q('How did the team feel at first?', 'A little nervous', ['Delighted', 'Bored', 'Angry']),
        q('What was the result of her approach?', 'Fewer costly mistakes', ['More meetings', 'Late projects', 'Higher prices']),
      ]),
      mc('"Prices have soared." Which words give the best clue to the meaning of "soared"?', 'Prices have gone up very quickly.', ['Prices have gone down.', 'Prices have not changed.', 'Prices are being discussed.']),
      mc('Which sentence is the best paraphrase of "The firm cut its workforce by a third"?', 'The company has one-third fewer employees.', ['The company hired more workers.', 'The company has three times more workers.', 'The company closed all offices.']),
      mc('When you meet an unknown word, you should first ...', 'look at the words around it.', ['stop reading.', 'translate the sentence.', 'skip the paragraph.']),
      ex.synonymMatch([['meticulous', 'very careful'], ['soar', 'rise quickly'], ['workforce', 'all the employees'], ['costly', 'expensive']], ['cautious']),
      cz('The article had five paragraphs, and each one had its own ___.', 'heading', ['hearing', 'handle']),
    ]),
  ]
);

// ------------------------------------------------------------------ U11 writing: formal email, formal letter, opinion paragraph

export const MODEL_FORMAL_EMAIL = `Subject: Late delivery and damaged chairs (order 4471)

Dear Mr Kapoor,

I am writing to report two problems with our order of 200 office chairs (order number 4471). Firstly, the delivery arrived on 14 March, although it was promised for 8 March. Secondly, twelve of the chairs were damaged during transport.

As a result, we could not furnish our new office on time, which caused considerable inconvenience to our staff. I have attached photographs of the damaged chairs.

I would be grateful if you could send twelve replacement chairs by the end of next week. In addition, I would like to ask whether you could offer a discount on this order because of the delay.

Please let me know how you intend to resolve this matter. I look forward to hearing from you soon.

Yours sincerely,

Meera Nair
Purchasing Manager`;

export const MODEL_COMPLAINT_LETTER = `Dear Sir or Madam,

I am writing to complain about my recent stay at the Riverside Hotel, where I spent three nights from 5 to 8 June.

When I arrived, the room had not been cleaned. The bathroom floor was dirty and there were no clean towels. Moreover, the air conditioning did not work, and the temperature in the room was unbearable. I reported both problems to reception on the first evening; however, nobody came to help me, and the receptionist was rude when I asked again the next morning.

I paid 18,000 rupees for the stay, and I expected a much higher standard of service. Therefore, I would like to request a partial refund of at least half of the cost. I would also appreciate an apology and an explanation of how you will prevent this from happening to other guests.

I look forward to receiving your reply within fourteen days. If I do not hear from you, I will have to contact the tourist board.

Yours faithfully,

Priya Raman`;

export const MODEL_OPINION_PARAGRAPH = `In my opinion, cities should limit cars in the centre because traffic harms both health and daily life. Firstly, exhaust fumes cause pollution, which leads to breathing problems, especially for children and older people. Secondly, fewer cars would make streets safer and quieter, so people could walk, cycle and enjoy outdoor cafés. Some drivers argue that a ban would hurt shops; however, studies show that pedestrians often spend more in local stores than drivers do. Therefore, I believe that a car-free centre, supported by good public transport, would benefit everyone.`;

export const MODEL_ENQUIRY_EMAIL = `Subject: Enquiry about the evening Spanish course

Dear Ms Fernandes,

I am writing to ask for more information about the evening Spanish course that you advertise on your website. I am a beginner, and I would like to start in September.

Could you please tell me how many students there are in each class and how much the course costs? I would also like to know whether the lessons take place online or at your centre, because I work in the city and travel a lot.

In addition, I would be grateful if you could send me the timetable and explain how to register. If there is a placement test, please let me know when I can take it.

Thank you very much for your help. I look forward to hearing from you.

Yours sincerely,

Rohan Das`;

const u11 = unit(
  {
    title: 'Writing: formal emails, letters and opinions',
    description: 'Write a clear formal email, a letter of complaint with the right opening and closing, and a well-organised opinion paragraph.',
    objectives: ['Write a formal email with a clear purpose', 'Write a letter of complaint using Dear Sir or Madam ... Yours faithfully', 'Write an opinion paragraph with reasons', 'Check register, punctuation and linking words'],
    kind: 'writing',
    goalTags: ['everyday', 'work', 'exam'],
  },
  [
    lesson({ title: 'The formal email', objectives: ['Use a formal greeting and closing', 'Choose formal phrases', 'Write an email with a clear purpose'], skill: 'writing', kind: 'write', words: ['grateful', 'enquire', 'regarding'] }, [
      note(
        'Writing a formal email',
        '**Structure:**\n- **Subject line:** short and specific (Enquiry about evening courses).\n- **Greeting:** Dear Mr Kapoor, / Dear Ms Fernandes, / Dear Sir or Madam, (if you do not know the name).\n- **Purpose:** I am writing to ask about ... / I am writing to report ...\n- **Details:** one idea per paragraph.\n- **Request or next step:** I would be grateful if you could ... / Could you please ...?\n- **Closing:** I look forward to hearing from you. Yours sincerely, (when you know the name) / Yours faithfully, (Dear Sir or Madam).\n\n**Register:** avoid contractions (I am, not I\'m), slang and exclamation marks. Prefer *I would like to* to *I want*.\n\n**Useful linking words:** firstly, in addition, however, therefore, as a result.'
      ),
      ex.synonymMatch([['I want', 'I would like'], ['Can you?', 'Could you please?'], ['Thanks a lot', 'Thank you very much'], ['Write back soon', 'I look forward to hearing from you']], ['See you']),
      mc('Which greeting is best when you know the name of a woman, Ms Rao?', 'Dear Ms Rao,', ['Hi Rao,', 'Hey,', 'Dear Sir or Madam,']),
      mc('Which closing goes with "Dear Mr Kapoor"?', 'Yours sincerely,', ['Yours faithfully,', 'Cheers,', 'Bye for now,']),
      mc('Which sentence is the most formal?', 'I would be grateful if you could confirm the date.', ["Can you tell me the date?", 'Tell me the date, please!', 'I wanna know the date.']),
      cz('I am ___ to ask about the evening course.', 'writing', ['written', 'wrote']),
      cz('I would be ___ if you could send me the price list.', 'grateful', ['gratefully', 'gratitude']),
      cz('Please let me know if you need any further ___.', 'information', ['informations', 'informing']),
      err("Hi Mr Kapoor, I'm writing to ask about the order.", 0, 'Dear', 'A formal email starts with Dear, not Hi.'),
      err('I want you to send me the details as soon as possible!', 1, 'would', 'Use a polite form: I would like you to ... and avoid exclamation marks.'),
      order('I look forward to hearing from you.', ['forwards', 'hear']),
      ex.guidedWriting({
        prompt: 'Write a short formal email to your manager, Ms Sharma, asking to work from home on Friday. Give one reason and say you will be available online.',
        starters: ['Dear Ms Sharma,', 'I am writing to ask whether I could ...', 'I would be grateful if ...'],
        targetWords: ['grateful', 'available', 'reason'],
        minWords: 50,
        maxWords: 90,
        modelAnswer:
          'Dear Ms Sharma,\n\nI am writing to ask whether I could work from home on Friday. The reason is that I have an appointment at the bank in the morning, and the journey to the office would take too long. I would be grateful for your permission. Moreover, I will be available online and by phone throughout the day, and therefore the report that is due on Monday will be finished on time. Thank you for considering my request. I look forward to hearing from you.\n\nYours sincerely,\n\nAnil Joshi',
        checklist: ['I used Dear and a name.', 'I explained my reason.', 'I used no contractions.', 'I finished with Yours sincerely.'],
      }),
      ex.essay({
        genre: 'email_formal',
        register: 'formal',
        prompt: 'You work for a small company. Write an email to a supplier, Mr Anil Kapoor, to say that the delivery of 200 office chairs arrived late and 12 chairs were damaged. Ask for replacements and a discount.',
        minWords: 120,
        maxWords: 200,
        paragraphs: [4, 8],
        targetVocab: ['delivery', 'damaged', 'replacement', 'discount'],
        planTips: ['Start with the reason for writing.', 'Use one paragraph for each problem.', 'Say clearly what you want them to do.', 'End with a polite closing line and Yours sincerely.'],
        modelAnswer: MODEL_FORMAL_EMAIL,
        checklist: ['Subject line included', 'Formal greeting and closing', 'Both problems described', 'Replacements and discount requested', 'No contractions'],
      }),
    ]),
    lesson({ title: 'The formal letter of complaint', objectives: ['Set out a formal letter', 'Match Dear Sir or Madam with Yours faithfully', 'Explain a problem and ask for action'], skill: 'writing', kind: 'write', words: ['complaint', 'unacceptable', 'resolve'] }, [
      note(
        'A letter of complaint',
        '**Dear Sir or Madam,** = you do not know the name. Close with **Yours faithfully,**\n**Dear Mr / Ms Rao,** = you know the name. Close with **Yours sincerely,**\n\n**Paragraph plan:**\n- **Opening:** I am writing to complain about ... (say what, where and when).\n- **Details:** describe each problem in order. Be factual: dates, times, names.\n- **What you want:** I would like to request a refund / I expect a replacement.\n- **Closing:** I look forward to receiving your reply within 14 days.\n\nStay polite and firm: Unfortunately ... / I was extremely disappointed ... / This is unacceptable.'
      ),
      mc('You do not know the name of the person who will read your letter. Which pair is correct?', 'Dear Sir or Madam ... Yours faithfully', ['Dear Sir or Madam ... Yours sincerely', 'Dear Mr Smith ... Yours faithfully', 'Hello ... Best wishes']),
      mc('You are writing to Ms Joshi. Which pair is correct?', 'Dear Ms Joshi ... Yours sincerely', ['Dear Ms Joshi ... Yours faithfully', 'Dear Sir ... Yours truly', 'Dear friend ... Love']),
      cz('Dear Sir or Madam, ... Yours ___,', 'faithfully', ['sincerely', 'friendly']),
      cz('Dear Mr Bose, ... Yours ___,', 'sincerely', ['faithfully', 'faithful']),
      mc('Which sentence is the best opening of a complaint?', 'I am writing to complain about the poor service I received at your Pune branch on 3 May.', ['Your service was bad.', 'I am angry!', 'Dear company, I hate your shop.']),
      mc('Which sentence asks politely for action?', 'I would like to request a full refund within fourteen days.', ['Give me my money now.', 'You should be ashamed.', 'Pay me back immediately!']),
      cz('I look ___ to receiving your reply.', 'forward', ['forwards', 'front']),
      err('I am writing for complain about my order.', 3, 'to', 'After writing for the purpose we use to + base verb: I am writing to complain.'),
      err('I expect you to refund me the money immediate.', 8, 'immediately', 'We need an adverb: immediately.'),
      order('I would also appreciate an apology from the manager.', ['appreciating']),
      ex.guidedWriting({
        prompt: 'Write a short letter of complaint to a railway company. Your train from Mumbai to Pune was two hours late on 12 July and no information was given. Say what you want, and close the letter correctly.',
        starters: ['Dear Sir or Madam,', 'I am writing to complain about ...', 'No announcement was made ...'],
        targetWords: ['delayed', 'complain', 'information'],
        minWords: 60,
        maxWords: 110,
        modelAnswer:
          'Dear Sir or Madam,\n\nI am writing to complain about the train from Mumbai to Pune on 12 July, which was delayed by two hours. Moreover, no announcement was made at the station, so passengers had no information about the reason or the new departure time. I was travelling to an important meeting, and as a result I arrived late and missed it. I would therefore like to request a refund of my ticket. I look forward to your reply.\n\nYours faithfully,\n\nAjay Kulkarni',
        checklist: ['I used Dear Sir or Madam.', 'I gave the date and the problem.', 'I said what I want.', 'I closed with Yours faithfully.'],
      }),
      ex.essay({
        genre: 'formal_letter',
        register: 'formal',
        prompt: 'You stayed at the Riverside Hotel last month. The room was dirty, the air conditioning did not work and the staff were unhelpful. Write a letter of complaint to the manager. You do not know his or her name. Say what you want the hotel to do.',
        minWords: 150,
        maxWords: 240,
        paragraphs: [3, 6],
        targetVocab: ['complain', 'refund', 'unbearable', 'standard'],
        expectedTense: 'past_simple',
        planTips: ['Open with Dear Sir or Madam and say why you are writing.', 'List the three problems in order.', 'Say clearly what you want: a refund, an apology, an explanation.', 'Close with Yours faithfully and your full name.'],
        modelAnswer: MODEL_COMPLAINT_LETTER,
        checklist: ['Dear Sir or Madam ... Yours faithfully', 'Three problems described', 'A clear request', 'Polite and firm tone', 'Paragraphs'],
      }),
    ]),
    lesson({ title: 'The opinion paragraph', objectives: ['State an opinion clearly', 'Support it with two reasons', 'Use linking words to build the paragraph'], skill: 'writing', kind: 'write', words: ['in my opinion', 'moreover', 'therefore'] }, [
      note(
        'An opinion paragraph',
        '**Plan (one paragraph, 80-150 words):**\n- **Topic sentence:** In my opinion, ... / I strongly believe that ...\n- **Reason 1:** Firstly, ... because ...\n- **Reason 2:** Secondly, ... For example, ...\n- **Opposing view (optional):** Some people argue that ...; however, ...\n- **Concluding sentence:** Therefore, I believe that ...\n\n**Linking words:** firstly, secondly, in addition, moreover (adding); however, although (contrast); because, so, therefore, as a result (cause and result).'
      ),
      mc('Which is the best topic sentence?', 'In my opinion, cities should have fewer cars in the centre.', ['Cars are a thing.', 'I went to the city yesterday.', 'There are cars.']),
      mc('Which word adds a second reason?', 'Moreover', ['However', 'Because', 'Although']),
      mc('Which word shows contrast?', 'however', ['therefore', 'moreover', 'firstly']),
      cz('Firstly, public transport is cheaper. ___, it is better for the environment.', 'Secondly', ['Therefore', 'However']),
      cz('Some people disagree; ___, I believe the benefits are greater.', 'however', ['moreover', 'because']),
      cz('Traffic is increasing. ___, the air quality is getting worse.', 'As a result', ['In contrast', 'For example']),
      err('In my opinion, homework is useless, because of it wastes time.', 7, "Delete 'of'", 'After because we use a clause: because it wastes time. (Because of + noun.)'),
      err('I strongly agree of this idea.', 3, 'with', 'We agree with an idea or a person.'),
      order('Therefore, I believe that cities should invest in public transport.', ['beliefs']),
      ex.guidedWriting({
        prompt: 'Write 4 to 6 sentences giving your opinion: is working from home better than working in an office? Give two reasons.',
        starters: ['In my opinion, ...', 'Firstly, ...', 'Moreover, ...', 'Therefore, ...'],
        targetWords: ['commute', 'productive', 'balance'],
        minWords: 60,
        maxWords: 110,
        modelAnswer:
          'In my opinion, working from home is better than working in an office for most people. Firstly, employees save time and money because they do not have to commute, so they have more energy for their work. Moreover, many people are more productive at home, where it is quieter and they can concentrate. However, some workers feel lonely, and teamwork can be harder. Therefore, I believe the best solution is a balance of two or three days at home and the rest in the office.',
        checklist: ['I stated my opinion first.', 'I gave two reasons.', 'I used linking words.', 'I finished with a conclusion.'],
      }),
      ex.essay({
        genre: 'opinion',
        register: 'neutral',
        prompt: 'Do you think cities should ban cars from the centre? Write one paragraph giving your opinion and at least two reasons.',
        minWords: 80,
        maxWords: 150,
        paragraphs: [1, 2],
        targetVocab: ['pollution', 'public transport', 'pedestrians'],
        expectedTense: 'present_simple',
        planTips: ['State your opinion in the first sentence.', 'Give two reasons with an example for each.', 'Mention the other side and answer it.', 'End with a conclusion that begins with Therefore.'],
        modelAnswer: MODEL_OPINION_PARAGRAPH,
        checklist: ['Clear opinion', 'Two reasons', 'Linking words', 'Concluding sentence'],
      }),
    ]),
    lesson({ title: 'Checking and improving your writing', objectives: ['Correct register and punctuation', 'Join sentences with linking words', 'Write a polished formal enquiry'], skill: 'writing', kind: 'write' }, [
      err("We're very unhappy about the service, and we want a refund.", 0, 'We are', 'In formal writing avoid contractions: We are.'),
      err('Dear Sir or Madam, Yours sincerely, Ravi Menon.', 5, 'faithfully,', 'Dear Sir or Madam pairs with Yours faithfully.'),
      err('I look forward to hear from you.', 4, 'hearing', 'After look forward to we use an -ing form.'),
      err('I have attached the photographs, in addition, I have enclosed the receipt.', 5, 'In', 'Start a new sentence with a capital letter, or use a semicolon: ...photographs. In addition, ...'),
      mc('Which sentence fixes a run-on sentence best?', 'The room was dirty. Moreover, there were no clean towels.', ['The room was dirty there were no clean towels.', 'The room was dirty, there were no clean towels.', 'The room was dirty moreover there were no clean towels.']),
      cz('The hotel was noisy; ___, we could not sleep.', 'therefore', ['although', 'unless']),
      cz('Please send me details ___ the course fees.', 'of', ['about of', 'at']),
      mc('Which phrase is better in a formal enquiry?', 'I would like to know whether the course is online.', ['I wanna know if the course is online.', 'Tell me if online.', 'Is the course online or what?']),
      ex.synonymMatch([['but', 'however'], ['so', 'therefore'], ['also', 'in addition'], ['because of this', 'as a result']], ['for example']),
      order('Could you please confirm the date of the first lesson?', ['confirming']),
      ex.guidedWriting({
        prompt: 'Reply to a customer, Mr Verma, who complained that his parcel arrived two weeks late. Apologise, explain the cause (a warehouse problem) and offer a ten per cent discount on his next order.',
        starters: ['Dear Mr Verma,', 'Thank you for contacting us.', 'Please accept our sincere apologies ...'],
        targetWords: ['apologise', 'discount', 'warehouse'],
        minWords: 60,
        maxWords: 110,
        modelAnswer:
          'Dear Mr Verma,\n\nThank you for contacting us about your late parcel. Please accept our sincere apologies for the delay. Unfortunately, a problem at our warehouse meant that many orders were sent two weeks late. We have now corrected the fault, and this should not happen again. To thank you for your patience, we would like to offer you a ten per cent discount on your next order. Please use the code SORRY10 at the checkout.\n\nYours sincerely,\n\nCustomer Care Team',
        checklist: ['I apologised.', 'I explained the cause.', 'I offered the discount.', 'I used Yours sincerely.'],
      }),
      ex.essay({
        genre: 'email_formal',
        register: 'formal',
        prompt: 'Write an email to Ms Fernandes at a language school. You want to join the evening Spanish course in September. Ask about class size, cost, whether lessons are online and how to register.',
        minWords: 110,
        maxWords: 190,
        paragraphs: [3, 5],
        targetVocab: ['enquire', 'course', 'register', 'timetable'],
        planTips: ['State why you are writing in the first sentence.', 'Group your questions in one or two paragraphs.', 'Use Could you please ... and I would be grateful if ...', 'Close politely and sign off with Yours sincerely.'],
        modelAnswer: MODEL_ENQUIRY_EMAIL,
        checklist: ['Subject line', 'Dear Ms Fernandes ... Yours sincerely', 'All four questions asked', 'Polite formal phrases'],
      }),
    ]),
  ]
);

// ------------------------------------------------------------------ mixed practice lessons (one per core unit)

const withLesson = (u: UnitDraft, l: LessonDraft): UnitDraft => ({ ...u, lessons: [...u.lessons, l] });

const mix1 = lesson({ title: 'Mixed practice: present perfect and past simple', objectives: ['Review both tenses together', 'Correct typical mistakes'], skill: 'grammar' }, [
  cz('We ___ to Kerala three times so far.', 'have been', ['went', 'were']),
  cz('She ___ her degree in 2016.', 'finished', ['has finished', 'has been finishing']),
  cz('How long ___ you worked here?', 'have', ['did', 'are']),
  cz('I ___ him yesterday at the airport.', 'saw', ['have seen', 'was seeing']),
  pc('They have been married ___ twelve years.', 'for', ['since', 'ago']),
  pc('He has not called me ___ Tuesday.', 'since', ['for', 'during']),
  err('I am living in Chennai since 2015.', 1, 'have lived', 'For a situation that started in the past and continues, use the present perfect: I have lived in Chennai since 2015.'),
  err('Did you finish the report yet?', 0, 'Have', 'Yet goes with the present perfect: Have you finished the report yet?'),
  tt('They built the bridge last year.', 'past_simple', 'present_perfect', 'Change to a recent result with already.', ['They have already built the bridge.', "They've already built the bridge."]),
  order('How long have you been working in sales?', ['did', 'since']),
  mc('Which sentence is correct?', 'I have not seen her since March.', ['I did not see her since March.', 'I have not seen her for March.', 'I am not seeing her since March.']),
]);

const mix2 = lesson({ title: 'Mixed practice: conditionals', objectives: ['Choose first or second conditional', 'Correct typical mistakes'], skill: 'grammar' }, [
  cz('If I ___ a million rupees, I would start a school.', 'had', ['have', 'will have']),
  cz('If the bus is late, we ___ a taxi.', 'will take', ['would take', 'took']),
  cz('What ___ you do if you lost your keys?', 'would', ['will', 'did']),
  cz('Unless you ___ now, you will miss the start.', 'leave', ['will leave', 'left']),
  mc('"If I were you, I ___ the offer."', 'would accept', ['will accept', 'accepted'], 'Advice with If I were you takes would.'),
  mc('Which sentence is a real possibility?', 'If it rains tomorrow, we will stay at home.', ['If it rained tomorrow, we would stay at home.', 'If it would rain tomorrow, we stay at home.', 'If it rains tomorrow, we would stayed at home.']),
  err('If he will arrive early, we will start earlier.', 2, 'arrives', 'No will in the if-clause.'),
  err('If I have a bigger house, I would invite everyone.', 2, 'had', 'For an imaginary present situation, use the past simple in the if-clause.'),
  tt('I will call you if I have time.', 'future_will', 'present_simple', 'Make it unlikely (second conditional).', ['I would call you if I had time.', "I'd call you if I had time."]),
  order('If you ask politely, they will probably help you.', ['would']),
  dict('If I were in your position, I would speak to the manager.'),
]);

const mix3 = lesson({ title: 'Mixed practice: modals of obligation and advice', objectives: ['Choose the right modal', 'Correct typical mistakes'], skill: 'grammar' }, [
  cz('Passengers ___ show their tickets to the inspector.', 'must', ['mustn\'t', 'needn\'t']),
  cz('You ___ wear a tie; it is a casual office.', "don't have to", ["mustn't", "can't have to"]),
  cz('Last year, we ___ work on Saturdays.', 'had to', ['must', 'have to']),
  cz('You ___ see a doctor if the pain continues.', 'should', ['must to', 'would to']),
  mc('Which sentence expresses a prohibition?', "You mustn't enter without permission.", ["You don't have to enter without permission.", 'You should enter without permission.', 'You might enter without permission.']),
  mc('Which is the weakest form of advice?', 'You could try a different supplier.', ['You must change supplier.', "You'd better change supplier.", 'You have to change supplier.']),
  err('You should to check your email regularly.', 2, "Delete 'to'", 'No to after should.'),
  err("She doesn't must wait.", 1, "mustn't", 'Use mustn\'t or don\'t have to, depending on the meaning.'),
  tt('It is necessary for us to finish by Friday.', 'present_simple', 'present_simple', 'Rewrite with have to.', ['We have to finish by Friday.']),
  order('You had better not forget your passport.', ['to']),
  say('You must wear a seat belt, and you should drive carefully.'),
]);

const mix4 = lesson({ title: 'Mixed practice: the passive', objectives: ['Form passives in several tenses', 'Correct typical mistakes'], skill: 'grammar' }, [
  cz('English ___ in more than sixty countries.', 'is spoken', ['speaks', 'is speaking']),
  cz('The new library ___ next month.', 'will be opened', ['will open', 'is opened']),
  cz('Dinner ___ at eight every evening.', 'is served', ['serves', 'is serving']),
  cz('The documents have already ___ signed.', 'been', ['be', 'being']),
  mc('Which sentence is passive?', 'The contract was signed by both parties.', ['Both parties signed the contract.', 'Both parties are signing the contract.', 'Both parties will sign the contract.']),
  mc('Which sentence is correct?', 'My phone was repaired in one day.', ['My phone repaired in one day.', 'My phone was repair in one day.', 'My phone has repairing in one day.']),
  tt('Someone cleans the office every night.', 'present_simple', 'present_simple', 'Rewrite in the passive.', ['The office is cleaned every night.']),
  tt('They will announce the winner tomorrow.', 'future_will', 'future_will', 'Rewrite in the passive.', ['The winner will be announced tomorrow.']),
  err('The letter were sent on Monday.', 2, 'was', 'The letter is singular: was sent.'),
  order('The bridge was designed by a young engineer.', ['designed']),
  dict('The parcel has not been delivered yet.'),
]);

const mix5 = lesson({ title: 'Mixed practice: relative clauses', objectives: ['Choose the right relative pronoun', 'Punctuate non-defining clauses'], skill: 'grammar' }, [
  cz('She is the teacher ___ helped me with my English.', 'who', ['which', 'where']),
  cz('This is the hospital ___ I was born.', 'where', ['who', 'whose']),
  cz('A man ___ wallet was stolen reported it.', 'whose', ['who', 'which']),
  cz('The report, ___ was sent yesterday, contains all the figures.', 'which', ['that', 'who']),
  mc('Which sentence is punctuated correctly?', 'My manager, who lives in Pune, is visiting us.', ['My manager who lives in Pune is visiting us, today.', 'My manager, who lives in Pune is visiting us.', 'My manager who, lives in Pune, is visiting us.']),
  mc('Which sentence can lose the pronoun?', 'The shirt (that) I bought is too small.', ['The man (who) called me is my boss.', 'The bus (which) goes to the airport is late.', 'The woman (who) lives here is a doctor.']),
  err('The car which I bought it last year is very reliable.', 5, "Delete 'it'", 'Do not repeat the object: The car which I bought last year ...'),
  err('That is the girl which won the prize.', 4, 'who', 'Use who for people.'),
  tt('I have a friend. His brother works for Google.', 'present_simple', 'present_simple', 'Join with whose.', ['I have a friend whose brother works for Google.']),
  order('The restaurant where we had lunch was excellent.', ['who']),
  say('The woman who called yesterday wants to speak to the manager.'),
]);

const mix6 = lesson({ title: 'Mixed practice: reported speech', objectives: ['Backshift verbs and time words', 'Report questions and requests'], skill: 'grammar' }, [
  cz('"I am busy," she said. -> She said she ___ busy.', 'was', ['is', 'has been']),
  cz('"I will call you tomorrow." -> He said he would call me ___.', 'the next day', ['tomorrow', 'yesterday']),
  cz('"Can you help me?" -> She asked if I ___ help her.', 'could', ['can', 'will']),
  cz('"Don\'t be late." -> The teacher told us ___ late.', 'not to be', ['to not be', "don't be"]),
  mc('Which sentence is correct?', 'He told me that he had finished.', ['He told that he had finished.', 'He said me that he had finished.', 'He told to me that he had finished.']),
  mc('"Where do you live?" -> She asked me ...', 'where I lived.', ['where did I live.', 'where do I live?', 'where I live?']),
  tt('"I have lost my keys," said Nina.', 'present_perfect', 'past_perfect', 'Report what Nina said.', ['Nina said she had lost her keys.', 'Nina said that she had lost her keys.']),
  err('She asked me what was my name.', 4, 'was (what my name was)', 'Use statement word order: what my name was.'),
  order('He asked me whether I wanted a lift.', ['did', 'want']),
  dict('She told me that the meeting had been cancelled.'),
  say('He said that he would send the report the next day.'),
]);

// ------------------------------------------------------------------ extra short exercises, attached by lesson title

/** Add exercises to lessons of a unit, matched by lesson title. */
export const plus = (u: UnitDraft, extra: Record<string, ExerciseDraft[]>): UnitDraft => ({
  ...u,
  lessons: u.lessons.map((l) => (extra[l.title] ? { ...l, exercises: [...l.exercises, ...extra[l.title]!] } : l)),
});

const b1Extras: Array<[UnitDraft, Record<string, ExerciseDraft[]>]> = [
  [u3, {
    'Listening and reading: workplace rules': [cz('Staff ___ carry their ID badge at all times.', 'must', ["mustn't", "don't have to"])],
    'Speaking: rules, advice and warnings': [mc('Your friend asks if the dress code is strict. It is optional. What do you say?', "You don't have to wear a suit.", ["You mustn't wear a suit.", 'You must to wear a suit.', "You don't must wear a suit."]), say('You should tell your manager the day before.')],
  }],
  [u4, {
    'Listening and reading: how is it made?': [pc('Newspapers are printed ___ night.', 'at', ['on', 'by'])],
    'Speaking: describing a process and reporting problems': [mc('Which sentence is the most natural way to complain about a late parcel?', 'My parcel has not been delivered yet.', ['My parcel not delivered yet.', 'My parcel has not delivering yet.', 'My parcel did not deliver yet.']), cz('The goods ___ checked before they are shipped.', 'are', ['is', 'do'])],
  }],
  [u5, {
    'Listening and reading: describing people and places': [mc('"The man whose car was stolen called the police." Whose car was stolen?', "The man's car", ["The police's car", "The speaker's car", "Nobody's car"])],
    'Speaking: describing and identifying': [cz('That is the woman ___ sister works at the bank.', 'whose', ['who', 'which']), mc('Which phrase helps you describe something when you forget its name?', "It's the thing that you use to open bottles.", ['It is thing for opening.', "It's a thing what opens.", 'That thing it is.']), say('She is the colleague who helped me with the presentation.')],
  }],
  [u6, {
    'Listening and reading: who said what?': [mc('"She asked if I could send the file." What did she say?', '"Can you send the file?"', ['"I could send the file."', '"Did you send the file?"', '"I will send the file."'])],
    'Speaking: passing on messages': [cz('He said that he ___ call me back later.', 'would', ['will', 'did']), mc('Which sentence passes on a message politely?', "She asked me to tell you that she'll be late.", ['She said me tell you late.', 'She asks that you be late.', 'She told that she late.'])],
  }],
  [u7, {
    'Complaining politely in person': [mc('Which sentence is the most polite?', "I'm afraid there's a problem with my room.", ['Your room is a disaster.', 'Fix my room now.', 'Why is your hotel so bad?']), cz('Would it be ___ to get a refund?', 'possible', ['probably', 'able'])],
    'Listening and reading: customer complaints': [mc('"I would like to exchange it" means ...', 'I want a different item instead of this one.', ['I want to pay more.', 'I want to cancel the shop.', 'I want to ask a question.']), cz('I would like to complain ___ the delay.', 'about', ['for', 'with'])],
  }],
  [u8, {
    'Listening and reading: meetings, voicemails and talks': [mc('A voicemail ends: "Please call me back." What should you do?', 'Phone the speaker.', ['Reply by post.', 'Wait for another message.', 'Ignore it.']), cz('I will ___ you through to the manager.', 'put', ['make', 'go']), dict('Could you speak more slowly, please?', [])],
  }],
  [u9, {
    'At the desk: sorting out problems': [mc('The desk offers you a hotel voucher. What does this mean?', 'The airline will pay for your hotel.', ['You must pay twice.', 'The hotel is free for a year.', 'You cannot travel.']), cz('My flight was cancelled, so I need to ___ it.', 'rebook', ['rebuild', 'reply'])],
    'Listening and reading: delays and policies': [mc('"Non-refundable" means ...', 'you cannot get your money back.', ['you can pay later.', 'you can change the date.', 'you pay half.']), cz('Flight AI 302 ___ delayed by two hours.', 'has been', ['have', 'is been'])],
  }],
  [u10, {
    'Words in context and headings': [mc('In "She was reluctant to speak, so she stayed silent", "reluctant" probably means ...', 'not willing', ['very happy', 'extremely quick', 'well prepared']), cz('A heading should give the ___ idea of a paragraph.', 'main', ['last', 'minor'])],
  }],
];
const x = (u: UnitDraft): UnitDraft => {
  const hit = b1Extras.find(([base]) => base === u);
  return hit ? plus(u, hit[1]) : u;
};

// ------------------------------------------------------------------ level

export const level: Level = buildLevel(
  'en-adult',
  {
    code: 'B1',
    cefr: 'B1',
    title: 'Getting Things Done',
    description: 'Deal with problems, give advice, report what people said and write clear emails, letters and opinions.',
    canDo: [
      'I can talk about experiences and say how long something has lasted.',
      'I can discuss real and imaginary situations and give advice.',
      'I can describe a process and report what other people said.',
      'I can explain a problem and ask for a solution politely, in person and in writing.',
      'I can write a formal email, a letter of complaint and an opinion paragraph.',
    ],
    status: 'available',
  },
  [withLesson(u1, mix1), withLesson(u2, mix2), withLesson(x(u3), mix3), withLesson(x(u4), mix4), withLesson(x(u5), mix5), withLesson(x(u6), mix6), x(u7), x(u8), x(u9), x(u10), u11]
);

const g = (word: string, pos: GlossaryEntry['pos'], meaning: string, example: string, synonyms?: string[], antonyms?: string[]): GlossaryEntry => ({
  word,
  pos,
  meaning,
  example,
  ...(synonyms ? { synonyms } : {}),
  ...(antonyms ? { antonyms } : {}),
});

export const glossary: GlossaryEntry[] = [
  g('experience', 'noun', 'knowledge or skill from doing something; something that happened to you', 'She has ten years of experience in logistics.', ['background']),
  g('recently', 'adverb', 'not long ago', 'I have recently moved to Pune.', ['lately']),
  g('result', 'noun', 'what happens because of something', 'The lost key is the result of a busy morning.', ['outcome']),
  g('unless', 'conjunction', 'if not', 'Unless you hurry, you will miss the train.'),
  g('as long as', 'conjunction', 'only if', 'You can borrow it as long as you return it.', ['provided that']),
  g('relocate', 'verb', 'move to a new place to live or work', 'The company will relocate its staff to Singapore.', ['move']),
  g('obligation', 'noun', 'something you must do', 'Paying tax is a legal obligation.', ['duty']),
  g('compulsory', 'adjective', 'required by a rule or law', 'Helmets are compulsory on this site.', ['mandatory', 'required'], ['optional']),
  g('forbidden', 'adjective', 'not allowed', 'Photography is forbidden inside the museum.', ['prohibited'], ['permitted']),
  g('advise', 'verb', 'tell someone what you think they should do', 'The doctor advised him to rest.', ['recommend']),
  g('process', 'noun', 'a series of steps that lead to a result', 'The approval process takes two weeks.', ['procedure']),
  g('produce', 'verb', 'make or grow something', 'The factory produces ten thousand cars a year.', ['manufacture']),
  g('deliver', 'verb', 'take something to the person who ordered it', 'The parcel was delivered on Tuesday.'),
  g('export', 'verb', 'sell goods to other countries', 'India exports tea to many countries.', undefined, ['import']),
  g('colleague', 'noun', 'a person you work with', 'My colleague helped me prepare the report.', ['co-worker']),
  g('neighbour', 'noun', 'a person who lives near you', 'Our neighbour waters the plants when we travel.'),
  g('attract', 'verb', 'make people want to come or look', 'The festival attracts thousands of visitors.', ['draw']),
  g('crowded', 'adjective', 'full of people', 'The market is crowded on Sundays.', undefined, ['empty']),
  g('announce', 'verb', 'say something officially to the public', 'The company announced a new product.'),
  g('mention', 'verb', 'say something briefly', 'She mentioned that she was leaving.'),
  g('reply', 'verb', 'answer', 'He replied within an hour.', ['answer']),
  g('faulty', 'adjective', 'not working properly', 'The faulty printer was replaced.', ['defective']),
  g('refund', 'noun', 'money paid back to you', 'I asked for a full refund.'),
  g('replacement', 'noun', 'a new item to take the place of an old one', 'The shop sent a replacement.'),
  g('complaint', 'noun', 'a statement that you are not satisfied', 'She made a complaint about the noise.'),
  g('inconvenience', 'noun', 'trouble or difficulty', 'We apologise for the inconvenience.'),
  g('compensation', 'noun', 'money given to make up for a problem', 'The airline offered compensation for the delay.'),
  g('receipt', 'noun', 'a paper that shows you have paid', 'Please keep your receipt.'),
  g('apologise', 'verb', 'say that you are sorry', 'The manager apologised for the mistake.'),
  g('grateful', 'adjective', 'feeling thankful', 'I would be grateful for your help.', ['thankful']),
  g('signpost', 'verb', 'tell the audience what will come next in a talk', 'Good speakers signpost their talks.'),
  g('overview', 'noun', 'a short general description', 'She gave an overview of the project.', ['summary']),
  g('figures', 'noun', 'numbers and data', 'The sales figures look encouraging.', ['numbers']),
  g('commute', 'verb', 'travel regularly between home and work', 'He commutes to Chennai by train.'),
  g('put through', 'phrase', 'connect a caller to another person', 'I will put you through to Accounts.'),
  g('reservation', 'noun', 'a booking', 'I have a reservation for two nights.', ['booking']),
  g('cancel', 'verb', 'decide that something will not happen', 'We had to cancel the meeting.', ['call off']),
  g('postpone', 'verb', 'move to a later time', 'The match was postponed until Sunday.', ['delay']),
  g('overbooked', 'adjective', 'having more bookings than places', 'The flight was overbooked.'),
  g('fare', 'noun', 'the price of a journey', 'The train fare is 400 rupees.'),
  g('itinerary', 'noun', 'a plan of a journey', 'Our itinerary includes Jaipur and Agra.'),
  g('refundable', 'adjective', 'able to be paid back', 'The ticket is refundable up to 48 hours before travel.', undefined, ['non-refundable']),
  g('hold', 'verb', 'wait on the phone without ending the call', 'Please hold while I put you through.', ['wait']),
  g('main idea', 'phrase', 'the most important point of a text', 'The main idea of the article is that remote work is growing.', ['gist']),
  g('in my opinion', 'phrase', 'used to say what you personally think', 'In my opinion, public transport should be cheaper.', ['I think']),
  g('skim', 'verb', 'read quickly to get the main idea', 'Skim the text before you answer the questions.'),
  g('scan', 'verb', 'look quickly for a specific piece of information', 'Scan the timetable for the 9 am train.'),
  g('survey', 'noun', 'a set of questions asked to many people', 'A survey showed that most people prefer email.'),
  g('flexible', 'adjective', 'able to change easily', 'We offer flexible working hours.', undefined, ['rigid']),
  g('meticulous', 'adjective', 'very careful about details', 'He is meticulous about his notes.', ['careful']),
  g('workforce', 'noun', 'all the people who work for a company', 'The workforce has grown by ten per cent.', ['staff']),
  g('enquire', 'verb', 'ask for information', 'I am writing to enquire about your courses.', ['inquire']),
  g('regarding', 'preposition', 'about', 'I am writing regarding your invoice.', ['concerning']),
  g('unacceptable', 'adjective', 'not good enough to be allowed', 'The delay was unacceptable.'),
  g('resolve', 'verb', 'find a solution to a problem', 'We hope to resolve the matter quickly.', ['solve']),
  g('moreover', 'adverb', 'in addition (formal)', 'The room was dirty; moreover, it was noisy.', ['furthermore']),
  g('therefore', 'adverb', 'for that reason', 'The train was late; therefore, I missed the meeting.', ['consequently']),
];
