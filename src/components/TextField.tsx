import React, { forwardRef, useState } from 'react';
import { TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { IconButton } from './IconButton';
import { Text } from './Text';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  helper?: string;
  error?: string;
  leadingIcon?: IconName;
  /** Adds a show/hide toggle and secureTextEntry. */
  password?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  { label, helper, error, leadingIcon, password, containerStyle, editable = true, onFocus, onBlur, ...input },
  ref,
) {
  const theme = useTheme();
  const { colors } = theme;
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const border = error ? colors.danger : focused ? (theme.isKids ? colors.focus : colors.primary) : colors.borderStrong;
  const message = error ?? helper;
  return (
    <View style={containerStyle}>
      <Text variant="label" color={error ? 'danger' : 'textMuted'} style={{ marginBottom: theme.spacing.xs }}>
        {label}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: theme.isKids ? 64 : 52,
          paddingHorizontal: theme.spacing.base,
          gap: theme.spacing.sm,
          borderRadius: theme.radius.md,
          borderWidth: focused || error ? 2 : 1.5,
          borderColor: border,
          backgroundColor: editable ? colors.inputBg : colors.disabledBg,
        }}
      >
        {leadingIcon ? <Icon name={leadingIcon} size={20} color={colors.textMuted} /> : null}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={message}
          editable={editable}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.primary}
          secureTextEntry={password ? hidden : input.secureTextEntry}
          allowFontScaling
          maxFontSizeMultiplier={1.3}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...input}
          style={[theme.type.body, { flex: 1, color: colors.text, paddingVertical: theme.spacing.md, includeFontPadding: false }]}
        />
        {password ? <IconButton icon={hidden ? 'eye' : 'eye-off'} label={hidden ? 'Show password' : 'Hide password'} onPress={() => setHidden((h) => !h)} style={{ marginRight: -theme.spacing.md }} /> : null}
      </View>
      {message ? (
        <Text variant="caption" color={error ? 'danger' : 'textMuted'} style={{ marginTop: theme.spacing.xs }} accessibilityLiveRegion={error ? 'polite' : 'none'}>
          {message}
        </Text>
      ) : null}
    </View>
  );
});
