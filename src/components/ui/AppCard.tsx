import { type ReactNode } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { colors, radius, shadows, spacing } from '@/constants/design-system';

export type AppCardPadding = keyof typeof spacing;

export interface AppCardProps {
  children: ReactNode;
  padding?: AppCardPadding;
  style?: StyleProp<ViewStyle>;
  onPress?: PressableProps['onPress'];
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function AppCard({
  children,
  padding = 'base',
  style,
  onPress,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
}: AppCardProps) {
  const cardStyle = [styles.card, { padding: spacing[padding] }, style];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          ...cardStyle,
          pressed && !disabled && styles.pressed,
          disabled && styles.disabled,
        ]}>
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  pressed: {
    opacity: 0.92,
    backgroundColor: colors.surfaceSecondary,
  },
  disabled: {
    opacity: 0.6,
  },
});
