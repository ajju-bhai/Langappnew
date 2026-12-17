import React, { forwardRef, useState } from 'react';
import { TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Text } from './Text';

export interface TextAreaProps extends Omit<TextInputProps, 'style' | 'multiline'> {
  label: string;
  helper?: string;
  error?: string;
  /** Minimum visible lines. Default 5. */
  minLines?: number;
  /**
   * Counter shown bottom-right. Defaults to "n / maxLength" characters when maxLength is set.
   * Pass your own to show words, e.g. { text: '82 / 150 words', warn: false }.
   */
  counter?: { text: string; warn?: boolean } | null;
  containerStyle?: StyleProp<ViewStyle>;
}

export const TextArea = forwardRef<TextInput, TextAreaProps>(function TextArea(
  { label, helper, error, minLines = 5, counter, containerStyle, editable = true, value, maxLength, onFocus, onBlur, ...input },
  ref,
) {
  const theme = useTheme();
  const { colors } = theme;
  const [focused, setFocused] = useState(false);
  const message = error ?? helper;
  const auto = maxLength !== undefined ? { text: `${(value ?? '').length} / ${maxLength}`, warn: (value ?? '').length >= maxLength } : null;
  const c = counter === undefined ? auto : counter;
  const lineH = theme.type.body.lineHeight;
  return (
    <View style={containerStyle}>
      <Text variant="label" color={error ? 'danger' : 'textMuted'} style={{ marginBottom: theme.spacing.xs }}>
        {label}
      </Text>
      <View
        style={{
          borderRadius: theme.radius.md,
          borderWidth: focused || error ? 2 : 1.5,
          borderColor: error ? colors.danger : focused ? (theme.isKids ? colors.focus : colors.primary) : colors.borderStrong,
          // Teens and adults write on a soft pink (writing) tint.
          backgroundColor: editable ? (theme.isKids ? colors.inputBg : theme.skills.writing.container) : colors.disabledBg,
          paddingHorizontal: theme.spacing.base,
          paddingTop: theme.spacing.md,
          paddingBottom: theme.spacing.sm,
        }}
      >
        <TextInput
          ref={ref}
          maxFontSizeMultiplier={1.3}
          multiline
          textAlignVertical="top"
          accessibilityLabel={label}
          accessibilityHint={message}
          editable={editable}
          value={value}
          maxLength={maxLength}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.primary}
          allowFontScaling
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...input}
          style={[theme.type.body, { color: colors.text, minHeight: lineH * minLines, padding: 0, includeFontPadding: false }]}
        />
        {c ? (
          <Text variant="caption" color={c.warn ? 'warning' : 'textMuted'} align="right" accessibilityLabel={`Count ${c.text}`} style={{ marginTop: theme.spacing.xs }}>
            {c.text}
          </Text>
        ) : null}
      </View>
      {message ? (
        <Text variant="caption" color={error ? 'danger' : 'textMuted'} style={{ marginTop: theme.spacing.xs }}>
          {message}
        </Text>
      ) : null}
    </View>
  );
});
