import type { GlossaryEntry, Level } from '../../../types';
import { buildLevel, comingSoonUnit, ex, lesson, unit } from '../builders';
import { conv, cz, dict, err, line, mc, note, npc, order, q, say, you } from './b1';

export const MODEL_HEDGED_PARAGRAPH = `Recent studies suggest that remote work may increase productivity, although the evidence is not yet conclusive. Most of the research appears to rely on self-reported data, which tends to be somewhat optimistic. It seems likely that the benefits depend on the type of work, since tasks that require close collaboration are generally harder to do at a distance. Furthermore, the results could be influenced by the fact that people who choose remote jobs are, on the whole, more independent. Therefore, it would be premature to conclude that working from home is always more effective. More research is needed before firm recommendations can be made.`;

const u1 = unit(
  {
    title: 'Hedging: saying it carefully',
    description: 'Make claims that are precise, cautious and credible in academic and professional English.',
    objectives: ['Soften claims with modal verbs, adverbs and reporting verbs', 'Distinguish a certain claim from a cautious one', 'Write a hedged academic paragraph'],
    kind: 'core',
    goalTags: ['work', 'exam'],
  },
  [
    lesson({ title: 'The language of caution', objectives: ['Use may, might, could and appear to', 'Use probability adverbs and quantifiers', 'Spot over-confident claims'], skill: 'grammar', words: ['hedge', 'tentative', 'conclusive'] }, [
      note(
        'Hedging',
        'Hedging means making a statement less absolute. Academic and professional writers do it because evidence is rarely complete, and over-confident claims are easily challenged.\n\n- **Modal verbs:** may, might, could. *The drug may reduce the risk.*\n- **Lexical verbs:** seem, appear, tend, suggest, indicate. *The data suggest that prices will fall.* *Young people tend to prefer video.*\n- **Adverbs:** probably, possibly, apparently, arguably, generally, relatively, somewhat.\n- **Quantifiers:** some, many, most, a number of, in many cases (not all, always, never).\n- **Phrases:** It seems likely that ... / There is some evidence that ... / To some extent ...\n\nCompare: *Social media destroys concentration.* (absolute) with *Heavy use of social media may reduce concentration in some users.* (hedged)'
      ),
      mc('Which sentence is hedged?', 'Heavy screen use may affect sleep in some children.', ['Screens destroy sleep.', 'Screens always ruin children.', 'Children never sleep after screens.']),
      mc('Which sentence is the most cautious?', 'The results appear to suggest a link, although more research is needed.', ['The results prove a link.', 'The results show a link.', 'The results are a link.']),
      cz('The data ___ that prices will rise next year.', 'suggest', ['prove', 'promise']),
      cz('Students ___ to perform better when they sleep well.', 'tend', ['must', 'want']),
      cz('The new policy has ___ improved morale, but we need more evidence.', 'arguably', ['certainly', 'never']),
      cz('There is ___ evidence that the method works.', 'some', ['every', 'no doubt']),
      mc('Which phrase is NOT a hedge?', 'It is absolutely certain that', ['It seems likely that', 'To some extent,', 'There is some evidence that']),
      tt1('Online learning is better than classroom learning.', 'Rewrite more cautiously (use may).', ['Online learning may be better than classroom learning.', 'Online learning may be better than classroom learning in some cases.']),
      err('This proves that exercise will cure depression.', 1, 'suggests', 'Use a cautious verb: This suggests that exercise may help reduce depression.'),
      err('All teenagers spend too much time online.', 0, 'Many', 'Avoid absolute quantifiers: Many teenagers ...'),
      order('It seems likely that demand will continue to grow.', ['proves']),
      ex.synonymMatch([['tentative', 'not certain'], ['conclusive', 'settled beyond doubt'], ['arguably', 'it can be argued that'], ['premature', 'too early']], ['obvious']),
    ]),
    lesson({ title: 'Hedging in reading and listening', objectives: ['Recognise hedges in academic texts', 'Judge the strength of a claim', 'Take notes on a cautious argument'], skill: 'reading' }, [
      ex.reading('Does background music help us study?', 'Many students believe that listening to music helps them concentrate. The evidence, however, is mixed. Some studies suggest that quiet instrumental music may improve mood and, in certain cases, performance on simple tasks. Nevertheless, music with lyrics appears to interfere with reading and writing, probably because the brain processes words from both sources. It also seems that personality plays a role: people who are easily distracted tend to be affected more. On the whole, researchers argue that there is no single answer, and students should test what works for them.', [
        q('What does the text say about music with lyrics?', 'It appears to interfere with reading and writing.', ['It always improves concentration.', 'It is the best choice for exams.', 'It has been proved harmless.']),
        q('Which statement best reflects the writer\'s conclusion?', 'The effect varies, so students should find what suits them.', ['Music should be banned.', 'Everyone concentrates better with music.', 'Instrumental music is the only good choice.']),
        q('Which phrase shows the writer is cautious about the reason?', 'probably because', ['it is clear that', 'without doubt', 'we know that']),
      ]),
      ex.listening(
        [
          line('Lecturer', "I want to be careful about this finding. The study involved only forty participants, so we should not generalise too much. Nevertheless, the results appear to indicate that short walks can improve creative thinking. It may be that the movement itself is important, or it could simply be the change of scenery. We cannot say for certain."),
        ],
        [
          q('Why is the lecturer cautious?', 'The study was small.', ['The results were negative.', 'The participants were young.', 'The study was too old.']),
          q('What do the results appear to indicate?', 'Short walks may improve creative thinking.', ['Walking always improves memory.', 'Scenery has no effect.', 'Exercise is dangerous.']),
          q('What can the lecturer not say for certain?', 'What exactly causes the improvement', ['That the study took place', 'How many people took part', 'When it was published']),
        ]
      ),
      cz('The study was small, so the findings should be treated ___.', 'with caution', ['with certainty', 'without doubt']),
      mc('Which sentence is hedged?', 'It could be argued that the policy has had a limited effect.', ['The policy has no effect.', 'The policy is a total failure.', 'Nobody believes the policy works.']),
      dict('It would be premature to draw firm conclusions from this data.'),
      dict('The results appear to indicate a modest increase.'),
      mc('A report says "The medicine seems to be effective in most cases." The writer ...', 'is fairly confident but leaves room for exceptions.', ['is certain it always works.', 'says it never works.', 'has no evidence.']),
      cz('We should not ___ too much from such a small sample.', 'generalise', ['generate', 'general']),
    ]),
    lesson({ title: 'Speaking and writing with caution', objectives: ['Disagree tentatively in discussion', 'Write a hedged paragraph', 'Edit overstatements'], skill: 'writing', kind: 'write' }, [
      say('It seems to me that the figures may be slightly overstated.'),
      say('The evidence is not conclusive, so we should be careful.'),
      cz('It would be ___ to draw a firm conclusion so soon.', 'premature', ['previous', 'predictable']),
      say('I would tend to disagree, although I can see your point.'),
      conv('Challenging a claim in a meeting', [
        npc('The data proves that our new app has made customers happier.'),
        you([
          ["It may well have helped, but I'd be cautious about saying it proves anything. The survey was fairly small.", true, 'Tentative, precise and polite.'],
          ['No, you are wrong. The data proves nothing.', false, 'Too absolute and confrontational. Use hedges.'],
          ['Yes, completely. The app is perfect.', false, 'This accepts the over-confident claim without question.'],
        ]),
        npc('Fair point. What would you suggest?'),
        you([
          ["Perhaps we could repeat the survey with a larger group before we draw any conclusions.", true, 'A hedged suggestion.'],
          ['We must repeat everything.', false, 'Too strong. Use perhaps, could, it might be useful ...'],
        ]),
      ]),
      err('Studies prove that coffee prevents heart disease.', 1, 'suggest', 'Use a hedge: Studies suggest that coffee may reduce the risk of heart disease.'),
      mc('Which sentence is the best academic edit of "Technology will definitely replace teachers"?', 'Technology could change the role of teachers in some contexts.', ['Technology replaces teachers.', 'Teachers are dead.', 'Technology will not replace teachers ever.']),
      ex.guidedWriting({
        prompt: 'Rewrite this claim in a cautious, academic way, in three or four sentences: "Social media makes teenagers unhappy. It proves that young people should not use it."',
        starters: ['Some research suggests ...', 'It appears that ...', 'However, ...'],
        targetWords: ['suggest', 'tend', 'evidence'],
        minWords: 50,
        maxWords: 90,
        modelAnswer:
          'Some research suggests that heavy social media use may be linked to lower wellbeing in certain teenagers. However, the evidence is not yet conclusive, and many young people appear to benefit from staying in touch with friends. It seems likely that the effect depends on how, and how long, the platforms are used. Therefore, more research is needed before firm guidelines are recommended.',
        checklist: ['I used may or might.', 'I used a reporting verb such as suggest.', 'I avoided always and never.'],
      }),
      ex.essay({
        genre: 'expository',
        register: 'formal',
        prompt: 'Write a short, cautious academic paragraph about whether remote work increases productivity. Use hedging language and refer to evidence.',
        minWords: 90,
        maxWords: 160,
        paragraphs: [1, 2],
        targetVocab: ['suggest', 'evidence', 'tend'],
        expectedTense: 'present_simple',
        planTips: ['Open with a hedged claim.', 'Mention the limits of the evidence.', 'Qualify with a reason (it depends on ...).', 'Close with a cautious conclusion.'],
        modelAnswer: MODEL_HEDGED_PARAGRAPH,
        checklist: ['At least four hedges', 'No absolute claims', 'Reference to evidence', 'Linking words'],
      }),
    ]),
  ]
);

function tt1(sentence: string, instruction: string, accepted: string[]) {
  return ex.tenseTransform(sentence, 'present_simple', 'present_simple', instruction, accepted);
}

export const level: Level = buildLevel(
  'en-adult',
  {
    code: 'C1',
    cefr: 'C1',
    title: 'Advanced English',
    description: 'Hedging, inversion, nominalisation and academic style.',
    canDo: ['I can express opinions with precision and caution.', 'I can write a structured discursive essay.'],
    status: 'available',
  },
  [
    u1,
    comingSoonUnit({ title: 'Inversion for emphasis', description: 'Rarely had I seen, Not only did she ... and other emphatic structures.', objectives: ['Use negative adverbials with inversion', 'Use inversion in conditionals'], goalTags: ['exam', 'work'], kind: 'core', skills: ['grammar'] }),
    comingSoonUnit({ title: 'Nominalisation', description: 'Turn verbs and adjectives into nouns for a compact, formal style.', objectives: ['Convert clauses into noun phrases', 'Write denser, more formal sentences'], goalTags: ['work', 'exam'], kind: 'core', skills: ['grammar', 'writing'] }),
    comingSoonUnit({ title: 'Academic register', description: 'Vocabulary and style for essays, reports and presentations.', objectives: ['Choose academic vocabulary', 'Avoid informal expressions'], goalTags: ['exam', 'work'], kind: 'core', skills: ['vocabulary', 'writing'] }),
    comingSoonUnit({ title: 'Writing: the discursive essay', description: 'Plan and write a balanced discursive essay on a complex topic.', objectives: ['Compare viewpoints', 'Develop a nuanced argument'], goalTags: ['exam'], kind: 'writing', skills: ['writing'] }),
  ]
);

export const glossary: GlossaryEntry[] = [
  { word: 'hedge', pos: 'verb', meaning: 'make a statement less certain or less direct', example: 'Researchers often hedge their claims.' },
  { word: 'tentative', pos: 'adjective', meaning: 'not certain or final', example: 'The scientists reached a tentative conclusion.', synonyms: ['provisional'], antonyms: ['definite'] },
  { word: 'conclusive', pos: 'adjective', meaning: 'settling a question beyond doubt', example: 'The evidence is not conclusive.', antonyms: ['inconclusive'] },
  { word: 'arguably', pos: 'adverb', meaning: 'it can be argued that', example: 'She is arguably the best engineer on the team.' },
  { word: 'premature', pos: 'adjective', meaning: 'happening or done too early', example: 'It is premature to draw conclusions.', synonyms: ['hasty'] },
  { word: 'generalise', pos: 'verb', meaning: 'say that something is true for everyone or everything on the basis of a few cases', example: 'We should not generalise from one example.' },
];
