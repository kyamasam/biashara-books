import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/home/avatar';
import { BusinessSwitcher } from '@/components/home/business-switcher';
import { SideDrawer } from '@/components/home/side-drawer';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useUserStore } from '@/store/user-store';

export function HomeHeader() {
  const user = useUserStore((s) => s.user);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <View style={styles.header}>
      <View style={styles.profile}>
        <Pressable
          onPress={() => setDrawerOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Open menu"
          hitSlop={6}
          style={({ pressed }) => pressed && { opacity: 0.65 }}>
          <Avatar />
        </Pressable>
        <View style={styles.profileText}>
          <ThemedText style={styles.businessName} numberOfLines={1}>
            {user?.currentBusiness?.name ?? '—'}
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.ownerName} numberOfLines={1}>
            {user?.username ?? '—'}
          </ThemedText>
        </View>
      </View>

      <BusinessSwitcher />

      <SideDrawer visible={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  profile: {
    minWidth: 0,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  profileText: {
    minWidth: 0,
    flex: 1,
    gap: 1,
  },
  businessName: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 700,
  },
  ownerName: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 500,
  },
});
