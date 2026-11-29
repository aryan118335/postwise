import { type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';

import { colors, layout, radius, spacing, typography } from '@/constants/design-system';

import { AppText } from './AppText';

export type AppButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type AppButtonSize = 'small' | 'medium' | 'large';

export interface AppButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const textColorByVariant: Record<AppButtonVariant, string> = {
  primary: colors.textOnPrimary,
  secondary: colors.primary,
  outline: colors.primary,
  ghost: colors.primaryBlue,
};

export function AppButton({
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  accessibilityLabel,
  accessibilityState,
  onPress,
  ...rest
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const labelColor = isDisabled && variant !== 'primary' ? colors.textMuted : textColorByVariant[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{
        ...accessibilityState,
        disabled: isDisabled,
        busy: loading,
      }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        sizeContainerStyles[size],
        variantContainerStyles[variant],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        pressed && !isDisabled && variant === 'ghost' && styles.ghostPressed,
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={labelColor}
          accessibilityLabel="Loading"
        />
      ) : (
        <View style={styles.contentRow}>
          {leftIcon ? <View style={styles.iconSlot}>{leftIcon}</View> : null}
          <AppText
            variant="label"
            color={labelColor}
            numberOfLines={1}
            style={[sizeTextStyles[size], textStyle]}>
            {title}
          </AppText>
          {rightIcon ? <View style={styles.iconSlot}>{rightIcon}</View> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.85,
  },
  ghostPressed: {
    backgroundColor: colors.primaryLight,
    opacity: 1,
  },
});

const sizeContainerStyles = StyleSheet.create({
  small: {
    minHeight: layout.minimumTouchTarget,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  medium: {
    minHeight: layout.buttonHeight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  large: {
    minHeight: 56,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
  },
});

const sizeTextStyles = StyleSheet.create({
  small: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  medium: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.semibold,
  },
  large: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.semibold,
  },
});

const variantContainerStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.primaryLight,
  },
  outline: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
});
