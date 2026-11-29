import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { HistoryItemCard } from '@/components/postal';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { colors, radius, spacing } from '@/constants/design-system';
import {
  clearSearchHistory,
  deleteSearchHistoryItem,
  listSearchHistory,
} from '@/services/searchHistory';
import type { SearchHistoryItem } from '@/types/verification';

export default function HistoryScreen() {
  const [items, setItems] = useState<SearchHistoryItem[]>([]);

  const refreshHistory = useCallback(async () => {
    const loaded = await listSearchHistory();
    setItems(loaded);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refreshHistory();
    }, [refreshHistory])
  );

  const handleOpenItem = (item: SearchHistoryItem) => {
    if (item.type === 'address_verify') {
      router.push({
        pathname: '/verify',
        params: {
          pincode: item.pincode ?? item.query,
          district: item.district ?? '',
          state: item.state ?? '',
          locality: item.officeName ?? '',
        },
      });
      return;
    }

    router.push({
      pathname: '/search',
      params: { q: item.pincode ?? item.query },
    });
  };

  const handleDeleteItem = async (id: string) => {
    await deleteSearchHistoryItem(id);
    await refreshHistory();
  };

  const handleClearAll = async () => {
    await clearSearchHistory();
    await refreshHistory();
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <AppText variant="heading" color={colors.primary}>
              Search History
            </AppText>
            <AppText variant="bodySmall" color={colors.textSecondary}>
              Recent PIN lookups and address verifications stored locally on this device.
            </AppText>
          </View>

          {items.length > 0 ? (
            <AppButton
              title="Clear All"
              variant="ghost"
              size="small"
              onPress={() => {
                void handleClearAll();
              }}
            />
          ) : null}
        </View>

        {items.length > 0 ? (
          <View style={styles.list}>
            {items.map((item) => (
              <HistoryItemCard
                key={item.id}
                item={item}
                onPress={() => handleOpenItem(item)}
                onDelete={() => {
                  void handleDeleteItem(item.id);
                }}
              />
            ))}
          </View>
        ) : (
          <AppCard>
            <View style={styles.emptyState}>
              <View style={styles.emptyIconBox}>
                <SymbolView
                  name={{ ios: 'clock.arrow.circlepath', android: 'history', web: 'history' }}
                  size={28}
                  tintColor={colors.primaryBlue}
                />
              </View>
              <AppText variant="subheading" weight="bold" align="center">
                No Recent Searches
              </AppText>
              <AppText variant="bodySmall" color={colors.textSecondary} align="center">
                Your PIN code lookups and address verifications will appear here for quick access.
              </AppText>
              <View style={styles.emptyActions}>
                <AppButton
                  title="Search PIN Code"
                  variant="primary"
                  size="small"
                  onPress={() => router.push('/search')}
                />
                <AppButton
                  title="Verify Address"
                  variant="outline"
                  size="small"
                  onPress={() => router.push('/verify')}
                />
              </View>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  list: {
    gap: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  emptyIconBox: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  emptyActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
});
