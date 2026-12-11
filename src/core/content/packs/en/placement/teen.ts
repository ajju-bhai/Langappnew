import type { Exercise, ExerciseDraft, PlacementBank, PlacementItem, PlacementStage, Skill } from '../../../types';
import { ex, question as q } from '../builders';

const { cloze, mc, mcAnswer, tenseTransform: tt, prepositionChoice: pc, sentenceOrder: so, errorSpotting: es, synonymMatch: syn, antonymMatch: ant, reading } = ex;

type Row = [Skill, ExerciseDraft];

/** Build one stage: ids are `pl.<level>.<nn>` (item) and `pl.<level>.<nn>.e` (exercise). */
function stage(levelCode: string, rows: Row[]): PlacementStage {
  const code = levelCode.toLowerCase();
  const items: PlacementItem[] = rows.map(([skill, draft], i) => {
    const id = `en-teen.pl.${code}.${String(i + 1).padStart(2, '0')}`;
    return { id, levelCode, skill, exercise: { ...draft, id: `${id}.e` } as Exercise };
  });
  return { levelCode, items };
}

/**
 * Placement bank for the teen course: 12 auto-gradable items per stage, easiest to hardest.
 * Items are separate from the lesson exercises in teen/t1..t4.
 */
export const bank: PlacementBank = {
  id: 'en-teen-placement',
  track: 'teen',
  stages: [
    stage('T1', [
      ['grammar', cloze('My brother ___ football every Saturday.', 'plays', ['play', 'plays', 'playing'])],
      ['grammar', mc('Choose the correct plural: "two ___".', ['babys', 'babies', 'babyes', 'babis'], 1)],
      ['grammar', pc('The keys are ___ the drawer.', ['in', 'on', 'at'], 'in')],
      ['grammar', es('Their is a cat on the roof.', 0, 'There', '"There is" tells us that something exists. "Their" shows belonging.')],
      ['grammar', cloze('Look! The children ___ in the garden.', 'are playing', ['play', 'are playing', 'plays'])],
      ['grammar', mc('Ask Maya. I gave ___ the book yesterday.', ['she', 'her', 'hers', 'herself'], 1)],
      ['grammar', mc('Which sentence is correct?', ['She eats an apple every day.', 'She eat a apple every day.', 'She eats a apple every day.', 'She eating an apple every day.'], 0)],
      ['vocabulary', ant([['tall', 'short'], ['loud', 'quiet'], ['wide', 'narrow'], ['thick', 'thin']])],
      ['vocabulary', syn([['shut', 'close'], ['present', 'gift'], ['trip', 'journey'], ['choose', 'pick']])],
      ['grammar', so(['My', 'sister', 'is', 'playing', 'the', 'piano', 'now'])],
      ['grammar', cloze('We do not have school ___ Sundays.', 'on', ['in', 'on', 'at'])],
      ['reading', reading('Notice', 'The school library opens at eight o\'clock and closes at four. Students can borrow two books for one week. Silent reading is allowed, but talking is not.', [
        q('When does the library close?', 'At four o\'clock', ['At eight o\'clock', 'At noon', 'At five o\'clock'], 0),
        q('How many books can a student borrow?', 'Two', ['One', 'Three', 'Five'], 1),
      ])],
    ]),
    stage('T2', [
      ['grammar', cloze('We ___ to the beach last Sunday.', 'went', ['go', 'went', 'gone', 'going'])],
      ['grammar', cloze('I was washing the car when it ___ to rain.', 'started', ['starts', 'started', 'was starting'])],
      ['grammar', mc('Which sentence is about a plan you have already decided?', ['I am going to learn the drums.', 'I learn the drums.', 'I learned the drums.', 'I was learning the drums.'], 0)],
      ['grammar', pc('The shop closes ___ nine o\'clock.', ['in', 'on', 'at'], 'at')],
      ['grammar', cloze('Our team is ___ than theirs.', 'better', ['good', 'gooder', 'better', 'best'])],
      ['grammar', pc('We walked ___ the tunnel and came out near the lake.', ['through', 'across', 'along'], 'through')],
      ['grammar', es('Did you saw the match last night?', 2, 'see', 'After "did", use the base verb.')],
      ['grammar', tt('She walks to school.', 'present_simple', 'past_simple', 'Change to the past simple.', ['She walked to school.'], ['She walked to school.', 'She was walk to school.', 'She did walked to school.'])],
      ['grammar', cloze('She was tired, ___ she went to bed early.', 'so', ['so', 'because', 'but', 'or'])],
      ['vocabulary', ant([['possible', 'impossible'], ['polite', 'impolite'], ['legal', 'illegal'], ['regular', 'irregular']])],
      ['vocabulary', mcAnswer('Which word is a stronger way to say "very tired"?', 'exhausted', ['sleepy', 'slow', 'bored'], 2)],
      ['grammar', mc('Which sentence is punctuated correctly?', ['"Where are you going?" asked Mum.', '"Where are you going," asked Mum.', 'Where are you going? asked Mum.', '"Where are you going?", asked Mum.'], 0)],
    ]),
    stage('T3', [
      ['grammar', cloze('I ___ never seen such a beautiful sunset.', 'have', ['have', 'am', 'did', 'had'])],
      ['grammar', es('She has went to the library already.', 2, 'gone', 'The present perfect uses the past participle "gone".')],
      ['grammar', cloze('When we arrived, the film ___ already started.', 'had', ['has', 'had', 'was', 'have'])],
      ['grammar', mc('Which sentence gives strong advice?', ['You should see a doctor.', 'You might see a doctor.', 'You see a doctor.', 'You saw a doctor.'], 0)],
      ['grammar', cloze('The windows ___ cleaned every Friday.', 'are', ['are', 'is', 'were', 'have'])],
      ['grammar', tt('Someone stole my bike.', 'past_simple', 'past_simple', 'Rewrite in the passive voice.', ['My bike was stolen.'], ['My bike was stolen.', 'My bike stole.', 'My bike has stolen.'])],
      ['grammar', cloze('If it rains tomorrow, we ___ stay at home.', 'will', ['will', 'would', 'are', 'had'])],
      ['grammar', cloze('If I had more time, I ___ learn the violin.', 'would', ['will', 'would', 'did', 'am'])],
      ['grammar', mcAnswer('The girl ___ lives next door is my classmate.', 'who', ['which', 'whose', 'whom'], 0)],
      ['vocabulary', mc('Which word is correct? "I hope you enjoy the ___ of the mountains."', ['scene', 'seen', 'sheen', 'seam'], 0)],
      ['vocabulary', mc('Which word is a noun from the verb "decide"?', ['decision', 'decisive', 'decidedly', 'decider'], 0)],
      ['reading', reading('A Short Report', 'Since the school began recycling last year, the amount of rubbish has fallen by a third. Students who have joined the eco club collect paper every Thursday. However, plastic bottles are still a problem, because many of them are left on the playground.', [
        q('What has happened since the school began recycling?', 'There is less rubbish', ['There is more rubbish', 'Nothing has changed', 'The eco club has closed'], 0),
        q('What is still a problem?', 'Plastic bottles', ['Paper', 'Glass', 'Metal'], 1),
      ])],
    ]),
    stage('T4', [
      ['grammar', cloze('If she had studied harder, she ___ the exam.', 'would have passed', ['would pass', 'would have passed', 'will pass', 'had passed'])],
      ['grammar', cloze('He asked me where I ___ the day before.', 'had been', ['was', 'had been', 'am', 'have been'])],
      ['grammar', tt('"I am tired," said Tara.', 'present_simple', 'past_simple', 'Report her words. Start with: Tara said that ...', ['Tara said that she was tired.'], ['Tara said that she was tired.', 'Tara said that she is tired.', 'Tara said that I was tired.'])],
      ['grammar', mc('Which sentence is punctuated correctly?', ['I love reading; my brother prefers films.', 'I love reading, my brother prefers films.', 'I love reading: my brother, prefers films.', 'I love; reading my brother prefers films.'], 0)],
      ['grammar', cloze('My cousin, ___ father is a pilot, lives in Dubai.', 'whose', ['who', 'whose', 'which', 'whom'])],
      ['grammar', es('Had I known about the delay, I would leave earlier.', 7, 'would have left', 'The third conditional needs "would have" + past participle.')],
      ['grammar', mc('Which is the correct passive form? "People say that the castle is haunted."', ['The castle is said to be haunted.', 'The castle says to be haunted.', 'The castle is saying haunted.', 'The castle said to be haunted.'], 0)],
      ['grammar', cloze('Not only ___ the exam, but she also won a prize.', 'did she pass', ['she passed', 'did she pass', 'she did pass', 'passed she'])],
      ['vocabulary', syn([['reluctant', 'unwilling'], ['abundant', 'plentiful'], ['vital', 'essential'], ['ambiguous', 'unclear']])],
      ['vocabulary', mc('Which phrase is formal?', ['I would be grateful if you could reply.', 'Get back to me, okay?', 'Drop me a line asap.', 'Tell me soon.'], 0)],
      ['vocabulary', mc('Which collocation is correct?', ['make a decision', 'do a decision', 'take a decision to make', 'create a decision'], 0)],
      ['reading', reading('Opinion', 'Although some people argue that homework improves discipline, others claim that it causes unnecessary stress. Research suggests that moderate amounts help students revise, whereas excessive homework reduces sleep and interest. Therefore, schools should set tasks that are short, purposeful and varied.', [
        q('What does the writer conclude?', 'Homework should be short, purposeful and varied', ['Homework should be banned', 'Homework should be longer', 'Homework has no effect'], 0),
        q('What does excessive homework reduce?', 'Sleep and interest', ['Discipline and revision', 'Time and money', 'Classroom space'], 1),
      ])],
    ]),
  ],
};
