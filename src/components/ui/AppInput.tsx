import { type ReactNode, useState } from 'react';
import {
  type StyleProp,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';

import { colors, layout, radius, spacing, typography } from '@/constants/design-system';

import { AppText } from './AppText';

export interface AppInputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  leftAccessory?: ReactNode;
  rightAccessory?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  inputWrapperStyle?: StyleProp<ViewStyle>;
}

export function AppInput({
  label,
  helperText,
  error,
  disabled = false,
  leftAccessory,
  rightAccessory,
  containerStyle,
  inputWrapperStyle,
  style,
  editable,
  multiline,
  placeholderTextColor,
  accessibilityLabel,
  accessibilityHint,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const isEditable = !disabled && editable !== false;
  const hasError = Boolean(error);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.inputWrapper,
          multiline && styles.multilineWrapper,
          isFocused && !hasError && styles.focusedWrapper,
          hasError && styles.errorWrapper,
          !isEditable && styles.disabledWrapper,
          inputWrapperStyle,
        ]}>
        {leftAccessory ? <View style={styles.accessory}>{leftAccessory}</View> : null}

        <TextInput
          editable={isEditable}
          multiline={multiline}
          placeholderTextColor={placeholderTextColor ?? colors.textMuted}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={accessibilityHint ?? error ?? helperText}
          accessibilityState={{ disabled: !isEditable }}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            !isEditable && styles.disabledInput,
            style,
          ]}
          {...rest}
        />

        {rightAccessory ? <View style={styles.accessory}>{rightAccessory}</View> : null}
      </View>

      {error ? (
        <AppText variant="caption" color={colors.error} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : helperText ? (
        <AppText variant="caption" color={colors.textSecondary}>
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: spacing.xs,
  },
  label: {
    color: colors.textPrimary,
  },
  inputWrapper: {
    minHeight: layout.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  multilineWrapper: {
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
  },
  focusedWrapper: {
    borderColor: colors.primaryBlue,
    borderWidth: 1.5,
  },
  errorWrapper: {
    borderColor: colors.error,
    borderWidth: 1.5,
  },
  disabledWrapper: {
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.border,
  },
  accessory: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: typography.size.base,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
  multilineInput: {
    minHeight: layout.inputHeight,
    textAlignVertical: 'top',
    paddingVertical: 0,
  },
  disabledInput: {
    color: colors.textMuted,
  },
});
