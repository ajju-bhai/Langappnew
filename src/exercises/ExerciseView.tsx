import React from 'react';
import { Card, Text } from '@/components';
import type { Exercise } from '@/core';
import { ErrorSpottingView } from './ErrorSpotting';
import { ClozeView, DictationView, TenseTransformView, TypeAnswerView } from './TextExercises';
import { ListenTapView, MultipleChoiceView, PhonicsSoundView, PictureMatchView, PrepositionChoiceView, SoundDiscriminationView } from './ChoiceExercises';
import { ListeningComprehensionView, ReadingComprehensionView } from './Comprehension';
import { ConversationView } from './Conversation';
import { GrammarNoteView } from './GrammarNote';
import { LetterTraceView } from './LetterTrace';
import { MatchPairsView } from './MatchPairs';
import { SpeakSentenceView, SpeakWordView } from './SpeakViews';
import { SentenceOrderView, SpellWordView, TranslateTilesView } from './TilesExercises';
import { WritingTaskView } from './WritingView';
import { copy } from './copy';
import type { ExerciseViewProps } from './types';

/**
 * Renders any exercise. Mount it with `key={exercise.id}` so state resets per exercise.
 * Report answers through `onAnswer`; the player (or placement screen) owns the Check button.
 */
export function ExerciseView(props: ExerciseViewProps) {
  const ex: Exercise = props.exercise;
  switch (ex.type) {
    case 'letter_trace':
      return <LetterTraceView {...props} exercise={ex} />;
    case 'picture_match':
      return <PictureMatchView {...props} exercise={ex} />;
    case 'listen_tap':
      return <ListenTapView {...props} exercise={ex} />;
    case 'sound_discrimination':
      return <SoundDiscriminationView {...props} exercise={ex} />;
    case 'multiple_choice':
      return <MultipleChoiceView {...props} exercise={ex} />;
    case 'translate_tiles':
      return <TranslateTilesView {...props} exercise={ex} />;
    case 'cloze':
      return <ClozeView {...props} exercise={ex} />;
    case 'type_answer':
      return <TypeAnswerView {...props} exercise={ex} />;
    case 'conversation_scenario':
      return <ConversationView {...props} exercise={ex} />;
    case 'grammar_note':
      return <GrammarNoteView {...props} exercise={ex} />;
    case 'phonics_sound':
      return <PhonicsSoundView {...props} exercise={ex} />;
    case 'speak_word':
      return <SpeakWordView {...props} exercise={ex} />;
    case 'speak_sentence':
      return <SpeakSentenceView {...props} exercise={ex} />;
    case 'spell_word':
      return <SpellWordView {...props} exercise={ex} />;
    case 'synonym_match':
    case 'antonym_match':
      return <MatchPairsView {...props} exercise={ex} />;
    case 'tense_transform':
      return <TenseTransformView {...props} exercise={ex} />;
    case 'preposition_choice':
      return <PrepositionChoiceView {...props} exercise={ex} />;
    case 'sentence_order':
      return <SentenceOrderView {...props} exercise={ex} />;
    case 'error_spotting':
      return <ErrorSpottingView {...props} exercise={ex} />;
    case 'reading_comprehension':
      return <ReadingComprehensionView {...props} exercise={ex} />;
    case 'listening_comprehension':
      return <ListeningComprehensionView {...props} exercise={ex} />;
    case 'dictation':
      return <DictationView {...props} exercise={ex} />;
    case 'guided_writing':
    case 'essay':
      return <WritingTaskView {...props} exercise={ex} />;
    default:
      return (
        <Card variant="filled">
          <Text variant="body">{copy.unsupported}</Text>
        </Card>
      );
  }
}
