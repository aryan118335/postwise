import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DisclaimerBanner, PostOfficeCard } from '@/components/postal';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { colors, radius, spacing } from '@/constants/design-system';
import { searchPostal } from '@/services/postalSearch';
import { saveSearchHistoryItem } from '@/services/searchHistory';
import type { PinSearchResult, PostOfficeRecord } from '@/types/postal';

const QUICK_EXAMPLES = ['110001', '400001', '560001', 'Mumbai', 'Bengaluru'];

export default function SearchScreen() {
  const params = useLocalSearchParams<{ q?: string }>();
  const initialQuery = typeof params.q === 'string' ? params.q : '';

  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<PinSearchResult | null>(null);
  const [inputError, setInputError] = useState<string | undefined>();

  const runSearch = useCallback((rawQuery: string, recordHistory = true) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      setInputError('Enter a 6-digit PIN code or a post office, district, or state name.');
      setResult(null);
      return;
    }

    setInputError(undefined);
    const searchResult = searchPostal(trimmed, 50);
    setResult(searchResult);

    if (recordHistory && searchResult.found) {
      const firstRecord = searchResult.records[0];
      void saveSearchHistoryItem({
        type: 'pin_search',
        query: searchResult.normalizedQuery || trimmed,
        pincode: searchResult.pincode ?? firstRecord?.pincode,
        district: searchResult.district ?? firstRecord?.district,
        state: searchResult.state ?? firstRecord?.state,
        officeName: firstRecord?.officeName,
        officeCount: searchResult.totalCount,
      });
    }
  }, []);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      runSearch(initialQuery, true);
    }
  }, [initialQuery, runSearch]);

  const handleVerifyOffice = (office: PostOfficeRecord) => {
    router.push({
      pathname: '/verify',
      params: {
        pincode: office.pincode,
        district: office.district,
        state: office.state,
        locality: office.officeName,
      },
    });
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.container}>
        <View style={styles.header}>
          <AppText variant="heading" color={colors.primary}>
            PIN & Postal Search
          </AppText>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            Look up genuine Indian post offices by 6-digit PIN code, office name, district, or state.
          </AppText>
        </View>

        <AppCard>
          <View style={styles.searchBox}>
            <AppInput
              label="Search PIN or Location"
              placeholder="e.g. 110001, Connaught Place, Pune"
              value={query}
              onChangeText={(text) => {
                setQuery(text);
                if (inputError) setInputError(undefined);
              }}
              error={inputError}
              returnKeyType="search"
              onSubmitEditing={() => runSearch(query)}
              leftAccessory={
                <SymbolView
                  name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
                  size={18}
                  tintColor={colors.textSecondary}
                />
              }
              rightAccessory={
                query.length > 0 ? (
                  <Pressable
                    onPress={() => {
                      setQuery('');
                      setResult(null);
                      setInputError(undefined);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search query"
                    hitSlop={8}>
                    <SymbolView
                      name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }}
                      size={18}
                      tintColor={colors.textMuted}
                    />
                  </Pressable>
                ) : null
              }
            />

            <AppButton
              title="Find Post Offices"
              variant="primary"
              fullWidth
              onPress={() => runSearch(query)}
            />

            <View style={styles.examplesRow}>
              {QUICK_EXAMPLES.map((example) => (
                <Pressable
                  key={example}
                  onPress={() => {
                    setQuery(example);
                    runSearch(example);
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.exampleChip, pressed && styles.chipPressed]}>
                  <AppText variant="caption" weight="medium" color={colors.primaryBlue}>
                    {example}
                  </AppText>
                </Pressable>
              ))}
            </View>
          </View>
        </AppCard>

        {result ? (
          result.found ? (
            <View style={styles.resultsSection}>
              <View style={styles.resultsHeader}>
                <AppText variant="subheading" weight="bold">
                  {result.totalCount} {result.totalCount === 1 ? 'Post Office' : 'Post Offices'} Found
                </AppText>
                {result.pincode ? (
                  <View style={styles.summaryPill}>
                    <AppText variant="caption" weight="semibold" color={colors.primary}>
                      PIN {result.pincode}
                    </AppText>
                  </View>
                ) : null}
              </View>

              {result.district || result.state ? (
                <AppText variant="bodySmall" color={colors.textSecondary}>
                  {[result.district, result.state].filter(Boolean).join(', ')}
                </AppText>
              ) : null}

              <View style={styles.cardsList}>
                {result.records.map((office) => (
                  <PostOfficeCard
                    key={office.id}
                    office={office}
                    onVerifyPress={() => handleVerifyOffice(office)}
                  />
                ))}
              </View>

              <DisclaimerBanner />
            </View>
          ) : (
            <AppCard>
              <View style={styles.emptyState}>
                <View style={styles.emptyIconBox}>
                  <SymbolView
                    name={{ ios: 'exclamationmark.magnifyingglass', android: 'search_off', web: 'search_off' }}
                    size={26}
                    tintColor={colors.warning}
                  />
                </View>
                <AppText variant="subheading" weight="bold" align="center">
                  No Matching Records
                </AppText>
                <AppText variant="bodySmall" color={colors.textSecondary} align="center">
                  {result.error ??
                    `No post offices matched "${result.query}" in the verified dataset.`}
                </AppText>
              </View>
            </AppCard>
          )
        ) : (
          <AppCard>
            <View style={styles.emptyState}>
              <View style={[styles.emptyIconBox, { backgroundColor: colors.primaryLight }]}>
                <SymbolView
                  name={{ ios: 'mail.and.text.magnifyingglass', android: 'local_post_office', web: 'local_post_office' }}
                  size={26}
                  tintColor={colors.primaryBlue}
                />
              </View>
              <AppText variant="subheading" weight="bold" align="center">
                Search Indian Postal Records
              </AppText>
              <AppText variant="bodySmall" color={colors.textSecondary} align="center">
                Multiple post offices can share one PIN code. Enter a 6-digit PIN or location name to view all matching offices, delivery status, and postal division details.
              </AppText>
            </View>
          </AppCard>
        )}
      </View>
    </ScreenContainer>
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
  searchBox: {
    gap: spacing.md,
  },
  examplesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  exampleChip: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  chipPressed: {
    opacity: 0.75,
  },
  resultsSection: {
    gap: spacing.md,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  summaryPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  cardsList: {
    gap: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  emptyIconBox: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
});
