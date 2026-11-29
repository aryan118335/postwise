import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DisclaimerBanner } from '@/components/postal';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { colors, radius, spacing } from '@/constants/design-system';
import { getPostalDataStats } from '@/services/postalSearch';

const SAMPLE_PINS = [
  { pin: '110001', label: 'New Delhi' },
  { pin: '400001', label: 'Mumbai' },
  { pin: '560001', label: 'Bengaluru' },
  { pin: '600001', label: 'Chennai' },
  { pin: '700001', label: 'Kolkata' },
];

export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const [inputError, setInputError] = useState<string | undefined>();
  const stats = getPostalDataStats();

  const handleQuickSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) {
      setInputError('Enter a 6-digit PIN code, post office, or district.');
      return;
    }
    setInputError(undefined);
    router.push({ pathname: '/search', params: { q: trimmed } });
  };

  const handleSamplePin = (pin: string) => {
    setInputError(undefined);
    router.push({ pathname: '/search', params: { q: pin } });
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.container}>
        {/* Brand Header */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <SymbolView
                name={{
                  ios: 'envelope.badge.shield.half.filled',
                  android: 'mark_email_read',
                  web: 'mark_email_read',
                }}
                size={22}
                tintColor={colors.textOnPrimary}
              />
            </View>
            <View style={styles.brandTextBlock}>
              <AppText variant="heading" color={colors.primary}>
                PostWise
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Indian Postal Intelligence & Verification
              </AppText>
            </View>
          </View>
        </View>

        {/* Quick PIN & Postal Search Card */}
        <AppCard padding="lg" style={styles.heroCard}>
          <View style={styles.heroContent}>
            <View style={styles.heroHeader}>
              <AppText variant="subheading" weight="bold">
                Quick PIN & Post Office Lookup
              </AppText>
              <AppText variant="bodySmall" color={colors.textSecondary}>
                Search by 6-digit PIN code, post office name, district, or state.
              </AppText>
            </View>

            <AppInput
              label="PIN Code or Location"
              placeholder="e.g. 110001 or Connaught Place"
              value={query}
              onChangeText={(text) => {
                setQuery(text);
                if (inputError) setInputError(undefined);
              }}
              error={inputError}
              returnKeyType="search"
              onSubmitEditing={handleQuickSearch}
              leftAccessory={
                <SymbolView
                  name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
                  size={18}
                  tintColor={colors.textSecondary}
                />
              }
            />

            <AppButton
              title="Search Postal Records"
              variant="primary"
              size="medium"
              fullWidth
              onPress={handleQuickSearch}
              rightIcon={
                <SymbolView
                  name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                  size={16}
                  tintColor={colors.textOnPrimary}
                />
              }
            />

            <View style={styles.samplesBlock}>
              <AppText variant="caption" weight="semibold" color={colors.textSecondary}>
                Popular PIN Codes
              </AppText>
              <View style={styles.chipsRow}>
                {SAMPLE_PINS.map((item) => (
                  <Pressable
                    key={item.pin}
                    onPress={() => handleSamplePin(item.pin)}
                    accessibilityRole="button"
                    accessibilityLabel={`Search PIN ${item.pin} for ${item.label}`}
                    style={({ pressed }) => [styles.sampleChip, pressed && styles.chipPressed]}>
                    <AppText variant="caption" weight="semibold" color={colors.primary}>
                      {item.pin}
                    </AppText>
                    <AppText variant="caption" color={colors.textSecondary}>
                      {item.label}
                    </AppText>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </AppCard>

        {/* Action Cards */}
        <View style={styles.section}>
          <AppText variant="label" color={colors.textSecondary}>
            Core Tools
          </AppText>

          <View style={styles.actionsGrid}>
            <AppCard
              onPress={() => router.push('/verify')}
              accessibilityLabel="Verify an address against Indian postal records"
              style={styles.actionCard}>
              <View style={styles.actionCardBody}>
                <View style={[styles.actionIconBox, { backgroundColor: colors.accentLight }]}>
                  <SymbolView
                    name={{
                      ios: 'checkmark.shield.fill',
                      android: 'verified_user',
                      web: 'verified_user',
                    }}
                    size={22}
                    tintColor={colors.accent}
                  />
                </View>
                <View style={styles.actionTextBlock}>
                  <AppText variant="label" weight="bold">
                    Verify Address
                  </AppText>
                  <AppText variant="caption" color={colors.textSecondary}>
                    Cross-check PIN, district, state & locality
                  </AppText>
                </View>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={16}
                  tintColor={colors.textMuted}
                />
              </View>
            </AppCard>

            <AppCard
              onPress={() => router.push('/history')}
              accessibilityLabel="View local search and verification history"
              style={styles.actionCard}>
              <View style={styles.actionCardBody}>
                <View style={[styles.actionIconBox, { backgroundColor: colors.primaryLight }]}>
                  <SymbolView
                    name={{ ios: 'clock.fill', android: 'history', web: 'history' }}
                    size={22}
                    tintColor={colors.primaryBlue}
                  />
                </View>
                <View style={styles.actionTextBlock}>
                  <AppText variant="label" weight="bold">
                    Search History
                  </AppText>
                  <AppText variant="caption" color={colors.textSecondary}>
                    Revisit recent PIN lookups & verifications
                  </AppText>
                </View>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={16}
                  tintColor={colors.textMuted}
                />
              </View>
            </AppCard>
          </View>
        </View>

        {/* Dataset Coverage Card */}
        <AppCard>
          <View style={styles.statsCardBody}>
            <View style={styles.statsHeader}>
              <AppText variant="label" weight="bold" color={colors.primary}>
                Verified Postal Dataset
              </AppText>
              <Pressable onPress={() => router.push('/about')} accessibilityRole="link">
                <AppText variant="caption" weight="semibold" color={colors.primaryBlue}>
                  Source & License
                </AppText>
              </Pressable>
            </View>

            <View style={styles.statsGrid}>
              <StatTile label="Post Offices" value={String(stats.totalRecords)} />
              <StatTile label="Unique PINs" value={String(stats.uniquePincodes)} />
              <StatTile label="States / UTs" value={String(stats.totalStates)} />
              <StatTile label="Districts" value={String(stats.totalDistricts)} />
            </View>

            <AppText variant="caption" color={colors.textSecondary}>
              Source: {stats.source} ({stats.license})
            </AppText>
          </View>
        </AppCard>

        <DisclaimerBanner />
      </View>
    </ScreenContainer>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statTile}>
      <AppText variant="subheading" weight="bold" color={colors.primary}>
        {value}
      </AppText>
      <AppText variant="caption" color={colors.textSecondary}>
        {label}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTextBlock: {
    gap: 2,
  },
  heroCard: {
    borderColor: colors.borderStrong,
  },
  heroContent: {
    gap: spacing.base,
  },
  heroHeader: {
    gap: spacing.xs,
  },
  samplesBlock: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  sampleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  chipPressed: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryBlue,
  },
  section: {
    gap: spacing.sm,
  },
  actionsGrid: {
    gap: spacing.sm,
  },
  actionCard: {
    padding: spacing.base,
  },
  actionCardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  actionIconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextBlock: {
    flex: 1,
    gap: 2,
  },
  statsCardBody: {
    gap: spacing.md,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statTile: {
    flex: 1,
    minWidth: '44%',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 2,
  },
});
