import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, comingSoonUnit, ex, lesson, unit } from '../builders';
import type { LessonDraft, UnitDraft } from '../builders';
import type { ExerciseDraft } from '../../../types';
import { plus, conv, cz, dict, err, line, mc, note, npc, order, pc, q, say, you } from './b1';

const tt = ex.tenseTransform;

// ------------------------------------------------------------------ U1 narrative tenses

const u1 = unit(
  {
    title: 'Telling a story: narrative tenses',
    description: 'Combine past simple, past continuous, past perfect and past perfect continuous to tell clear, interesting stories.',
    objectives: ['Choose the right past tense for each part of a story', 'Show which event happened first', 'Use used to and would for past habits'],
    kind: 'core',
    goalTags: ['everyday', 'exam'],
  },
  [
    lesson({ title: 'Past simple, continuous and perfect in a story', objectives: ['Set the scene with the past continuous', 'Show earlier events with the past perfect', 'Move the story on with the past simple'], skill: 'grammar', words: ['previously', 'meanwhile'] }, [
      note(
        'Narrative tenses',
        '- **Past simple** moves the story forward: *She opened the door and walked in.*\n- **Past continuous** sets the scene or shows an action in progress: *It was raining, and people were hurrying home.*\n- **Past perfect** (had + past participle) shows something that happened *before* the main events: *When we arrived, the film had already started.*\n- **Past perfect continuous** (had been + -ing) shows a longer activity before a past moment: *He was exhausted because he had been working since dawn.*\n\nTime words: when, while, as, by the time, before, after, already, just, until.\n\nWith *after* and *before* the order is clear, so the past simple is often fine: *After he left, she cried.*'
      ),
      cz('While I ___ for the bus, it started to rain.', 'was waiting', ['waited', 'had waited']),
      cz('When we reached the station, the train ___ already left.', 'had', ['was', 'has']),
      cz('She was tired because she ___ all night.', 'had been working', ['was working', 'worked']),
      cz('He ___ the door when he heard a strange noise.', 'was opening', ['had opened', 'opens']),
      mc('Which sentence shows that the call came first?', 'I had called her before she arrived.', ['I called her before she had arrived.', 'I was calling her before she arrived.', 'I call her before she arrived.']),
      mc('Which sentence sets the scene?', 'The sun was setting and a cool wind was blowing.', ['The sun set and a cool wind blew.', 'The sun had set and a cool wind had blown.', 'The sun sets and a cool wind blows.']),
      tt('She finished the report. Then she went home.', 'past_simple', 'past_perfect', 'Combine with after, using the past perfect for the first action.', ['After she had finished the report, she went home.']),
      tt('I saw him at the party. He was dancing.', 'past_simple', 'past_continuous', 'Combine into one sentence with when.', ['When I saw him at the party, he was dancing.', 'I saw him at the party when he was dancing.']),
      err('When I arrived, the meeting already started.', 6, 'had started', 'The meeting began before I arrived, so use the past perfect: had already started.'),
      err('While she was cooking, she has burnt her hand.', 5, "Delete 'has'", 'Use the past simple for the interrupting action: she burnt her hand.'),
      order('By the time we got there, the shop had closed.', ['has', 'was']),
    ]),
    lesson({ title: 'Habits in the past and story language', objectives: ['Use used to and would', 'Add detail with the past perfect continuous', 'Link events with time words'], skill: 'grammar' }, [
      note(
        'Past habits',
        '**used to + base verb** = a past habit or state that is no longer true: *I used to live in Madurai.* *She did not use to like coffee.*\n\n**would + base verb** = repeated past actions (not states): *Every summer we would visit my grandparents.*\n\nWe cannot use *would* for states: ~~I would have a bike~~ becomes *I used to have a bike.*\n\n**be used to + -ing** is different: it means you are familiar with something: *I am used to getting up early.*'
      ),
      cz('We ___ play cricket in the street every evening.', 'would', ['were', 'did']),
      cz('She ___ to be shy, but now she loves public speaking.', 'used', ['would', 'was']),
      cz('I am ___ to working long hours; I have done it for years.', 'used', ['use', 'using']),
      mc('Which sentence is correct?', 'I used to have a long commute.', ['I would have a long commute.', 'I was used to have a long commute.', 'I use to have a long commute.']),
      mc('Which sentence describes a repeated action?', 'Every Sunday, my uncle would take us to the beach.', ['My uncle would be tall.', 'My uncle would have a car.', 'My uncle would like beaches.']),
      tt('He lives in Kochi. (before: in Delhi)', 'present_simple', 'past_simple', 'Say where he lived before, with used to.', ['He used to live in Delhi.']),
      err('She did not used to eat fish.', 3, 'use', 'After did not we use the base form: use to.'),
      err('When I was young, I would be afraid of the dark.', 5, 'used to', 'Would is not used for states. Use used to be.'),
      pc('He was exhausted. He had been driving ___ six hours.', 'for', ['since', 'during']),
      dict('She had been waiting for an hour when the bus finally arrived.'),
      order('We would walk to school together every morning.', ['used']),
    ]),
    lesson({ title: 'Reading and listening: a story told well', objectives: ['Follow the order of events', 'Identify tenses in context', 'Retell a story aloud'], skill: 'reading' }, [
      ex.reading('The lost wallet', 'It was a rainy Monday morning, and Arjun was running late. By the time he reached the station, he had already missed his usual train. While he was waiting for the next one, he realised that his wallet was not in his pocket. He had been carrying it when he left the house, so he began to retrace his steps. Ten minutes later a stranger called out. She had found the wallet on a bench and had been looking for its owner. Nothing was missing, not even the money. Arjun thanked her warmly and, for the rest of the day, he kept checking his pockets.', [
        q('Why was Arjun late?', 'He had missed his usual train.', ['He lost the way.', 'He was ill.', 'He forgot his phone.']),
        q('What had the stranger done?', 'She had found the wallet on a bench.', ['She had taken the money.', 'She had called the police.', 'She had followed him home.']),
        q('How did Arjun feel at the end?', 'Grateful but still anxious', ['Angry', 'Bored', 'Disappointed']),
      ]),
      ex.listening(
        [
          line('Sara', 'You will not believe what happened to me yesterday. I was walking home when I heard someone shouting.'),
          line('Tom', 'What was it?'),
          line('Sara', 'A man had locked himself out of his flat, and he had been standing in the rain for an hour. I called a locksmith, and we waited together.'),
          line('Tom', 'That was kind of you.'),
        ],
        [
          q('What was Sara doing when she heard the shouting?', 'Walking home', ['Cooking dinner', 'Waiting for a bus', 'Sleeping']),
          q('How long had the man been waiting?', 'For an hour', ['For ten minutes', 'All night', 'For two days']),
          q('What did Sara do?', 'She called a locksmith.', ['She broke the door.', 'She gave him money.', 'She went home.']),
        ]
      ),
      dict('He had been working all day, so he went to bed early.'),
      dict('When the phone rang, I was making dinner.'),
      say('When we arrived, the film had already started.'),
      say('I was walking home when I saw an old friend.'),
      conv('Telling a friend what happened', [
        npc('You look tired. What happened last night?'),
        you([
          ["I had been working on a report since six, and then the power went out just as I was saving it.", true, 'Past perfect continuous, then past simple, and past continuous for the moment.'],
          ['I have been working on a report since six, and then the power went out.', false, 'This is a past story, so use had been working.'],
          ['I work on a report since six when the power went.', false, 'Use past tenses to tell the story.'],
        ]),
        npc('Oh no! Did you lose it?'),
        you([
          ["Luckily not. I had saved a copy an hour earlier.", true, 'Past perfect shows the earlier action.'],
          ['Luckily not. I saved a copy an hour ago.', false, 'Earlier than a past event needs the past perfect.'],
        ]),
      ]),
    ]),
  ]
);

// ------------------------------------------------------------------ U2 third and mixed conditionals

const u2 = unit(
  {
    title: 'If I had known: third and mixed conditionals',
    description: 'Talk about past regrets, imagined different pasts and their effect on the present.',
    objectives: ['Form the third conditional', 'Use mixed conditionals', 'Express regret with wish and if only'],
    kind: 'core',
    goalTags: ['everyday', 'exam'],
  },
  [
    lesson({ title: 'Third conditional: the past that did not happen', objectives: ['Form If + past perfect, would have + past participle', 'Express regret and criticism', 'Use could have and might have'], skill: 'grammar', words: ['regret', 'hindsight'] }, [
      note(
        'Third conditional',
        '**Form:** If + past perfect, would (not) have + past participle.\n\nWe imagine a different past. The situation is impossible now because it is already finished.\n\n- If I had left earlier, I would have caught the train. (I did not leave earlier, so I missed it.)\n- She would not have been angry if you had told her.\n\nWe can use **could have** (possibility) or **might have** (less certain): *If we had booked earlier, we could have got a discount.*\n\n**Regrets:** I wish I had studied harder. / If only I had listened!'
      ),
      cz('If I ___ the alarm, I would not have been late.', 'had heard', ['heard', 'would have heard']),
      cz('She would have passed if she ___ more.', 'had studied', ['studied', 'would study']),
      cz('If they had left earlier, they ___ the traffic.', 'would have avoided', ['would avoid', 'had avoided']),
      mc('Which sentence is correct?', 'If you had told me, I would have helped.', ['If you would have told me, I would have helped.', 'If you told me, I had helped.', 'If you had told me, I would help.']),
      mc('"If only I had taken the job." This means ...', 'I did not take the job and I regret it.', ['I took the job and I am happy.', 'I will take the job.', 'I am taking the job.']),
      tt('He did not check the figures, so there was a mistake.', 'past_simple', 'past_perfect', 'Rewrite as a third conditional.', ['If he had checked the figures, there would not have been a mistake.', "If he had checked the figures, there wouldn't have been a mistake."]),
      tt('We missed the flight because we got there late.', 'past_simple', 'past_perfect', 'Rewrite as a third conditional.', ['If we had got there on time, we would not have missed the flight.', "If we had got there on time, we wouldn't have missed the flight.", 'If we had not got there late, we would not have missed the flight.', "If we hadn't got there late, we wouldn't have missed the flight."]),
      err('If I would have known, I would have called.', 2, 'had', 'No would in the if-clause: If I had known, ...'),
      err('If she had asked, we will have helped her.', 5, 'would', 'Use would have + past participle in the result clause.'),
      order('If we had booked earlier, we could have got a discount.', ['would', 'booking']),
      pc('I wish I ___ more attention in class.', 'had paid', ['paid', 'would pay']),
    ]),
    lesson({ title: 'Mixed conditionals', objectives: ['Link a past cause to a present result', 'Link a present state to a past result', 'Choose the right pattern'], skill: 'grammar' }, [
      note(
        'Mixed conditionals',
        '**Past cause, present result:** If + past perfect, would + base verb.\n- If I had studied medicine, I would be a doctor now.\n- If she had taken the job, she would live in Singapore today.\n\n**Present state, past result:** If + past simple, would have + past participle.\n- If I were more organised, I would have finished yesterday.\n- If he spoke German, he would have understood the contract.\n\nAsk yourself: when is the condition (past or present), and when is the result?'
      ),
      cz('If I had taken that job, I ___ in Dubai now.', 'would be living', ['would have lived', 'will live']),
      cz('If she were braver, she ___ the risk last year.', 'would have taken', ['would take', 'would be taking']),
      cz('If we had invested in 2015, we ___ rich today.', 'would be', ['would have been', 'are']),
      mc('Which sentence has a past condition and a present result?', 'If I had listened to her, I would not be in this situation.', ['If I listened to her, I would not have been in this situation.', 'If I had listened to her, I would not have been in this situation.', 'If I listen to her, I will not be in this situation.']),
      mc('Which sentence links a present state to a past result?', 'If he were more careful, he would not have broken the screen.', ['If he had been more careful, he would not break the screen.', 'If he is more careful, he will not break the screen.', 'If he were careful, he would not break it tomorrow.']),
      tt('I did not learn French, so I cannot work in Paris now.', 'past_simple', 'past_perfect', 'Rewrite as a mixed conditional.', ['If I had learned French, I could work in Paris now.', 'If I had learnt French, I could work in Paris now.', 'If I had learned French, I would be able to work in Paris now.']),
      err('If I had gone to the gym, I would have been fit now.', 9, 'be', 'The result is in the present, so use would be fit now.'),
      err('If she was my manager, I would have left already.', 2, 'were', 'For an unreal present state use were: If she were my manager ...'),
      ex.synonymMatch([['regret', 'feel sorry about a past action'], ['hindsight', 'understanding after an event'], ['avoid', 'keep away from'], ['invest', 'put money in to make a profit']], ['borrow']),
      order('If I had known about the strike, I would be at home now.', ['knew']),
      dict("If I had saved more, I wouldn't be worried about money now.", ['If I had saved more, I would not be worried about money now.']),
    ]),
    lesson({ title: 'Speaking and reading: what if?', objectives: ['Discuss regrets and turning points', 'Read about a hypothetical history', 'Respond naturally to What if questions'], skill: 'speaking' }, [
      ex.reading('The decision that changed everything', 'In 1998, two students nearly gave up on their search engine idea. They had spent months developing it, but no company wanted to buy it. If they had sold it for a million dollars, as one investor suggested, they would never have built one of the most powerful businesses in the world. Today they say that if they had been less stubborn, they would have missed the biggest opportunity of their lives. Of course, many people with similar ideas did give up, and we will never know what they might have achieved if they had kept going.', [
        q('What did one investor suggest?', 'Selling the idea for a million dollars', ['Closing the company', 'Hiring more students', 'Moving to India']),
        q('What would have happened if they had sold it?', 'They would not have built the business.', ['They would be poor now.', 'They would have changed the name.', 'They would have retired.']),
        q('What does the writer imply about other people?', 'Some gave up and we cannot know what they lost.', ['All of them succeeded.', 'They were not clever.', 'They sold their ideas.']),
      ]),
      say('If I had known about the traffic, I would have taken the metro.'),
      say("If I'd studied harder, I might have got a better grade."),
      say('If I had accepted that offer, I would be living abroad now.'),
      say('I wish I had asked for more details before I signed.'),
      conv('Talking about a missed chance', [
        npc('Did you go to the conference in the end?'),
        you([
          ["No, unfortunately. If I had known about it earlier, I would have registered.", true, 'Third conditional used correctly.'],
          ['No. If I knew about it earlier, I would have registered.', false, 'Use had known in the if-clause for a past situation.'],
          ["No. If I would have known earlier, I would have registered.", false, 'No would in the if-clause.'],
        ]),
        npc('You could still watch the recordings.'),
        you([
          ["That's a good idea. If I'd thought of it, I would have asked you for the link.", true, 'Natural spoken contraction: If I had becomes If I\'d.'],
          ['That is good idea. I think it yesterday.', false, 'Try a full conditional sentence.'],
        ]),
      ]),
    ]),
  ]
);

// ------------------------------------------------------------------ U3 advanced passive

const u3 = unit(
  {
    title: 'Advanced passive: reporting and causative',
    description: 'Use impersonal passives, passives with reporting verbs and the causative have something done in formal and everyday English.',
    objectives: ['Use it is said that and he is said to', 'Use have something done', 'Use passive continuous and perfect forms accurately'],
    kind: 'core',
    goalTags: ['work', 'exam'],
  },
  [
    lesson({ title: 'Reporting passives', objectives: ['Use is said to / is believed to', 'Use it is reported that', 'Choose the correct infinitive'], skill: 'grammar', words: ['allegedly', 'reportedly'] }, [
      note(
        'Impersonal passives',
        'We use these to report general opinion or news without saying who said it.\n\n- **It + passive + that-clause:** It is said that the company will close. / It was reported that two people were injured.\n- **Subject + passive + to-infinitive:** The company is said **to be** in trouble. (present) / The company is said **to have lost** a million. (earlier)\n\nCommon verbs: say, believe, think, expect, report, know, understand, consider.\n\nThis style is common in news and formal writing.'
      ),
      cz('It ___ that the mayor will resign.', 'is believed', ['believes', 'is believing']),
      cz('The CEO is said ___ a very generous person.', 'to be', ['to have be', 'being']),
      cz('The thieves are believed ___ the country last night.', 'to have left', ['to leave', 'to be left']),
      mc('Which sentence is correct?', 'The bridge is expected to open next year.', ['The bridge expects to open next year.', 'The bridge is expected opening next year.', 'It is expected the bridge to open next year.']),
      tt('People say that the film is excellent.', 'present_simple', 'present_simple', 'Rewrite with The film ...', ['The film is said to be excellent.']),
      tt('Experts believe that prices rose last year.', 'present_simple', 'past_simple', 'Rewrite starting with Prices ...', ['Prices are believed to have risen last year.']),
      err('The new model is thought launching in May.', 5, 'to launch', 'Use the to-infinitive after is thought: to launch.'),
      err('It is reported that three people has been injured.', 6, 'have', 'People is plural: have been injured.'),
      order('He is known to have worked for several banks.', ['know', 'working']),
      ex.synonymMatch([['allegedly', 'according to claims, not proved'], ['reportedly', 'according to reports'], ['resign', 'leave a job formally'], ['injure', 'harm physically']], ['approve']),
    ]),
    lesson({ title: 'Have something done and other passives', objectives: ['Use have/get something done', 'Use passive continuous and modal perfect', 'Know when the passive sounds heavy'], skill: 'grammar' }, [
      note(
        'The causative and other forms',
        '**have + object + past participle** = someone else does a service for us: *I had my laptop repaired.* *We are having the kitchen painted.* In spoken English *get* is common: *I got my hair cut.*\n\nIt can also describe bad luck: *She had her wallet stolen.*\n\n**Other passive forms:**\n- Continuous: The road is being repaired.\n- Perfect modal: The report should have been sent yesterday.\n- Passive infinitive: I want to be told immediately.\n- Passive -ing: He hates being interrupted.'
      ),
      cz('I need to ___ my car serviced.', 'have', ['make', 'do']),
      cz('They are having their house ___ next week.', 'painted', ['paint', 'painting']),
      cz('The road ___ at the moment, so please take a different route.', 'is being repaired', ['is repaired', 'repairs']),
      cz('The email should ___ sent yesterday.', 'have been', ['be', 'has been']),
      mc('Which sentence means someone else cut her hair?', 'She had her hair cut.', ['She had cut her hair.', 'She cut her hair.', 'She has cutting hair.']),
      mc('Which sentence is about bad luck?', 'He had his phone stolen on the train.', ['He had his phone repaired.', 'He had his phone delivered.', 'He had a new phone.']),
      tt('A mechanic repaired my bike yesterday.', 'past_simple', 'past_simple', 'Rewrite with had.', ['I had my bike repaired yesterday.']),
      err('We are having our office to be painted.', 5, "Delete 'to be'", 'Use the past participle after the object: having our office painted.'),
      err('She dislikes to be interrupted.', 2, 'being (dislikes being interrupted)', 'After dislike we use an -ing form: being interrupted.'),
      order('The contracts must be signed before the end of the month.', ['must have', 'signing']),
      dict('I am having my passport renewed next month.'),
    ]),
    lesson({ title: 'Reading, listening and speaking: news and services', objectives: ['Understand a news report with passives', 'Order a service', 'Report news in formal language'], skill: 'reading' }, [
      ex.reading('Factory fire investigated', 'A fire broke out at a textile factory in the industrial zone early on Tuesday. It is reported that no one was seriously injured, although twelve workers were treated for smoke inhalation. The cause of the fire is not yet known, but the blaze is believed to have started in the storage area. The factory has been closed while an investigation is carried out. Officials are said to be examining the safety records, and the owner is expected to make a statement tomorrow.', [
        q('How many workers were treated?', 'Twelve', ['Two', 'Fifty', 'None']),
        q('Where did the fire start?', 'It is believed to have started in the storage area.', ['In the canteen', 'In the offices', 'In the car park']),
        q('What is the owner expected to do?', 'Make a statement', ['Reopen the factory', 'Resign', 'Pay compensation today']),
      ]),
      ex.listening(
        [
          line('Customer', "Hello, I'd like to have my suit altered. The trousers are too long."),
          line('Tailor', "Of course. We can have them ready by Friday. Would you like the jacket cleaned as well?"),
          line('Customer', "Yes, please. How much will it cost?"),
          line('Tailor', "Altering the trousers is eight hundred rupees, and the cleaning is three hundred."),
        ],
        [
          q('What does the customer want to have done?', 'Have the trousers altered', ['Buy a new suit', 'Have the jacket repaired', 'Return the suit']),
          q('When will it be ready?', 'On Friday', ['Tomorrow', 'On Monday', 'Today']),
          q('How much is the cleaning?', 'Three hundred rupees', ['Eight hundred rupees', 'Eleven hundred rupees', 'Free']),
        ]
      ),
      say("I'd like to have my suit altered, please."),
      say('The building is believed to have been constructed in 1920.'),
      conv('Arranging a service', [
        npc('Good morning. How can I help?'),
        you([
          ["Good morning. I'd like to have my laptop screen repaired. Do you offer that?", true, 'Correct causative: have + object + past participle.'],
          ['I want that you repair my laptop screen.', false, 'Use have my laptop screen repaired, or Could you repair ...?'],
          ['I would like to repair my laptop screen by you.', false, 'Use the causative: have it repaired.'],
        ]),
        npc('Yes. It would be ready within three days.'),
        you([
          ['Could it be done by Wednesday? I need it for a presentation.', true, 'Polite request with a passive form.'],
          ['You do by Wednesday.', false, 'This is too direct and ungrammatical.'],
        ]),
      ]),
    ]),
  ]
);

// ------------------------------------------------------------------ U4 linking and cohesion

const u4 = unit(
  {
    title: 'Linking ideas: cohesion and discourse markers',
    description: 'Connect sentences and paragraphs with linkers, reference words and sensible punctuation.',
    objectives: ['Use contrast, concession, cause and result linkers accurately', 'Use reference words and substitution', 'Organise a paragraph with discourse markers'],
    kind: 'core',
    goalTags: ['work', 'exam'],
  },
  [
    lesson({ title: 'Contrast, cause and result', objectives: ['Use although, despite, whereas and however', 'Use because of, due to, so and therefore', 'Punctuate linkers'], skill: 'grammar', words: ['nevertheless', 'whereas', 'consequently'] }, [
      note(
        'Linkers',
        '**Contrast and concession**\n- **although / even though + clause:** Although it was expensive, we bought it.\n- **despite / in spite of + noun or -ing:** Despite the rain, we went out.\n- **whereas / while** compare two things: Tea is popular in India, whereas coffee is popular in Italy.\n- **However, / Nevertheless,** start a new sentence: It was cheap. However, the quality was poor.\n\n**Cause and result**\n- **because + clause / because of + noun**\n- **due to + noun:** The match was cancelled due to the weather.\n- **so + result / therefore, / as a result, / consequently,** (formal).\n\nUse a comma after a linker at the start of a sentence, and a semicolon or full stop before it.'
      ),
      cz('___ the heavy traffic, we arrived on time.', 'Despite', ['Although', 'However']),
      cz('___ he was tired, he finished the project.', 'Although', ['Despite', 'Because of']),
      cz('The flight was cancelled ___ the strike.', 'due to', ['because', 'although']),
      cz('Sales fell. ___, the company made a profit.', 'Nevertheless', ['Because', 'Despite']),
      cz('Mumbai is crowded, ___ Shillong is peaceful.', 'whereas', ['despite', 'so that']),
      mc('Which sentence is punctuated correctly?', 'The service was slow; however, the food was excellent.', ['The service was slow, however the food was excellent.', 'The service was slow however, the food was excellent.', 'The service was slow; however the food was excellent.']),
      mc('Which sentence is correct?', 'In spite of being tired, she kept working.', ['In spite of she was tired, she kept working.', 'In spite she was tired, she kept working.', 'In spite being tired, she kept working.']),
      tt('It was raining. We played football.', 'past_continuous', 'past_simple', 'Combine with despite.', ['Despite the rain, we played football.', 'Despite the rain we played football.', 'Despite the raining, we played football.']),
      err('Despite it was late, we continued the meeting.', 0, 'Although', 'Despite is followed by a noun or -ing, not a clause. Use although.'),
      err('Because the strike, the trains were cancelled.', 0, 'Because of', 'Use because of before a noun.'),
      order('The results were disappointing; nevertheless, we learned a lot.', ['despite']),
      ex.synonymMatch([['nevertheless', 'however'], ['consequently', 'as a result'], ['whereas', 'while (comparing)'], ['furthermore', 'in addition']], ['otherwise']),
    ]),
    lesson({ title: 'Reference, substitution and paragraph flow', objectives: ['Avoid repetition with this, that, such and so', 'Use sequencing and summarising markers', 'Repair a choppy paragraph'], skill: 'grammar' }, [
      note(
        'Cohesion',
        '**Reference words** link back to earlier ideas: *The city introduced a congestion charge. This reduced traffic by 15 per cent.* (*This* = the whole idea.)\n\n**Substitution:** do so, one/ones, such, the former / the latter: *Many people want to work from home and are able to do so.*\n\n**Discourse markers**\n- Starting: To begin with, In the first place\n- Adding: Furthermore, In addition, What is more\n- Giving examples: For instance, such as\n- Concluding: To sum up, In conclusion, Overall\n\nVary the markers, and do not use them in every sentence.'
      ),
      cz('Many firms allow staff to work from home, and some even encourage them to do ___.', 'so', ['it', 'such']),
      cz('The council banned plastic bags. ___ has reduced litter.', 'This', ['They', 'Those']),
      cz('There are two options: bus and train. The ___ is cheaper, but the latter is faster.', 'former', ['first one', 'less']),
      mc('Which word best completes: "Prices rose sharply. ___, many families cut their spending."', 'As a result', ['For instance', 'In contrast', 'On the other hand']),
      mc('Which sentence is the best conclusion?', 'To sum up, flexible hours benefit both staff and employers.', ['Also, flexible hours.', 'First, flexible hours.', 'For instance, hours.']),
      mc('Which sentence avoids repetition?', 'Anita bought a car, which she uses every day.', ['Anita bought a car, and Anita uses the car every day.', 'Anita bought a car, Anita uses the car.', 'The car Anita bought it she uses.']),
      err('Despite of the rain, the match went ahead.', 1, "Delete 'of'", 'Despite is not followed by of. Say: Despite the rain, ... or In spite of the rain, ...'),
      err('Moreover, However, the project failed.', 0, "Delete 'Moreover,'", 'Do not stack two linkers. Choose one that fits: However, the project failed.'),
      order('To begin with, the cost of living has risen steeply.', ['begins']),
      dict('In addition, many employees are able to do so from home.'),
      ex.synonymMatch([['furthermore', 'also (formal)'], ['overall', 'considering everything'], ['for instance', 'for example'], ['in contrast', 'on the other hand']], ['meanwhile']),
    ]),
    lesson({ title: 'Reading and listening: a report with linking', objectives: ['Identify the function of linkers', 'Follow the line of argument', 'Speak with discourse markers'], skill: 'reading' }, [
      ex.reading('Four-day week trial', 'A trial of a four-day working week was run by sixty companies. Despite working fewer hours, most employees reported that their productivity was unchanged. In fact, revenue rose slightly at two-thirds of the firms. Nevertheless, some managers found scheduling difficult, particularly in customer service, where staff must be available every day. Consequently, a few companies introduced a rota system. Overall, the trial was judged a success, although experts warn that results may differ in other industries.', [
        q('What happened to productivity?', 'It was mostly unchanged.', ['It fell sharply.', 'It doubled.', 'It was not measured.']),
        q('Why did some companies use a rota?', 'Customer service staff must be available every day.', ['Salaries were lower.', 'Offices were closed.', 'Managers wanted fewer meetings.']),
        q('What does "Nevertheless" signal?', 'A contrast with the previous good news', ['A cause', 'An example', 'A conclusion']),
      ]),
      ex.listening(
        [
          line('Speaker', "I'd like to talk about the new parking rules. To begin with, the charges will rise from next month. This is because the council needs money for repairs. However, residents will get a discount. What is more, the first thirty minutes will be free. To sum up, drivers will pay more, but short visits will cost nothing."),
        ],
        [
          q('Why will the charges rise?', 'The council needs money for repairs.', ['More cars are expected.', 'The streets are wider.', 'Parking is unpopular.']),
          q('Who gets a discount?', 'Residents', ['Visitors', 'Tourists', 'Taxi drivers']),
          q('What is free?', 'The first thirty minutes', ['The whole day', 'Weekends', 'Nothing']),
        ]
      ),
      say('Although the price is high, the quality is excellent.'),
      say('To begin with, I would like to thank you all for coming.'),
      say('Sales rose; as a result, we hired two more people.'),
      conv('Giving a balanced view in a meeting', [
        npc('Do you think we should move the office to the city centre?'),
        you([
          ['There are advantages. To begin with, it would be easier for clients. However, the rent is much higher, so we should compare costs carefully.', true, 'Good use of markers to organise a balanced answer.'],
          ['Yes no maybe. Centre good. Rent bad.', false, 'Use full sentences with linkers.'],
          ['Despite the rent is high, centre is good.', false, 'Despite is followed by a noun or -ing: Although the rent is high ...'],
        ]),
      ]),
    ]),
  ]
);

// ------------------------------------------------------------------ mixed practice lessons

const withLesson = (u: UnitDraft, l: LessonDraft): UnitDraft => ({ ...u, lessons: [...u.lessons, l] });

const mix1 = lesson({ title: 'Mixed practice: narrative tenses', objectives: ['Choose between four past tenses', 'Correct typical mistakes'], skill: 'grammar' }, [
  cz('By the time the guests arrived, we ___ the food.', 'had prepared', ['prepared', 'were preparing']),
  cz('I ___ down the street when I saw an old friend.', 'was walking', ['walked', 'had walked']),
  cz('She ___ for two hours before the doctor called her in.', 'had been waiting', ['waited', 'was waiting']),
  cz('He ___ the door and walked into the room.', 'opened', ['had opened', 'was opening']),
  mc('Which sentence tells us the train left first?', 'When I got to the platform, the train had left.', ['When I got to the platform, the train left.', 'When I got to the platform, the train was leaving.', 'When I got to the platform, the train leaves.']),
  mc('Which sentence is correct?', 'We used to play there when we were kids.', ['We would to play there when we were kids.', 'We use to play there when we were kids.', 'We were used to play there when we were kids.']),
  err('After she had finish her homework, she watched TV.', 3, 'finished', 'Past perfect needs the past participle: had finished.'),
  err('It was raining when we have left the house.', 5, 'left', 'Use the past simple for the single completed action: we left.'),
  tt('He studied for hours. He passed the exam.', 'past_simple', 'past_perfect', 'Combine with because, using the past perfect continuous.', ['He passed the exam because he had been studying for hours.']),
  order('She had been working there for ten years when the company closed.', ['has', 'were']),
]);

const mix2 = lesson({ title: 'Mixed practice: conditionals and regrets', objectives: ['Choose second, third and mixed conditionals', 'Express regret'], skill: 'grammar' }, [
  cz('If I ___ about the meeting, I would have come.', 'had known', ['knew', 'would know']),
  cz('If she ___ the course, she would have a better job now.', 'had finished', ['finished', 'would finish']),
  cz('I wish I ___ more time to travel.', 'had', ['have', 'would have']),
  cz('If only I ___ that email!', "hadn't sent", ["didn't send", "wouldn't send"]),
  mc('Which sentence is a third conditional?', 'If we had left earlier, we would have arrived on time.', ['If we leave earlier, we will arrive on time.', 'If we left earlier, we would arrive on time.', 'If we had left earlier, we would arrive on time.']),
  mc('Which sentence is a mixed conditional?', 'If I had learned to drive, I would be more independent now.', ['If I learn to drive, I will be independent.', 'If I had learned to drive, I would have been independent.', 'If I learned to drive, I would be independent.']),
  err('If I would have studied harder, I would have passed.', 2, 'had', 'No would in the if-clause: If I had studied harder ...'),
  err('If he had been more careful, he would not have the accident.', 9, 'have had', 'Third conditional: would not have had the accident.'),
  tt('We did not book a taxi, so we were late.', 'past_simple', 'past_perfect', 'Rewrite as a third conditional.', ['If we had booked a taxi, we would not have been late.', "If we had booked a taxi, we wouldn't have been late."]),
  order('If I had known, I would have told you.', ['knew']),
]);

const mix3 = lesson({ title: 'Mixed practice: passives and have something done', objectives: ['Use impersonal passives', 'Use the causative'], skill: 'grammar' }, [
  cz('The minister is said ___ resigned last night.', 'to have', ['to has', 'having']),
  cz('It ___ that the company will merge with a rival.', 'is rumoured', ['rumours', 'is rumouring']),
  cz('We had the carpet ___ last week.', 'cleaned', ['clean', 'cleaning']),
  cz('The bridge ___ at the moment, so traffic is slow.', 'is being repaired', ['is repaired', 'repairs']),
  mc('Which sentence means someone else is cutting his hair?', 'He is having his hair cut.', ['He is cutting his hair.', 'He has cut his hair.', 'He had cut hair.']),
  mc('Which sentence is correct?', 'The suspect is believed to be abroad.', ['The suspect believes to be abroad.', 'The suspect is believed being abroad.', 'The suspect is believed be abroad.']),
  tt('People think that the new law will help small firms.', 'present_simple', 'present_simple', 'Rewrite starting with The new law.', ['The new law is thought to help small firms.', 'The new law is thought to be helpful to small firms.']),
  err('I need my passport to renew.', 4, 'renewed', 'Causative: have/get + object + past participle. I need to have my passport renewed.'),
  order('She is believed to have lived in Paris for ten years.', ['believes']),
  dict('He is reported to have left the country last week.'),
]);

const mix4 = lesson({ title: 'Mixed practice: linking and cohesion', objectives: ['Choose the right linker', 'Edit for style'], skill: 'grammar' }, [
  cz('___ working long hours, he found time to exercise.', 'Despite', ['Although', 'However']),
  cz('The product is cheap; ___, it is not very durable.', 'however', ['although', 'because']),
  cz('Prices rose ___ the shortage of materials.', 'due to', ['although', 'whereas']),
  cz('The old system was slow. ___, the new one is fast.', 'In contrast', ['As a result', 'For instance']),
  mc('Which sentence is correct?', 'Although she was nervous, she spoke clearly.', ['Despite she was nervous, she spoke clearly.', 'Although of being nervous, she spoke clearly.', 'In spite she was nervous, she spoke clearly.']),
  mc('Which linker adds an extra point?', 'Furthermore', ['Nevertheless', 'Whereas', 'Consequently']),
  err('The weather was terrible, nevertheless we enjoyed the trip.', 3, 'nevertheless,', 'Use a semicolon or full stop before nevertheless, and a comma after it.'),
  err('He failed the test because of he did not study.', 5, 'because', 'Because of is followed by a noun. Use because he did not study.'),
  order('Despite the high cost, the project was approved.', ['Although']),
  dict('Consequently, the company decided to reduce its prices.'),
]);

const b2Extras: Array<[UnitDraft, Record<string, ExerciseDraft[]>]> = [
  [u1, { 'Reading and listening: a story told well': [mc('"By the time he reached the station, he had missed his train." Which happened first?', 'He missed the train.', ['He reached the station.', 'Both happened at the same time.', 'Neither happened.']), cz('She ___ already left when I called.', 'had', ['was', 'has'])] }],
  [u2, { 'Speaking and reading: what if?': [cz('If she ___ the offer, she would be living in Dubai now.', 'had accepted', ['accepted', 'would accept']), mc('"I wish I had asked for help." The speaker ...', 'regrets not asking.', ['will ask for help.', 'asks for help every day.', 'is asking now.']), dict('If we had known, we would have called earlier.')] }],
  [u3, { 'Reading, listening and speaking: news and services': [mc('"The owner is expected to make a statement." What is true?', 'The owner will probably speak publicly.', ['The owner has already spoken.', 'The owner refuses to speak.', 'Nobody expects anything.']), cz('He is said ___ a very strict boss.', 'to be', ['being', 'to been']), dict('The suspect is believed to have left the country.'), say('I need to have my passport renewed.')] }],
  [u4, { 'Reading and listening: a report with linking': [cz('The results were poor; ___, we learned a lot.', 'nevertheless', ['because', 'despite']), mc('What does "consequently" show?', 'A result of what was said before', ['A contrast', 'An example', 'A new topic'])] }],
];
const y = (u: UnitDraft): UnitDraft => {
  const hit = b2Extras.find(([base]) => base === u);
  return hit ? plus(u, hit[1]) : u;
};

// ------------------------------------------------------------------ U5 writing: the opinion essay

export const MODEL_OPINION_ESSAY = `Should employers allow staff to work from home?

In recent years, remote working has moved from an occasional privilege to an everyday reality for millions of people. Although some managers still prefer a full office, I strongly believe that employers should allow staff to work from home at least part of the week. In this essay, I will explain why this arrangement benefits both employees and companies.

Firstly, working from home saves time and money. Commuting in a large city can take two hours a day, and this time could be spent resting or working. As a result, employees are usually more focused and less stressed. Furthermore, companies can reduce their costs for space and electricity, so the benefit is shared.

Secondly, remote work widens the pool of talent. A firm in Chennai can hire an excellent engineer who lives in a small town, rather than lose that person to a competitor. Consequently, businesses become more competitive.

However, critics argue that teamwork suffers when people are not in the same room. This is a fair point; nevertheless, it can be solved with regular video meetings and a few days together in the office each month. Moreover, many tasks, such as writing and analysis, are done better in quiet surroundings.

In conclusion, the advantages of working from home clearly outweigh the disadvantages. Therefore, I believe that employers should offer flexible arrangements and trust their staff to deliver good results.`;

export const MODEL_OPINION_ESSAY_2 = `Is it better to rent or to buy a home?

Housing is one of the largest decisions in anyone's life, and opinions about it differ widely. Some people argue that buying is always wiser, but I believe that renting is the better choice for many young professionals. In this essay, I will give two reasons for my view and consider the opposite argument.

To begin with, renting offers flexibility. Careers change quickly, and a person who owns a flat may find it difficult to move to a new city for a better job. A tenant, on the other hand, simply gives notice and leaves. This freedom is particularly valuable for people in their twenties and thirties.

In addition, buying a home requires a large amount of money upfront. A deposit, legal fees and repairs can use up years of savings. Instead, a renter can invest that money in education, a business or a pension, which often brings a higher return.

Admittedly, owners build an asset, and they do not pay rent forever. Nevertheless, this advantage only exists if property prices keep rising, and nobody can guarantee that. Furthermore, interest on a loan can be a heavy burden.

To sum up, renting gives freedom and financial flexibility, whereas buying creates risk. For these reasons, I conclude that renting is the more sensible option for most young adults.`;

export const MODEL_OPINION_ESSAY_3 = `Should schools teach financial skills?

Many young people leave school without knowing how to budget, save or borrow wisely. Consequently, they often face serious money problems as adults. I firmly believe that schools should teach basic financial skills, and there are several reasons for this view.

First of all, financial decisions affect everyone. Whether we earn a lot or a little, we must pay bills, manage debt and plan for the future. If students learned these skills early, they would make better choices later. For example, understanding interest could prevent a student from taking an expensive loan.

Secondly, parents cannot always provide this education. Some families are uncomfortable discussing money, and others simply do not know the facts. Therefore, schools are the fairest place to teach it, because every child attends.

Some people claim that the timetable is already full. This is true; however, financial education could replace less useful content, and a short weekly lesson would be enough to start.

In conclusion, teaching money skills in school protects young people and strengthens society. For this reason, governments should add it to the curriculum without delay.`;

const u5 = unit(
  {
    title: 'Writing: the opinion essay',
    description: 'Plan and write a four to five paragraph opinion essay with a clear thesis, developed arguments, a counter-argument and a conclusion.',
    objectives: ['Write a thesis statement', 'Develop paragraphs with reasons and examples', 'Address the opposing view', 'Write an introduction and conclusion'],
    kind: 'writing',
    goalTags: ['exam', 'work'],
  },
  [
    lesson({ title: 'Plan the essay and write a thesis', objectives: ['Analyse the question', 'Write a clear thesis', 'Plan paragraphs'], skill: 'writing', kind: 'write', words: ['thesis', 'argument'] }, [
      note(
        'Structure of an opinion essay',
        '**Introduction (2-3 sentences):** a general statement, your opinion (the thesis), and a plan.\n\n**Body paragraph 1:** reason + explanation + example.\n\n**Body paragraph 2:** second reason + explanation + example.\n\n**Counter-argument paragraph:** Critics argue that ...; however, ...\n\n**Conclusion:** restate your opinion in new words and give a final thought. Do not add new ideas.\n\n**Thesis examples**\n- I strongly believe that governments should invest more in public transport.\n- Although cars are convenient, I would argue that cities should limit them.'
      ),
      mc('Which sentence is the strongest thesis?', 'I believe that schools should teach financial skills because they prepare students for adult life.', ['Money is a topic.', 'Schools exist in every country.', 'Some people like money and some do not.']),
      mc('Which paragraph should answer the opposing view?', 'The paragraph that begins "Critics argue that ..."', ['The first sentence of the essay', 'The last sentence only', 'The title']),
      mc('What belongs in a conclusion?', 'A restatement of your opinion and a final thought', ['A new argument with new facts', 'An apology', 'A list of quotations']),
      cz('Some people argue that homework is useless; ___, I think it builds good habits.', 'however', ['because', 'so']),
      cz('In this essay, I will ___ that cities should ban cars from the centre.', 'argue', ['argument', 'arguing']),
      err('In my opinion, I think that I believe homework is useful.', 3, "Delete 'I think that I believe'", 'Use only one opinion phrase: In my opinion, homework is useful.'),
      err('Firstly, because it saves time. Secondly, because it saves money.', 1, "Delete 'because'", 'These are fragments. Write full sentences: Firstly, it saves time.'),
      order('Critics argue that this is expensive; however, it saves money in the long run.', ['because']),
      ex.guidedWriting({
        prompt: 'Write an introduction (3 or 4 sentences) for an essay answering: "Should cities ban cars from the centre?" Include a general statement, your thesis and a short plan.',
        starters: ['In recent years ...', 'I strongly believe that ...', 'In this essay, I will ...'],
        targetWords: ['pollution', 'public transport', 'argue'],
        minWords: 50,
        maxWords: 90,
        modelAnswer:
          'In recent years, traffic in city centres has become a serious problem for residents and visitors alike. I strongly believe that cities should ban cars from their centres, because this would improve health and make streets safer. In this essay, I will explain these two benefits and then consider the concerns of drivers and shop owners.',
        checklist: ['General statement', 'Clear thesis', 'Plan of the essay'],
      }),
    ]),
    lesson({ title: 'Develop the body paragraphs', objectives: ['Write a topic sentence', 'Support with explanation and example', 'Use cohesive devices'], skill: 'writing', kind: 'write' }, [
      cz('The first reason is cost. ___, public transport is cheaper than owning a car.', 'For example', ['However', 'In conclusion']),
      cz('Remote work saves time. ___, employees feel less stressed.', 'As a result', ['In contrast', 'For instance']),
      mc('Which is the best topic sentence for a paragraph about health benefits?', 'The most important advantage of cycling is its effect on health.', ['Cycling is also a type of sport in some places.', 'I went cycling last week.', 'Bicycles have two wheels.']),
      mc('Which sentence gives an example?', 'For instance, a survey in Bengaluru found that cyclists were healthier.', ['Many people agree.', 'This is a very big topic.', 'It is important.']),
      mc('Which sentence explains a reason?', 'This is because regular exercise lowers the risk of heart disease.', ['This is nice.', 'This is the reason of reasons.', 'Because yes.']),
      err('Secondly, the public transport is cheaper than driving.', 1, "Delete 'the'", 'No article with general plural/uncountable: public transport is cheaper.'),
      err('Moreover, it also reduces pollution too.', 2, "Delete 'also'", 'Do not repeat the idea of addition three times: Moreover, it reduces pollution.'),
      order('For instance, many cities have introduced bus lanes to reduce traffic.', ['introducing']),
      dict('This is mainly because public transport is cheaper and more reliable.'),
      ex.guidedWriting({
        prompt: 'Write one body paragraph (5 or 6 sentences) explaining why public libraries are still important. Use a topic sentence, an explanation and an example.',
        starters: ['One important reason is ...', 'This is because ...', 'For example, ...'],
        targetWords: ['access', 'community', 'resources'],
        minWords: 70,
        maxWords: 120,
        modelAnswer:
          'One important reason why public libraries are still valuable is that they give everyone access to knowledge. Not everybody can afford to buy books or pay for online resources, so a library creates equal opportunities. This is especially true for students from low-income families. For example, many libraries now offer free internet, quiet study rooms and workshops for job seekers. As a result, libraries continue to support the whole community, not only people who read novels.',
        checklist: ['Topic sentence', 'Explanation', 'Example', 'Linking words'],
      }),
    ]),
    lesson({ title: 'Counter-arguments and conclusions', objectives: ['Introduce the opposite view politely', 'Refute it', 'Conclude without new ideas'], skill: 'writing', kind: 'write' }, [
      mc('Which sentence introduces a counter-argument?', 'Admittedly, some people feel that remote work harms teamwork.', ['I like this.', 'Nobody agrees.', 'Everyone knows I am right.']),
      mc('Which phrase starts a conclusion?', 'To sum up,', ['For example,', 'Whereas', 'Despite']),
      cz('Critics may argue that it is expensive. ___, the long-term savings are greater.', 'Nevertheless', ['Because', 'Firstly']),
      cz('In ___, the benefits of flexible work clearly outweigh the risks.', 'conclusion', ['concluding', 'concluded']),
      err('In conclusion, there is also another reason: noise.', 5, "Delete 'another reason: noise'", 'Do not add new ideas in the conclusion.'),
      err('Some people disagree, so they are completely wrong.', 4, 'so', 'Respect the other side: Some people disagree; however, ...'),
      order('Admittedly, this is a valid concern; nevertheless, it can be solved.', ['because']),
      ex.essay({
        genre: 'opinion',
        register: 'neutral',
        prompt: 'Should employers allow staff to work from home? Write an opinion essay giving your view, two reasons, and an answer to the opposite view.',
        minWords: 220,
        maxWords: 320,
        paragraphs: [4, 6],
        targetVocab: ['productive', 'commute', 'flexible', 'competitive'],
        expectedTense: 'present_simple',
        planTips: ['Introduction with a clear thesis', 'Two body paragraphs, each with reason + example', 'One paragraph for the opposite view', 'Conclusion that does not add new points'],
        modelAnswer: MODEL_OPINION_ESSAY,
        checklist: ['Thesis in the introduction', 'Two developed reasons', 'Counter-argument answered', 'Linking words', 'Conclusion'],
      }),
    ]),
    lesson({ title: 'More opinion essays: edit and write', objectives: ['Write complete opinion essays', 'Edit for grammar and style', 'Use a wide range of linkers'], skill: 'writing', kind: 'write' }, [
      err('Firstly, young people spends too much time on screens.', 3, 'spend', 'The subject is plural, so use spend.'),
      err('Moreover, it make them less active.', 2, 'makes', 'It needs makes (third person singular).'),
      mc('Which word is a more formal alternative to "a lot of"?', 'numerous', ['loads of', 'big', 'many many']),
      mc('Which sentence is better academic style?', 'This trend has had a significant effect on public health.', ['This thing has had a big effect on health stuff.', 'This is a super big deal for health.', 'It is awesome for health.']),
      ex.synonymMatch([['numerous', 'many'], ['significant', 'important'], ['outweigh', 'be greater than'], ['admittedly', 'it must be accepted that']], ['rarely']),
      cz('Governments should ___ in public transport rather than new roads.', 'invest', ['investment', 'invested']),
      ex.essay({
        genre: 'opinion',
        register: 'neutral',
        prompt: 'Is it better to rent or to buy a home? Write an opinion essay giving your view and two reasons. Include the opposite view.',
        minWords: 220,
        maxWords: 320,
        paragraphs: [4, 6],
        targetVocab: ['flexibility', 'deposit', 'invest', 'tenant'],
        expectedTense: 'present_simple',
        planTips: ['State your preference in the introduction', 'One paragraph on flexibility, one on cost', 'Mention the advantages of owning and answer them', 'End with a summary'],
        modelAnswer: MODEL_OPINION_ESSAY_2,
        checklist: ['Clear opinion', 'Two reasons with examples', 'Opposite view', 'Conclusion', 'Varied linkers'],
      }),
      ex.essay({
        genre: 'persuasive',
        register: 'neutral',
        prompt: 'Should schools teach financial skills such as budgeting and saving? Write an essay giving your opinion with reasons and examples.',
        minWords: 170,
        maxWords: 300,
        paragraphs: [4, 6],
        targetVocab: ['budget', 'debt', 'curriculum'],
        expectedTense: 'present_simple',
        planTips: ['Open with a problem', 'Give two strong reasons', 'Answer the objection about time', 'Conclude with a call to action'],
        modelAnswer: MODEL_OPINION_ESSAY_3,
        checklist: ['Thesis', 'Two reasons', 'Objection answered', 'Call to action'],
      }),
    ]),
  ]
);

// ------------------------------------------------------------------ coming soon

const soon = [
  comingSoonUnit({ title: 'Phrasal verbs at work and in life', description: 'Common phrasal verbs, separable and inseparable, in everyday and workplace contexts.', objectives: ['Understand common phrasal verbs from context', 'Use separable and inseparable phrasal verbs correctly'], goalTags: ['everyday', 'work'], kind: 'core', skills: ['grammar', 'vocabulary'] }),
  comingSoonUnit({ title: 'Negotiation', description: 'Make offers, bargain, compromise and close a deal in a professional setting.', objectives: ['Make and respond to proposals', 'Compromise politely', 'Confirm an agreement'], goalTags: ['work'], kind: 'goal', skills: ['speaking', 'vocabulary'] }),
  comingSoonUnit({ title: 'Exam essay practice', description: 'Timed essay planning and writing for B2 exams, with scoring tips.', objectives: ['Plan an essay in five minutes', 'Manage time in the exam', 'Check your work'], goalTags: ['exam'], kind: 'goal', skills: ['writing'] }),
  comingSoonUnit({ title: 'Writing: the report', description: 'Write a clear, structured report with headings, findings and recommendations.', objectives: ['Organise a report with headings', 'Present findings objectively', 'Make recommendations'], goalTags: ['work', 'exam'], kind: 'writing', skills: ['writing'] }),
];

export const level: Level = buildLevel(
  'en-adult',
  {
    code: 'B2',
    cefr: 'B2',
    title: 'Fluent and Precise',
    description: 'Tell stories, discuss imaginary pasts, use formal structures and write well-organised opinion essays.',
    canDo: [
      'I can tell a story using a range of past tenses.',
      'I can talk about past regrets and imaginary situations.',
      'I can use passive and reporting structures in news and formal texts.',
      'I can link ideas clearly and write an opinion essay with a counter-argument.',
    ],
    status: 'available',
  },
  [withLesson(y(u1), mix1), withLesson(y(u2), mix2), withLesson(y(u3), mix3), withLesson(y(u4), mix4), u5, ...soon]
);

const g = (word: string, pos: GlossaryEntry['pos'], meaning: string, example: string, synonyms?: string[], antonyms?: string[]): GlossaryEntry => ({
  word, pos, meaning, example, ...(synonyms ? { synonyms } : {}), ...(antonyms ? { antonyms } : {}),
});

export const glossary: GlossaryEntry[] = [
  g('previously', 'adverb', 'before the time you are talking about', 'She had previously worked in Dubai.', ['earlier']),
  g('meanwhile', 'adverb', 'at the same time', 'I cooked; meanwhile, he laid the table.'),
  g('regret', 'noun', 'a feeling of sadness about something you did or did not do', 'My biggest regret is not learning music.'),
  g('hindsight', 'noun', 'understanding something only after it has happened', 'In hindsight, I should have asked for help.'),
  g('invest', 'verb', 'put money into something to make a profit', 'They invested their savings in a small business.'),
  g('allegedly', 'adverb', 'according to claims that have not been proved', 'He allegedly left the building at midnight.'),
  g('reportedly', 'adverb', 'according to reports', 'The factory reportedly employs two thousand people.'),
  g('resign', 'verb', 'leave a job formally', 'The director resigned last week.'),
  g('nevertheless', 'adverb', 'in spite of that', 'It was expensive; nevertheless, we bought it.', ['however']),
  g('whereas', 'conjunction', 'used to compare two different things', 'He likes tea, whereas she prefers coffee.', ['while']),
  g('consequently', 'adverb', 'as a result', 'Sales fell; consequently, staff were reduced.', ['therefore']),
  g('furthermore', 'adverb', 'in addition (formal)', 'The plan is cheap; furthermore, it is quick.', ['moreover']),
  g('thesis', 'noun', 'the main idea an essay argues for', 'Your thesis should appear in the introduction.'),
  g('argument', 'noun', 'a set of reasons that support a point of view', 'The argument for flexible hours is strong.'),
  g('outweigh', 'verb', 'be greater or more important than', 'The benefits outweigh the costs.'),
  g('admittedly', 'adverb', 'used to accept that something is true', 'Admittedly, the plan has some risks.'),
  g('numerous', 'adjective', 'many', 'Numerous studies support this view.', ['many']),
  g('significant', 'adjective', 'important or large enough to matter', 'There was a significant rise in prices.', ['important']),
];
