import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { DisclaimerBanner } from '@/components/postal';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { colors, radius, spacing } from '@/constants/design-system';
import { getPostalDataStats } from '@/services/postalSearch';

export default function AboutScreen() {
  const stats = getPostalDataStats();

  return (
    <ScreenContainer scrollable>
      <View style={styles.container}>
        <View style={styles.header}>
          <AppText variant="heading" color={colors.primary}>
            About PostWise
          </AppText>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            Data integrity, verification scope, and open government data attribution.
          </AppText>
        </View>

        <AppCard>
          <View style={styles.cardBody}>
            <View style={styles.sectionTitleRow}>
              <SymbolView
                name={{ ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' }}
                size={20}
                tintColor={colors.primary}
              />
              <AppText variant="subheading" weight="bold">
                What PostWise Does
              </AppText>
            </View>
            <AppText variant="bodySmall" color={colors.textPrimary}>
              PostWise helps users look up Indian PIN codes, inspect post office metadata (Head Office, Sub Office, Branch Office, delivery status, division, region, and circle), and cross-check address fields against genuine postal records.
            </AppText>
            <AppText variant="bodySmall" color={colors.textSecondary}>
              Multiple post offices frequently share a single 6-digit PIN code. PostWise preserves this one-to-many relationship and displays every matching office rather than assuming one office per PIN.
            </AppText>
          </View>
        </AppCard>

        <DisclaimerBanner
          title="Important: Postal-Area Matching vs. Street Deliverability"
          text="A verified or partial match in PostWise confirms that the supplied PIN code, post office, district, or state aligns with official Indian postal-area records. It does NOT guarantee street-level, building-level, or doorstep deliverability."
          variant="warning"
        />

        <AppCard>
          <View style={styles.cardBody}>
            <View style={styles.sectionTitleRow}>
              <SymbolView
                name={{ ios: 'doc.text.fill', android: 'description', web: 'description' }}
                size={20}
                tintColor={colors.primaryBlue}
              />
              <AppText variant="subheading" weight="bold">
                Data Sources & GODL-India Attribution
              </AppText>
            </View>

            <AppText variant="bodySmall" color={colors.textPrimary}>
              Postal directory records are sourced from the Department of Posts (India Post) and the Open Government Data (OGD) Platform India (data.gov.in), published under the Government Open Data License - India (GODL-India).
            </AppText>

            <View style={styles.metaBox}>
              <InfoRow label="Dataset Source" value={stats.source} />
              <InfoRow label="License" value={stats.license} />
              <InfoRow label="Last Updated" value={stats.lastUpdated} />
              <InfoRow label="Total Post Offices" value={String(stats.totalRecords)} />
              <InfoRow label="Unique PIN Codes" value={String(stats.uniquePincodes)} />
              <InfoRow label="States & UTs Covered" value={String(stats.totalStates)} />
              <InfoRow label="Districts Covered" value={String(stats.totalDistricts)} />
            </View>

            <AppText variant="caption" color={colors.textSecondary}>
              PostWise never fabricates PIN codes or post office records. Any PIN not present in the imported dataset is reported as unverified or not found.
            </AppText>
          </View>
        </AppCard>
      </View>
    </ScreenContainer>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <AppText variant="caption" color={colors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="caption" weight="semibold" color={colors.textPrimary}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.base,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  cardBody: {
    gap: spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaBox: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
});
