import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { AppIcon } from '@/components/ui/app-icon';
import { BrandColors, Spacing } from '@/constants/theme';
import { useBusinessStore } from '@/store/business-store';
import { useUserStore } from '@/store/user-store';

export function BusinessSwitcher() {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const currentBusinessId = useUserStore((s) => s.user?.currentBusinessId);
  const businesses = useBusinessStore((s) => s.businesses);
  const isLoading = useBusinessStore((s) => s.isLoading);
  const switchingId = useBusinessStore((s) => s.switchingId);
  const error = useBusinessStore((s) => s.error);
  const fetchBusinesses = useBusinessStore((s) => s.fetchBusinesses);
  const switchBusiness = useBusinessStore((s) => s.switchBusiness);

  function openSheet() {
    setOpen(true);
    void fetchBusinesses();
  }

  function closeSheet() {
    if (switchingId) return;
    setOpen(false);
  }

  async function handleSelect(businessId: string) {
    if (switchingId) return;
    if (businessId === currentBusinessId) {
      setOpen(false);
      return;
    }
    try {
      await switchBusiness(businessId);
      setOpen(false);
    } catch {
      // Error is surfaced inline from the store.
    }
  }

  return (
    <>
      <Pressable
        onPress={openSheet}
        accessibilityRole="button"
        accessibilityLabel="Switch shop"
        style={({ pressed }) => [styles.trigger, pressed && { opacity: 0.65 }]}>
        <AppIcon name="store" size={16} color="#111111" strokeWidth={2.4} />
        <ThemedText style={styles.triggerLabel}>Switch</ThemedText>
        <AppIcon name="chevron-down" size={15} color="#111111" strokeWidth={2.6} />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={closeSheet}>
        <Pressable style={styles.backdrop} onPress={closeSheet} />

        <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.three }]}>
          <View style={styles.handle} />

          <View style={styles.sheetHeader}>
            <ThemedText style={styles.sheetTitle}>Your shops</ThemedText>
            <Pressable onPress={closeSheet} hitSlop={12} style={styles.closeBtn}>
              <AppIcon name="close" size={18} color="#60646C" strokeWidth={2.2} />
            </Pressable>
          </View>

          {error ? <ThemedText style={styles.errorText}>{error}</ThemedText> : null}

          {isLoading && businesses.length === 0 ? (
            <View style={styles.centered}>
              <ActivityIndicator color={BrandColors.primary} />
            </View>
          ) : businesses.length === 0 ? (
            <View style={styles.centered}>
              <ThemedText themeColor="textSecondary">No shops found.</ThemedText>
            </View>
          ) : (
            <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
              {businesses.map((business, index) => {
                const isCurrent = business.id === currentBusinessId;
                const isSwitching = business.id === switchingId;
                return (
                  <Pressable
                    key={business.id}
                    onPress={() => handleSelect(business.id)}
                    disabled={Boolean(switchingId)}
                    style={({ pressed }) => [
                      styles.row,
                      index < businesses.length - 1 && styles.rowBorder,
                      isCurrent && styles.rowSelected,
                      pressed && styles.rowPressed,
                    ]}>
                    <View style={styles.rowIcon}>
                      <AppIcon name="store" size={18} color={BrandColors.primary} strokeWidth={2.2} />
                    </View>
                    <View style={styles.rowText}>
                      <ThemedText style={styles.rowTitle} numberOfLines={1}>
                        {business.name}
                      </ThemedText>
                      {business.shortCode ? (
                        <ThemedText themeColor="textSecondary" style={styles.rowSubtitle}>
                          {business.shortCodeType ? `${business.shortCodeType} · ` : ''}
                          {business.shortCode}
                        </ThemedText>
                      ) : null}
                    </View>
                    {isSwitching ? (
                      <ActivityIndicator size="small" color={BrandColors.primary} />
                    ) : isCurrent ? (
                      <AppIcon name="check" size={18} color={BrandColors.primary} strokeWidth={2.6} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
  },
  triggerLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: '#111111',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#e5e7eb',
    alignSelf: 'center',
    marginBottom: Spacing.three,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111111',
  },
  closeBtn: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  errorText: {
    fontSize: 13,
    color: '#ff3b30',
    marginBottom: Spacing.two,
  },
  centered: {
    paddingVertical: Spacing.five,
    alignItems: 'center',
  },
  list: {
    maxHeight: 380,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: 12,
    paddingHorizontal: Spacing.two,
    borderRadius: 10,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  rowSelected: {
    backgroundColor: '#f0faf0',
  },
  rowPressed: {
    opacity: 0.65,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f6e9',
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  rowSubtitle: {
    fontSize: 12,
    lineHeight: 16,
  },
});
