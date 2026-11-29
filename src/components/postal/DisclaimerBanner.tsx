import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, radius, spacing } from '@/constants/design-system';

export interface DisclaimerBannerProps {
  title?: string;
  text?: string;
  variant?: 'info' | 'warning';
}

const DEFAULT_DISCLAIMER =
  'PostWise checks PIN codes, post offices, districts, and states against official Indian postal-area records. A match confirms postal-area alignment, not street-level or doorstep deliverability.';

export function DisclaimerBanner({
  title = 'Postal-Area Verification Scope',
  text = DEFAULT_DISCLAIMER,
  variant = 'info',
}: DisclaimerBannerProps) {
  const isWarning = variant === 'warning';
  const accentColor = isWarning ? colors.warning : colors.primaryBlue;
  const bgColor = isWarning ? colors.warningLight : colors.primaryLight;

  return (
    <View
      accessible
      accessibilityLabel={`${title}. ${text}`}
      style={[
        styles.container,
        {
          backgroundColor: bgColor,
          borderColor: accentColor,
        },
      ]}>
      <View style={styles.headerRow}>
        <SymbolView
          name={{
            ios: isWarning ? 'exclamationmark.shield.fill' : 'info.circle.fill',
            android: isWarning ? 'policy' : 'info',
            web: isWarning ? 'policy' : 'info',
          }}
          size={16}
          tintColor={accentColor}
        />
        <AppText variant="label" color={accentColor}>
          {title}
        </AppText>
      </View>
      <AppText variant="caption" color={colors.textPrimary} style={styles.bodyText}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  bodyText: {
    lineHeight: 18,
  },
});
