import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Avatar } from '@/components/home/avatar';
import { ThemedText } from '@/components/themed-text';
import { AppIcon, type AppIconName } from '@/components/ui/app-icon';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useBusinessStore } from '@/store/business-store';
import { useUserStore } from '@/store/user-store';

const ANIMATION_MS = 220;

type SideDrawerProps = {
  visible: boolean;
  onClose: () => void;
};

export function SideDrawer({ visible, onClose }: SideDrawerProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const panelWidth = Math.min(width * 0.8, 340);
  const { logout } = useAuth();
  const user = useUserStore((s) => s.user);
  const clearUser = useUserStore((s) => s.clearUser);
  const clearBusinesses = useBusinessStore((s) => s.clearBusinesses);

  // Keep the Modal mounted until the close animation finishes.
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      progress.value = withTiming(1, { duration: ANIMATION_MS });
    } else {
      progress.value = withTiming(0, { duration: ANIMATION_MS }, (finished) => {
        if (finished) scheduleOnRN(setMounted, false);
      });
    }
  }, [visible, progress]);

  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (progress.value - 1) * panelWidth }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  function handleLogout() {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          try {
            onClose();
            await logout();
            clearBusinesses();
            clearUser();
          } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Unable to log out.';
            Alert.alert('Logout failed', message);
          }
        },
      },
    ]);
  }

  const contact = user?.email || (user?.phoneNumber ? `+${user.phoneCode}${user.phoneNumber}` : null);

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close menu" />
      </Animated.View>

      <Animated.View
        style={[
          styles.panel,
          {
            width: panelWidth,
            paddingTop: insets.top + Spacing.four,
            paddingBottom: insets.bottom + Spacing.three,
            paddingLeft: insets.left + Spacing.three,
          },
          panelStyle,
        ]}>
        <View style={styles.profile}>
          <Avatar size={56} />
          <ThemedText style={styles.username} numberOfLines={1}>
            {user?.username ?? '—'}
          </ThemedText>
          {contact ? (
            <ThemedText themeColor="textSecondary" style={styles.contact} numberOfLines={1}>
              {contact}
            </ThemedText>
          ) : null}
          {user?.currentBusiness?.name ? (
            <View style={styles.businessChip}>
              <AppIcon name="store" size={14} color="#35A839" strokeWidth={2.4} />
              <ThemedText style={styles.businessChipText} numberOfLines={1}>
                {user.currentBusiness.name}
              </ThemedText>
            </View>
          ) : null}
        </View>

        <View style={styles.menu}>
          <DrawerItem icon="qr" label="Scan QR code" onPress={onClose} />
          <DrawerItem icon="notifications" label="Notifications" badge onPress={onClose} />
        </View>

        <View style={styles.footer}>
          <DrawerItem icon="logout" label="Log out" destructive onPress={handleLogout} />
        </View>
      </Animated.View>
    </Modal>
  );
}

type DrawerItemProps = {
  icon: AppIconName;
  label: string;
  badge?: boolean;
  destructive?: boolean;
  onPress?: () => void;
};

function DrawerItem({ icon, label, badge, destructive, onPress }: DrawerItemProps) {
  const color = destructive ? '#ff3b30' : '#111111';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <View>
        <AppIcon name={icon} size={22} color={color} strokeWidth={2.4} />
        {badge ? <View style={styles.badge} /> : null}
      </View>
      <ThemedText style={[styles.itemLabel, { color }]}>{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    paddingRight: Spacing.three,
    backgroundColor: '#ffffff',
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
  },
  profile: {
    gap: Spacing.one,
    paddingBottom: Spacing.four,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  username: {
    marginTop: Spacing.two,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  contact: {
    fontSize: 14,
    lineHeight: 20,
  },
  businessChip: {
    marginTop: Spacing.two,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#e8f6e9',
  },
  businessChipText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: '#1f7a22',
  },
  menu: {
    flex: 1,
    paddingTop: Spacing.three,
    gap: Spacing.one,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e7eb',
    paddingTop: Spacing.two,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: 12,
    paddingHorizontal: Spacing.two,
    borderRadius: 10,
  },
  itemPressed: {
    backgroundColor: '#f3f4f6',
  },
  itemLabel: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    right: -1,
    top: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff3b30',
  },
});
