import { answer, type Answer, type Exercise } from '../src/core';

/** An answer that is correct for any exercise type (used by tests that "play" content). */
export function correctAnswer(e: Exercise): Answer {
  switch (e.type) {
    case 'letter_trace':
      return answer.trace(1);
    case 'picture_match':
    case 'listen_tap':
    case 'sound_discrimination':
    case 'multiple_choice':
    case 'preposition_choice':
      return answer.index(e.answerIndex);
    case 'phonics_sound':
      return e.mode === 'learn' ? answer.ack() : answer.index(e.answerIndex ?? 0);
    case 'translate_tiles':
      return answer.tiles(e.answer);
    case 'sentence_order':
      return answer.tiles(e.tokens);
    case 'spell_word':
      return answer.tiles(e.word.split(''));
    case 'cloze':
      return answer.text(e.answer);
    case 'type_answer':
    case 'dictation':
      return answer.text(e.acceptedAnswers[0]!);
    case 'tense_transform':
      return e.options ? answer.index(e.options.indexOf(e.acceptedAnswers[0]!)) : answer.text(e.acceptedAnswers[0]!);
    case 'conversation_scenario':
      return answer.picks(e.turns.filter((t) => t.choices).map((t) => t.choices!.findIndex((c) => c.correct)));
    case 'reading_comprehension':
    case 'listening_comprehension':
      return answer.picks(e.questions.map((q) => q.answerIndex));
    case 'synonym_match':
    case 'antonym_match':
      return answer.pairs(e.pairs.map((_, i) => i));
    case 'error_spotting':
      return answer.index(e.errorIndex);
    case 'speak_word':
    case 'speak_sentence':
      return answer.speech([e.target]);
    case 'guided_writing':
    case 'essay':
      return answer.writing(e.modelAnswer);
    case 'grammar_note':
      return answer.ack();
  }
}

/** An answer that is wrong for the exercise (when the type has a wrong answer). */
export function wrongAnswer(e: Exercise): Answer {
  switch (e.type) {
    case 'letter_trace':
      return answer.trace(0.1);
    case 'picture_match':
    case 'listen_tap':
    case 'sound_discrimination':
    case 'multiple_choice':
    case 'preposition_choice':
      return answer.index((e.answerIndex + 1) % e.options.length);
    case 'phonics_sound':
      return answer.index(((e.answerIndex ?? 0) + 1) % (e.options?.length ?? 2));
    case 'tense_transform':
      return e.options ? answer.index((e.options.indexOf(e.acceptedAnswers[0]!) + 1) % e.options.length) : answer.text('zzz qqq');
    case 'error_spotting':
      return answer.index((e.errorIndex + 1) % e.tokens.length);
    case 'conversation_scenario':
      return answer.picks(e.turns.filter((t) => t.choices).map((t) => t.choices!.findIndex((c) => !c.correct)));
    case 'reading_comprehension':
    case 'listening_comprehension':
      return answer.picks(e.questions.map((q) => (q.answerIndex + 1) % q.options.length));
    case 'synonym_match':
    case 'antonym_match':
      return answer.pairs(e.pairs.map((_, i) => (i + 1) % e.pairs.length));
    case 'translate_tiles':
      return answer.tiles([...e.answer].reverse().concat(['zzz']));
    case 'sentence_order':
      return answer.tiles([...e.tokens].reverse().concat(['zzz']));
    case 'spell_word':
      return answer.tiles(['z', 'z']);
    case 'speak_word':
    case 'speak_sentence':
      return answer.speech(['zzz qqq xxx']);
    case 'guided_writing':
    case 'essay':
      return answer.writing('bad');
    default:
      return answer.text('zzz qqq');
  }
}
