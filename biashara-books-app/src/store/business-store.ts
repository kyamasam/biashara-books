import { create } from 'zustand';
import { authGet, authPut } from '@/lib/api';
import { useBusinessScoreStore } from '@/store/business-score-store';
import { useInventoryStore } from '@/store/inventory-store';
import { useSaleStore } from '@/store/sale-store';
import { useStatsStore } from '@/store/stats-store';
import { useTransactionStore } from '@/store/transaction-store';
import { useUserStore } from '@/store/user-store';
import type { Business } from '@/types/user';

interface BusinessState {
  businesses: Business[];
  isLoading: boolean;
  switchingId: string | null;
  error: string | null;
  fetchBusinesses: () => Promise<void>;
  switchBusiness: (businessId: string) => Promise<void>;
  clearBusinesses: () => void;
}

export const useBusinessStore = create<BusinessState>((set) => ({
  businesses: [],
  isLoading: false,
  switchingId: null,
  error: null,
  fetchBusinesses: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await authGet<{ data: Business[] }>('/api/businesses');
      set({ businesses: res.data ?? [], isLoading: false });
    } catch (e: any) {
      set({ error: e.message, isLoading: false });
    }
  },
  switchBusiness: async (businessId) => {
    set({ switchingId: businessId, error: null });
    try {
      await authPut('/api/users/me/current-business', { businessId });
      await useUserStore.getState().fetchUser();

      // Drop data that belonged to the previous business.
      useTransactionStore.getState().clearTransactions();
      useStatsStore.getState().clearStats();
      useInventoryStore.getState().clearInventory();
      useBusinessScoreStore.getState().clearScore();
      useSaleStore.getState().clearCurrentSale();
      void useTransactionStore.getState().fetchTransactions();

      set({ switchingId: null });
    } catch (e: any) {
      set({ error: e.message, switchingId: null });
      throw e;
    }
  },
  clearBusinesses: () => set({ businesses: [], error: null, switchingId: null }),
}));
