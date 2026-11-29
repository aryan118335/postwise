import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { colors, radius, spacing } from '@/constants/design-system';

export interface PostOfficeCardRecord {
  id: string;
  officeName: string;
  pincode: string;
  officeType: 'HO' | 'SO' | 'BO';
  deliveryStatus: 'Delivery' | 'Non-Delivery';
  division: string;
  region: string;
  circle: string;
  taluk?: string;
  district: string;
  state: string;
}

export interface PostOfficeCardProps {
  office: PostOfficeCardRecord;
  onPress?: () => void;
  onVerifyPress?: () => void;
}

const OFFICE_TYPE_LABELS: Record<PostOfficeCardRecord['officeType'], string> = {
  HO: 'Head Office (HO)',
  SO: 'Sub Office (SO)',
  BO: 'Branch Office (BO)',
};

export function PostOfficeCard({ office, onPress, onVerifyPress }: PostOfficeCardProps) {
  const isDelivery = office.deliveryStatus === 'Delivery';

  return (
    <AppCard
      onPress={onPress}
      accessibilityLabel={`${office.officeName}, PIN ${office.pincode}, ${office.district}, ${office.state}`}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View style={styles.titleBlock}>
            <AppText variant="subheading" weight="bold" style={styles.officeName}>
              {office.officeName}
            </AppText>
            <AppText variant="bodySmall" color={colors.textSecondary}>
              {office.district}, {office.state}
            </AppText>
          </View>

          <View style={styles.pinBadge}>
            <AppText variant="label" weight="bold" color={colors.primary}>
              {office.pincode}
            </AppText>
          </View>
        </View>

        <View style={styles.badgesRow}>
          <View style={styles.typeChip}>
            <SymbolView
              name={{ ios: 'building.2.fill', android: 'local_post_office', web: 'local_post_office' }}
              size={12}
              tintColor={colors.primaryBlue}
            />
            <AppText variant="caption" weight="semibold" color={colors.primaryBlue}>
              {OFFICE_TYPE_LABELS[office.officeType]}
            </AppText>
          </View>

          <View
            style={[
              styles.deliveryChip,
              { backgroundColor: isDelivery ? colors.successLight : colors.warningLight },
            ]}>
            <SymbolView
              name={{
                ios: isDelivery ? 'shippingbox.fill' : 'tray.fill',
                android: isDelivery ? 'local_shipping' : 'inbox',
                web: isDelivery ? 'local_shipping' : 'inbox',
              }}
              size={12}
              tintColor={isDelivery ? colors.success : colors.warning}
            />
            <AppText
              variant="caption"
              weight="semibold"
              color={isDelivery ? colors.success : colors.warning}>
              {office.deliveryStatus}
            </AppText>
          </View>
        </View>

        <View style={styles.metaGrid}>
          <MetaItem label="Division" value={office.division} />
          <MetaItem label="Region" value={office.region} />
          <MetaItem label="Circle" value={office.circle} />
          {office.taluk ? <MetaItem label="Taluk / Block" value={office.taluk} /> : null}
        </View>

        {onVerifyPress ? (
          <View style={styles.actionsRow}>
            <AppButton
              title="Verify Address with This PIN"
              variant="secondary"
              size="small"
              fullWidth
              onPress={onVerifyPress}
              leftIcon={
                <SymbolView
                  name={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }}
                  size={15}
                  tintColor={colors.primary}
                />
              }
            />
          </View>
        ) : null}
      </View>
    </AppCard>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaItem}>
      <AppText variant="caption" color={colors.textMuted}>
        {label}
      </AppText>
      <AppText variant="caption" weight="medium" color={colors.textPrimary} numberOfLines={1}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  officeName: {
    color: colors.textPrimary,
  },
  pinBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  deliveryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  metaItem: {
    minWidth: '42%',
    flex: 1,
    gap: 2,
  },
  actionsRow: {
    paddingTop: spacing.xs,
  },
});
