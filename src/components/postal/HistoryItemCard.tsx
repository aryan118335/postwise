import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { colors, layout, radius, spacing } from '@/constants/design-system';

import { VerificationBadge, type VerificationBadgeStatus } from './VerificationBadge';

export interface HistoryItemCardData {
  id: string;
  type: 'pin_search' | 'address_verify';
  query: string;
  pincode?: string;
  district?: string;
  state?: string;
  officeName?: string;
  officeCount?: number;
  verificationStatus?: VerificationBadgeStatus;
  timestamp: number | string;
}

export interface HistoryItemCardProps {
  item: HistoryItemCardData;
  onPress: () => void;
  onDelete?: () => void;
}

function formatTimestamp(value: number | string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function HistoryItemCard({ item, onPress, onDelete }: HistoryItemCardProps) {
  const isVerify = item.type === 'address_verify';
  const subtitleParts = [
    item.officeName,
    item.district,
    item.state,
  ].filter(Boolean);

  return (
    <AppCard
      onPress={onPress}
      accessibilityLabel={`${isVerify ? 'Address verification' : 'PIN search'} for ${item.query}`}>
      <View style={styles.container}>
        <View style={styles.topRow}>
          <View style={styles.typePill}>
            <SymbolView
              name={{
                ios: isVerify ? 'checkmark.shield.fill' : 'magnifyingglass',
                android: isVerify ? 'verified_user' : 'search',
                web: isVerify ? 'verified_user' : 'search',
              }}
              size={12}
              tintColor={isVerify ? colors.accent : colors.primaryBlue}
            />
            <AppText
              variant="caption"
              weight="semibold"
              color={isVerify ? colors.accent : colors.primaryBlue}>
              {isVerify ? 'Verification' : 'PIN Search'}
            </AppText>
          </View>

          <View style={styles.rightMeta}>
            <AppText variant="caption" color={colors.textMuted}>
              {formatTimestamp(item.timestamp)}
            </AppText>
            {onDelete ? (
              <Pressable
                onPress={onDelete}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Delete history item ${item.query}`}
                style={({ pressed }) => [styles.deleteButton, pressed && styles.deletePressed]}>
                <SymbolView
                  name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                  size={16}
                  tintColor={colors.textSecondary}
                />
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.mainRow}>
          <View style={styles.queryBlock}>
            <AppText variant="subheading" weight="bold" color={colors.textPrimary}>
              {item.pincode ?? item.query}
            </AppText>
            {subtitleParts.length > 0 ? (
              <AppText variant="bodySmall" color={colors.textSecondary} numberOfLines={2}>
                {subtitleParts.join(' • ')}
              </AppText>
            ) : null}
            {typeof item.officeCount === 'number' && item.officeCount > 0 ? (
              <AppText variant="caption" color={colors.primaryBlue}>
                {item.officeCount} {item.officeCount === 1 ? 'post office' : 'post offices'} matched
              </AppText>
            ) : null}
          </View>

          {item.verificationStatus ? (
            <VerificationBadge status={item.verificationStatus} compact />
          ) : null}
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  rightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  deleteButton: {
    minWidth: layout.minimumTouchTarget,
    minHeight: layout.minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.sm,
    marginVertical: -spacing.sm,
    borderRadius: radius.full,
  },
  deletePressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  mainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  queryBlock: {
    flex: 1,
    gap: 2,
  },
});
