import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { DisclaimerBanner, PostOfficeCard } from '@/components/postal';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { colors, radius, spacing } from '@/constants/design-system';
import {
  lookupByPincode,
  normalizePinInput,
  searchByText,
  validatePincode,
} from '@/services/postalSearch';
import { saveSearchHistoryItem } from '@/services/searchHistory';
import type { PinSearchResult, PostOfficeRecord } from '@/types/postal';

type SearchMode = 'pincode' | 'text';

const PIN_EXAMPLES = ['110001', '400001', '411001', '560001', '600001'];
const TEXT_EXAMPLES = ['Mumbai', 'Bengaluru', 'Connaught Place'];

function inferModeFromQuery(value: string): SearchMode {
  const compact = normalizePinInput(value);
  if (!compact) return 'pincode';
  return /\d/.test(compact) ? 'pincode' : 'text';
}

export default function SearchScreen() {
  const params = useLocalSearchParams<{ q?: string }>();
  const initialQuery = typeof params.q === 'string' ? params.q : '';

  const [searchMode, setSearchMode] = useState<SearchMode>(() => inferModeFromQuery(initialQuery));
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<PinSearchResult | null>(null);
  const [inputError, setInputError] = useState<string | undefined>();
  const [isSearching, setIsSearching] = useState(false);

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPendingSearch = useCallback(() => {
    if (searchTimerRef.current !== null) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPendingSearch();
    };
  }, [clearPendingSearch]);

  const executeSearch = useCallback(
    (rawQuery: string, modeOverride?: SearchMode, recordHistory = true) => {
      clearPendingSearch();
      const activeMode = modeOverride ?? searchMode;

      if (activeMode === 'pincode') {
        const validation = validatePincode(rawQuery);
        if (!validation.isValidFormat) {
          setIsSearching(false);
          setResult(null);
          setInputError(validation.errorMessage ?? 'Please enter a valid 6-digit Indian PIN code.');
          return;
        }

        setInputError(undefined);
        setResult(null);
        setIsSearching(true);

        searchTimerRef.current = setTimeout(() => {
          searchTimerRef.current = null;
          const searchResult = lookupByPincode(validation.normalizedPin);
          setResult(searchResult);
          setIsSearching(false);

          if (recordHistory && searchResult.found) {
            const firstRecord = searchResult.records[0];
            void saveSearchHistoryItem({
              type: 'pin_search',
              query: searchResult.normalizedQuery || validation.normalizedPin,
              pincode: searchResult.pincode ?? firstRecord?.pincode,
              district: searchResult.district ?? firstRecord?.district,
              state: searchResult.state ?? firstRecord?.state,
              officeName: firstRecord?.officeName,
              officeCount: searchResult.totalCount,
            });
          }
        }, 50);
        return;
      }

      const trimmed = rawQuery.trim();
      if (!trimmed) {
        setIsSearching(false);
        setResult(null);
        setInputError('Please enter a post office, district, or state name.');
        return;
      }

      setInputError(undefined);
      setResult(null);
      setIsSearching(true);

      searchTimerRef.current = setTimeout(() => {
        searchTimerRef.current = null;
        const searchResult = searchByText(trimmed, 50);
        setResult(searchResult);
        setIsSearching(false);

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
      }, 50);
    },
    [clearPendingSearch, searchMode]
  );

  useEffect(() => {
    if (initialQuery) {
      const inferredMode = inferModeFromQuery(initialQuery);
      setSearchMode(inferredMode);
      setQuery(initialQuery);
      executeSearch(initialQuery, inferredMode, true);
    }
  }, [initialQuery, executeSearch]);

  const handleModeSwitch = (nextMode: SearchMode) => {
    if (nextMode === searchMode) return;
    clearPendingSearch();
    setSearchMode(nextMode);
    setInputError(undefined);
    setResult(null);
    setIsSearching(false);
  };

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

  const examples = searchMode === 'pincode' ? PIN_EXAMPLES : TEXT_EXAMPLES;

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
            <View style={styles.modeRow}>
              <Pressable
                onPress={() => handleModeSwitch('pincode')}
                accessibilityRole="button"
                accessibilityState={{ selected: searchMode === 'pincode' }}
                style={[styles.modePill, searchMode === 'pincode' && styles.modePillActive]}>
                <AppText
                  variant="caption"
                  weight="semibold"
                  color={searchMode === 'pincode' ? colors.textOnPrimary : colors.textSecondary}>
                  PIN Code (6 Digits)
                </AppText>
              </Pressable>
              <Pressable
                onPress={() => handleModeSwitch('text')}
                accessibilityRole="button"
                accessibilityState={{ selected: searchMode === 'text' }}
                style={[styles.modePill, searchMode === 'text' && styles.modePillActive]}>
                <AppText
                  variant="caption"
                  weight="semibold"
                  color={searchMode === 'text' ? colors.textOnPrimary : colors.textSecondary}>
                  Location / Office
                </AppText>
              </Pressable>
            </View>

            <AppInput
              label={searchMode === 'pincode' ? '6-Digit PIN Code' : 'Post Office, District, or State'}
              placeholder={
                searchMode === 'pincode'
                  ? 'e.g. 110001, 400001, 560001'
                  : 'e.g. Connaught Place, Mumbai, Pune'
              }
              value={query}
              onChangeText={(text) => {
                setQuery(text);
                if (inputError) setInputError(undefined);
              }}
              error={inputError}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              onSubmitEditing={() => executeSearch(query)}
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
                      clearPendingSearch();
                      setQuery('');
                      setResult(null);
                      setInputError(undefined);
                      setIsSearching(false);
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
              loading={isSearching}
              onPress={() => executeSearch(query)}
            />

            <View style={styles.examplesRow}>
              {examples.map((example) => (
                <Pressable
                  key={example}
                  onPress={() => {
                    setQuery(example);
                    executeSearch(example, searchMode);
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

        {isSearching ? (
          <AppCard>
            <View style={styles.emptyState}>
              <ActivityIndicator size="small" color={colors.primaryBlue} />
              <AppText variant="bodySmall" color={colors.textSecondary} align="center">
                Searching verified postal records...
              </AppText>
            </View>
          </AppCard>
        ) : result ? (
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
                  No matching postal records.
                </AppText>
                <AppText variant="bodySmall" color={colors.textSecondary} align="center">
                  {searchMode === 'pincode'
                    ? `PIN code ${result.normalizedQuery} is not present in the offline PostWise dataset.`
                    : result.error ?? `No post offices matched "${result.query}" in the verified dataset.`}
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
                Multiple post offices can share one PIN code. Enter a 6-digit PIN or switch to Location / Office to view all matching offices, delivery status, and postal division details.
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
  modeRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  modePill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modePillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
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
