import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { colors, typography } from '@/constants/design-system';

export type AppTextVariant =
  | 'display'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'bodySmall'
  | 'caption'
  | 'label';

export type AppTextWeight = keyof typeof typography.weight;

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
  weight?: AppTextWeight;
  color?: string;
  align?: TextStyle['textAlign'];
}

export function AppText({
  variant = 'body',
  weight,
  color,
  align,
  style,
  children,
  ...rest
}: AppTextProps) {
  return (
    <Text
      style={[
        styles.base,
        variantStyles[variant],
        weight ? { fontWeight: typography.weight[weight] } : undefined,
        color ? { color } : undefined,
        align ? { textAlign: align } : undefined,
        style,
      ]}
      {...rest}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.textPrimary,
  },
});

const variantStyles = StyleSheet.create({
  display: {
    fontSize: typography.size['4xl'],
    lineHeight: 40,
    fontWeight: typography.weight.bold,
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  heading: {
    fontSize: typography.size['2xl'],
    lineHeight: 32,
    fontWeight: typography.weight.bold,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  subheading: {
    fontSize: typography.size.lg,
    lineHeight: 26,
    fontWeight: typography.weight.semibold,
    color: colors.textPrimary,
  },
  body: {
    fontSize: typography.size.base,
    lineHeight: 24,
    fontWeight: typography.weight.regular,
    color: colors.textPrimary,
  },
  bodySmall: {
    fontSize: typography.size.sm,
    lineHeight: 20,
    fontWeight: typography.weight.regular,
    color: colors.textSecondary,
  },
  caption: {
    fontSize: typography.size.xs,
    lineHeight: 16,
    fontWeight: typography.weight.regular,
    color: colors.textSecondary,
  },
  label: {
    fontSize: typography.size.sm,
    lineHeight: 20,
    fontWeight: typography.weight.semibold,
    color: colors.textPrimary,
  },
});
