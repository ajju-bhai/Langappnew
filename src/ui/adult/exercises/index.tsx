import React from 'react';
import { Text, View } from 'react-native';
import type { Exercise } from '../../../core';
import { useTheme } from '../../theme';
import { Cloze } from './Cloze';
import { ConversationScenario } from './ConversationScenario';
import { GrammarNote } from './GrammarNote';
import { MultipleChoice, SoundPick } from './MultipleChoice';
import { ListenTap, PictureMatch } from './PictureCards';
import { TranslateTiles } from './TranslateTiles';
import { TypeAnswer } from './TypeAnswer';
import type { ExerciseProps } from './types';

export * from './types';
export { MarkdownView } from './GrammarNote';

function Unsupported() {
  const t = useTheme();
  return (
    <View style={{ padding: t.spacing.md }}>
      <Text style={{ fontFamily: t.fonts.body, fontSize: t.text.body, color: t.colors.inkMuted }}>This exercise type is not available on this track. Continue to move on.</Text>
    </View>
  );
}

/** Renders the right component for an exercise. Key it by exercise.id so state resets. */
export function ExerciseView(props: ExerciseProps<Exercise>) {
  const ex = props.exercise;
  switch (ex.type) {
    case 'multiple_choice':
      return <MultipleChoice {...props} exercise={ex} />;
    case 'translate_tiles':
      return <TranslateTiles {...props} exercise={ex} />;
    case 'cloze':
      return <Cloze {...props} exercise={ex} />;
    case 'type_answer':
      return <TypeAnswer {...props} exercise={ex} />;
    case 'picture_match':
      return <PictureMatch {...props} exercise={ex} />;
    case 'listen_tap':
      return <ListenTap {...props} exercise={ex} />;
    case 'sound_discrimination':
      return <SoundPick {...props} exercise={ex} />;
    case 'grammar_note':
      return <GrammarNote {...props} exercise={ex} />;
    case 'conversation_scenario':
      return <ConversationScenario {...props} exercise={ex} />;
    default:
      return <Unsupported />;
  }
}
