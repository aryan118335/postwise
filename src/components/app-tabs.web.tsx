import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  type TabTriggerSlotProps,
  type TabListProps,
} from 'expo-router/ui';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import { type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, layout, radius, shadows, spacing } from '@/constants/design-system';

type TabIconConfig = {
  ios: SFSymbol;
  android: string;
  web: string;
};

const TAB_ICONS: Record<string, TabIconConfig> = {
  index: { ios: 'house.fill', android: 'home', web: 'home' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  verify: { ios: 'checkmark.shield.fill', android: 'verified_user', web: 'verified_user' },
  history: { ios: 'clock.fill', android: 'history', web: 'history' },
  about: { ios: 'info.circle.fill', android: 'info', web: 'info' },
};

export default function AppTabs() {
  return (
    <Tabs>
      <View style={styles.shell}>
        <TabList asChild>
          <CustomTabList>
            <TabTrigger name="index" href="/" asChild>
              <TabButton icon={TAB_ICONS.index}>Home</TabButton>
            </TabTrigger>
            <TabTrigger name="search" href="/search" asChild>
              <TabButton icon={TAB_ICONS.search}>Search</TabButton>
            </TabTrigger>
            <TabTrigger name="verify" href="/verify" asChild>
              <TabButton icon={TAB_ICONS.verify}>Verify</TabButton>
            </TabTrigger>
            <TabTrigger name="history" href="/history" asChild>
              <TabButton icon={TAB_ICONS.history}>History</TabButton>
            </TabTrigger>
            <TabTrigger name="about" href="/about" asChild>
              <TabButton icon={TAB_ICONS.about}>About</TabButton>
            </TabTrigger>
          </CustomTabList>
        </TabList>
        <View style={styles.slotWrapper}>
          <TabSlot style={styles.slot} />
        </View>
      </View>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & {
  ref?: ComponentProps<typeof Pressable>['ref'];
  icon: TabIconConfig;
};

export function TabButton({ children, isFocused, icon, ...props }: TabButtonProps) {
  const activeColor = isFocused ? colors.primary : colors.textSecondary;

  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      style={({ pressed }) => [
        styles.tabButton,
        isFocused && styles.tabButtonActive,
        pressed && styles.pressed,
      ]}>
      <SymbolView
        name={{ ios: icon.ios, android: icon.android, web: icon.web }}
        size={16}
        tintColor={activeColor}
      />
      <AppText
        variant="label"
        color={activeColor}
        weight={isFocused ? 'semibold' : 'medium'}
        numberOfLines={1}>
        {children}
      </AppText>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View style={styles.headerOuter}>
      <View {...props} style={styles.headerInner}>
        <View style={styles.brandRow}>
          <View style={styles.brandBadge}>
            <SymbolView
              name={{ ios: 'envelope.badge.shield.half.filled', android: 'mark_email_read', web: 'mark_email_read' }}
              size={16}
              tintColor={colors.textOnPrimary}
            />
          </View>
          <AppText variant="subheading" weight="bold" color={colors.primary}>
            PostWise
          </AppText>
        </View>

        <View style={styles.tabsRow}>{props.children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerOuter: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    ...shadows.card,
  },
  headerInner: {
    width: '100%',
    maxWidth: layout.maxContentWidth + 240,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandBadge: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: layout.minimumTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
  tabButtonActive: {
    backgroundColor: colors.primaryLight,
  },
  pressed: {
    opacity: 0.75,
  },
  slotWrapper: {
    flex: 1,
  },
  slot: {
    flex: 1,
  },
});
