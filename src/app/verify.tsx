import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DisclaimerBanner, VerificationBadge } from '@/components/postal';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { colors, radius, spacing } from '@/constants/design-system';
import { POSTAL_AREA_DISCLAIMER, verifyAddress } from '@/services/addressVerification';
import { saveSearchHistoryItem } from '@/services/searchHistory';
import type { AddressVerificationResult, FieldComparison } from '@/types/verification';

export default function VerifyScreen() {
  const params = useLocalSearchParams<{
    pincode?: string;
    district?: string;
    state?: string;
    locality?: string;
  }>();

  const [pincode, setPincode] = useState(typeof params.pincode === 'string' ? params.pincode : '');
  const [district, setDistrict] = useState(typeof params.district === 'string' ? params.district : '');
  const [state, setState] = useState(typeof params.state === 'string' ? params.state : '');
  const [locality, setLocality] = useState(typeof params.locality === 'string' ? params.locality : '');
  const [pincodeError, setPincodeError] = useState<string | undefined>();
  const [result, setResult] = useState<AddressVerificationResult | null>(null);

  useEffect(() => {
    if (typeof params.pincode === 'string' && params.pincode.trim()) {
      setPincode(params.pincode);
      setDistrict(typeof params.district === 'string' ? params.district : '');
      setState(typeof params.state === 'string' ? params.state : '');
      setLocality(typeof params.locality === 'string' ? params.locality : '');
      setPincodeError(undefined);
    }
  }, [params.pincode, params.district, params.state, params.locality]);

  const handleVerify = () => {
    const trimmedPin = pincode.trim();
    if (!trimmedPin) {
      setPincodeError('Please enter a 6-digit PIN code to verify.');
      return;
    }

    setPincodeError(undefined);
    const verification = verifyAddress({
      pincode: trimmedPin,
      district: district.trim() || undefined,
      state: state.trim() || undefined,
      locality: locality.trim() || undefined,
    });
    setResult(verification);

    void saveSearchHistoryItem({
      type: 'address_verify',
      query: verification.normalizedPincode ?? trimmedPin,
      pincode: verification.normalizedPincode ?? undefined,
      district: verification.matchedDistrict ?? (district.trim() || undefined),
      state: verification.matchedState ?? (state.trim() || undefined),
      officeName: verification.matchedOfficeNames[0],
      officeCount: verification.matchedOfficeCount,
      verificationStatus: verification.status,
    });
  };

  const handleClear = () => {
    setPincode('');
    setDistrict('');
    setState('');
    setLocality('');
    setPincodeError(undefined);
    setResult(null);
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.container}>
        <View style={styles.header}>
          <AppText variant="heading" color={colors.primary}>
            Address Verification
          </AppText>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            Cross-check a PIN code against district, state, and locality/post office records.
          </AppText>
        </View>

        <AppCard>
          <View style={styles.form}>
            <AppInput
              label="PIN Code *"
              placeholder="6-digit PIN (e.g. 110001)"
              value={pincode}
              onChangeText={(text) => {
                setPincode(text);
                if (pincodeError) setPincodeError(undefined);
              }}
              error={pincodeError}
              keyboardType="number-pad"
              maxLength={6}
            />

            <AppInput
              label="District"
              placeholder="e.g. New Delhi, Mumbai, Bengaluru Urban"
              value={district}
              onChangeText={setDistrict}
            />

            <AppInput
              label="State / Union Territory"
              placeholder="e.g. Delhi, Maharashtra, Karnataka"
              value={state}
              onChangeText={setState}
            />

            <AppInput
              label="Locality / Post Office (Optional)"
              placeholder="e.g. Connaught Place, Nariman Point"
              value={locality}
              onChangeText={setLocality}
            />

            <View style={styles.buttonRow}>
              <AppButton
                title="Verify Postal Area"
                variant="primary"
                onPress={handleVerify}
                style={styles.primaryBtn}
              />
              <AppButton
                title="Clear"
                variant="outline"
                onPress={handleClear}
              />
            </View>
          </View>
        </AppCard>

        {result ? (
          <View style={styles.resultSection}>
            <AppCard>
              <View style={styles.resultBody}>
                <View style={styles.resultHeader}>
                  <VerificationBadge status={result.status} />
                  {result.matchedOfficeCount > 0 ? (
                    <AppText variant="caption" weight="semibold" color={colors.primaryBlue}>
                      {result.matchedOfficeCount}{' '}
                      {result.matchedOfficeCount === 1 ? 'office' : 'offices'} in PIN
                    </AppText>
                  ) : null}
                </View>

                <AppText variant="body" weight="medium" color={colors.textPrimary}>
                  {result.summary}
                </AppText>

                {result.comparisons.length > 0 ? (
                  <View style={styles.comparisonsList}>
                    <AppText variant="label" color={colors.textSecondary}>
                      Field-by-Field Comparison
                    </AppText>
                    {result.comparisons.map((comparison) => (
                      <ComparisonRow key={comparison.field} comparison={comparison} />
                    ))}
                  </View>
                ) : null}

                {result.matchedOfficeNames.length > 0 && result.normalizedPincode ? (
                  <View style={styles.officesPreview}>
                    <AppText variant="caption" weight="semibold" color={colors.textSecondary}>
                      Post Offices under {result.normalizedPincode}
                    </AppText>
                    <AppText variant="bodySmall" color={colors.textPrimary}>
                      {result.matchedOfficeNames.slice(0, 5).join(', ')}
                      {result.matchedOfficeNames.length > 5
                        ? ` (+${result.matchedOfficeNames.length - 5} more)`
                        : ''}
                    </AppText>
                    <AppButton
                      title={`View All Offices for ${result.normalizedPincode}`}
                      variant="secondary"
                      size="small"
                      fullWidth
                      onPress={() =>
                        router.push({
                          pathname: '/search',
                          params: { q: result.normalizedPincode ?? '' },
                        })
                      }
                    />
                  </View>
                ) : null}
              </View>
            </AppCard>

            <DisclaimerBanner
              title="Postal-Area Match vs. Street Deliverability"
              text={result.disclaimer || POSTAL_AREA_DISCLAIMER}
              variant="warning"
            />
          </View>
        ) : (
          <DisclaimerBanner
            title="How Verification Works"
            text={POSTAL_AREA_DISCLAIMER}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

function ComparisonRow({ comparison }: { comparison: FieldComparison }) {
  const statusColors: Record<FieldComparison['status'], { color: string; bg: string; label: string }> = {
    matched: { color: colors.success, bg: colors.successLight, label: 'Match' },
    mismatched: { color: colors.error, bg: colors.errorLight, label: 'Mismatch' },
    missing: { color: colors.warning, bg: colors.warningLight, label: 'Not Provided' },
    not_checked: { color: colors.textSecondary, bg: colors.surfaceSecondary, label: 'Not Checked' },
  };
  const cfg = statusColors[comparison.status];

  return (
    <View style={styles.comparisonRow}>
      <View style={styles.comparisonTop}>
        <AppText variant="label" color={colors.textPrimary}>
          {comparison.label}
        </AppText>
        <View style={[styles.statusTag, { backgroundColor: cfg.bg }]}>
          <SymbolView
            name={{
              ios: comparison.matched ? 'checkmark.circle.fill' : 'info.circle.fill',
              android: comparison.matched ? 'check_circle' : 'info',
              web: comparison.matched ? 'check_circle' : 'info',
            }}
            size={12}
            tintColor={cfg.color}
          />
          <AppText variant="caption" weight="semibold" color={cfg.color}>
            {cfg.label}
          </AppText>
        </View>
      </View>

      <View style={styles.comparisonValues}>
        <AppText variant="caption" color={colors.textSecondary}>
          Supplied: {comparison.supplied ?? '—'}
        </AppText>
        <AppText variant="caption" color={colors.textPrimary}>
          Postal Record: {comparison.expected ?? '—'}
        </AppText>
      </View>

      {comparison.note ? (
        <AppText variant="caption" color={colors.textMuted}>
          {comparison.note}
        </AppText>
      ) : null}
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
  form: {
    gap: spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  primaryBtn: {
    flex: 1,
  },
  resultSection: {
    gap: spacing.md,
  },
  resultBody: {
    gap: spacing.md,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  comparisonsList: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  comparisonRow: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  comparisonTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  comparisonValues: {
    gap: 2,
  },
  officesPreview: {
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
});
