import type { WritingTask } from '../../src/core';

export const UNIFORM_PROMPT = 'Some people think students should wear school uniforms. Do you agree or disagree? Give reasons for your opinion.';

export const uniformTask: WritingTask = {
  exerciseId: 'fx.uniform',
  genre: 'opinion',
  register: 'neutral',
  prompt: UNIFORM_PROMPT,
  minWords: 200,
  maxWords: 320,
  paragraphs: [4, 5],
  targetVocab: ['uniform', 'equality', 'identity'],
  expectedTense: 'present_simple',
  lang: 'en',
};

export const goodEssay = `School uniforms are a topic that divides parents, teachers and students. In my opinion, students should wear uniforms because they promote equality, save time and build a sense of community. In this essay, I will explain each of these reasons.

First, a uniform removes the pressure to wear expensive clothes. When every student dresses the same way, nobody feels poorer than their classmates, and friendships depend on personality rather than fashion. This equality helps shy students feel more confident at school.

Second, uniforms make mornings easier. Families do not argue about what to wear, and students spend less money on clothes each year. Moreover, a simple routine gives pupils more time to review their homework or to eat a healthy breakfast.

However, critics argue that a uniform limits personal identity and creative expression. Although this concern is understandable, students can still show their individuality through hobbies, hairstyles and the way they speak. Furthermore, they can choose their own clothes at weekends, so freedom is not lost.

In conclusion, school uniforms offer clear benefits for both families and schools. They create equality, save time and strengthen the spirit of the school. Therefore, I believe that every school should keep this tradition.`;

export const poorEssay = `i think uniforms is good. becuase they are nice and alot of students likes it .
my freind dont like uniform he say its bad!!

Nice uniform.

the school have uniform and its very good thing  i like it a lot. I like an uniform and it is is good. it is a lot of good thing about uniform and students wear it every day and the teacher is very happy about it and everybody like it and it is cheap and nice and good and the parents are happy and we dont need to think what to wear every morning because it is already decided by the school and this make life easy for everybody in the family so uniforms is the best thing for school and good for everybody

I wont change my mind`;

/** Informal email that is fine except for the things the targeted fixtures below exercise. */
export const emailTask = (genre: 'email_informal' | 'email_formal' | 'formal_letter', overrides: Partial<WritingTask> = {}): WritingTask => ({
  exerciseId: 'fx.email',
  genre,
  register: genre === 'email_informal' ? 'informal' : 'formal',
  prompt: 'Write an email to your manager about the broken printer in the office.',
  minWords: 40,
  maxWords: 120,
  lang: 'en',
  ...overrides,
});

export const goodFormalEmail = `Dear Ms Rao,

I am writing to report a problem with the printer on the second floor. It has not worked since Monday, and our team cannot print the contracts that clients need to sign.

I would be grateful if you could ask the technician to repair the printer as soon as possible. In addition, please let me know if we may use the printer in the finance office until then.

Thank you for your help.

Yours sincerely,
Daniel Fernandez`;

/** Missing greeting and closing, contractions and slang in a formal task. */
export const badFormalEmail = `The printer is broken and I'm gonna need a new one. We can't print anything, guys, and it's a big problem for the whole team because clients wait for the contracts every day.`;

export const mismatchEmail = `Dear Sir or Madam,

I am writing to complain about the printer in our office, which has not worked for a week. Our clients are waiting for important documents and the delay is causing serious problems.

Please send a technician as soon as possible.

Yours sincerely,
D. Fernandez`;

export const narrativeTask: WritingTask = {
  exerciseId: 'fx.narrative',
  genre: 'narrative',
  register: 'neutral',
  prompt: 'Write a short story about a day at the beach.',
  minWords: 20,
  maxWords: 120,
  expectedTense: 'past_simple',
  lang: 'en',
};

export const mixedTenseNarrative = `Yesterday I walked to the beach with my sister. We found a small boat near the rocks. She is very happy now. We play football on the sand. Then I bought two ice creams. My brother is hungry and he wants lunch.`;

export const longIntroTask: WritingTask = {
  exerciseId: 'fx.longintro',
  genre: 'persuasive',
  register: 'neutral',
  prompt: 'Should cities ban cars from their centres? Write an essay giving your view.',
  minWords: 40,
  maxWords: 200,
  paragraphs: [3, 5],
  lang: 'en',
};

export const longIntroEssay = `Cities around the world face heavy traffic, noisy streets and polluted air, and many mayors now ask whether cars should be banned from city centres because residents complain about health problems and about the time they lose in jams every single morning of the working week.

Banning cars helps the air.

Shops may lose customers.`;

export const overLongText = 'I like to walk in the park every morning before work. The trees are green and the birds sing. After that I buy a coffee and read the news on my phone for a while. Then I take the bus to my office in the centre of the city.';
export const overLongTask: WritingTask = { exerciseId: 'fx.long', genre: 'paragraph', prompt: 'Describe your morning routine.', minWords: 10, maxWords: 20, paragraphs: [2, 3], lang: 'en' };

export const offTopicText = 'Bananas are yellow and monkeys like them very much. The weather in Spain is warm in summer and many tourists visit the beaches.';
export const offTopicTask: WritingTask = { exerciseId: 'fx.off', genre: 'paragraph', prompt: 'Describe the advantages of learning programming at school.', minWords: 10, maxWords: 80, lang: 'en' };
