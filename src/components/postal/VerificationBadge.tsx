import { SymbolView, type SFSymbol } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, radius, spacing } from '@/constants/design-system';

export type VerificationBadgeStatus = 'verified' | 'partial_match' | 'mismatch' | 'unknown';

export interface VerificationBadgeProps {
  status: VerificationBadgeStatus;
  compact?: boolean;
}

interface StatusStyleConfig {
  label: string;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  iosIcon: SFSymbol;
  androidIcon: string;
}

const STATUS_CONFIG: Record<VerificationBadgeStatus, StatusStyleConfig> = {
  verified: {
    label: 'Postal Area Match',
    backgroundColor: colors.successLight,
    borderColor: colors.success,
    textColor: colors.success,
    iosIcon: 'checkmark.circle.fill',
    androidIcon: 'check_circle',
  },
  partial_match: {
    label: 'Partial Match',
    backgroundColor: colors.warningLight,
    borderColor: colors.warning,
    textColor: colors.warning,
    iosIcon: 'exclamationmark.triangle.fill',
    androidIcon: 'warning',
  },
  mismatch: {
    label: 'Mismatch',
    backgroundColor: colors.errorLight,
    borderColor: colors.error,
    textColor: colors.error,
    iosIcon: 'xmark.circle.fill',
    androidIcon: 'cancel',
  },
  unknown: {
    label: 'Unverified',
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.borderStrong,
    textColor: colors.textSecondary,
    iosIcon: 'questionmark.circle.fill',
    androidIcon: 'help',
  },
};

export function VerificationBadge({ status, compact = false }: VerificationBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={`Verification status: ${config.label}`}
      style={[
        styles.badge,
        compact && styles.badgeCompact,
        {
          backgroundColor: config.backgroundColor,
          borderColor: config.borderColor,
        },
      ]}>
      <SymbolView
        name={{ ios: config.iosIcon, android: config.androidIcon, web: config.androidIcon }}
        size={compact ? 12 : 14}
        tintColor={config.textColor}
      />
      <AppText
        variant="caption"
        weight="semibold"
        color={config.textColor}
        style={compact ? styles.compactText : undefined}>
        {config.label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  badgeCompact: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  compactText: {
    fontSize: 11,
  },
});
