import { create } from 'zustand';

import { authGet, authPost } from '@/lib/api';

export type LendingProduct = {
  id: string;
  financialInstitutionId: string;
  institutionName: string | null;
  institutionType: string | null;
  institutionLogoUrl: string | null;
  name: string;
  description: string | null;
  interestRate: number;
  minAmount: number;
  maxAmount: number;
  minTenorMonths: number;
  maxTenorMonths: number;
  minHealthScore: number;
};

export type LoanApplicationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'DENIED'
  | 'MODIFICATION_REQUESTED'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'WITHDRAWN';

export type LoanApplication = {
  id: string;
  institutionName: string | null;
  institutionLogoUrl: string | null;
  productName: string | null;
  amount: number;
  tenorMonths: number;
  purpose: string | null;
  status: LoanApplicationStatus;
  decisionReason: string | null;
  lenderNotes: string | null;
  offerAmount: number | null;
  offerTenorMonths: number | null;
  offerInterestRate: number | null;
  createdAt: string;
};

export type LoanApplicationInput = {
  lendingProductId: string;
  amount: number;
  tenorMonths: number;
  purpose: string;
  consentGiven: boolean;
};

type LoanApplicationState = {
  products: LendingProduct[];
  productsLoading: boolean;
  applications: LoanApplication[];
  applicationsLoading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
  fetchApplications: () => Promise<void>;
  apply: (input: LoanApplicationInput) => Promise<LoanApplication>;
  respondToOffer: (id: string, action: 'accept' | 'decline' | 'withdraw') => Promise<void>;
};

export const useLoanApplicationStore = create<LoanApplicationState>((set, get) => ({
  products: [],
  productsLoading: false,
  applications: [],
  applicationsLoading: false,
  error: null,
  fetchProducts: async () => {
    set({ productsLoading: true, error: null });
    try {
      const response = await authGet<{ data: LendingProduct[] }>('/api/lending-products');
      set({ products: response.data, productsLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Could not load lenders.', productsLoading: false });
    }
  },
  fetchApplications: async () => {
    set({ applicationsLoading: true, error: null });
    try {
      const response = await authGet<{ data: LoanApplication[] }>('/api/loan-applications');
      set({ applications: response.data, applicationsLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Could not load applications.', applicationsLoading: false });
    }
  },
  apply: async (input) => {
    const response = await authPost<{ data: LoanApplication }>('/api/loan-applications', input);
    set({ applications: [response.data, ...get().applications] });
    return response.data;
  },
  respondToOffer: async (id, action) => {
    const response = await authPost<{ data: LoanApplication }>(`/api/loan-applications/${id}/${action}`, {});
    set({ applications: get().applications.map((app) => (app.id === id ? response.data : app)) });
  },
}));
