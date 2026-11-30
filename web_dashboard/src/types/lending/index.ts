/** Spring PageResponse (1-based page). */
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export type LoanApplicationStatus =
  | "PENDING"
  | "APPROVED"
  | "DENIED"
  | "MODIFICATION_REQUESTED"
  | "ACCEPTED"
  | "DECLINED"
  | "WITHDRAWN";

/** Shape returned by /lender/applications (LoanApplicationResponse). */
export interface LoanApplication {
  id: string;
  businessId: string;
  businessName: string | null;
  applicantUserId: string;
  applicantName: string | null;
  applicantPhone: string | null;
  financialInstitutionId: string;
  institutionName: string | null;
  institutionLogoUrl: string | null;
  lendingProductId: string;
  productName: string | null;
  productInterestRate: number | null;
  amount: number;
  tenorMonths: number;
  purpose: string | null;
  status: LoanApplicationStatus;
  consentGiven: boolean;
  consentGivenAt: string | null;
  scoreAtApplication: number | null;
  loanLimitAtApplication: number | null;
  lenderNotes: string | null;
  decisionReason: string | null;
  offerAmount: number | null;
  offerTenorMonths: number | null;
  offerInterestRate: number | null;
  decidedAt: string | null;
  systemLoanId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationStatusCounts = Partial<Record<LoanApplicationStatus, number>>;

/** Shape returned by /business-score and embedded in BusinessOverview (BusinessScoreResponse). */
export interface BusinessScore {
  businessId: string;
  score: number;
  loanLimit: number;
  salesTotal: number;
  transactionsSum: number;
  expenses: number;
  otherLoansTotal: number;
  breakdown: Record<"sales" | "transactions" | "expenses" | "loans", number>;
  periodMonths: number;
  periodStart: string;
  periodEnd: string;
}

/** Shape returned by /lender/businesses/{id}/overview (BusinessOverviewResponse). */
export interface BusinessOverview {
  businessId: string;
  businessName: string;
  industry: string | null;
  shortCode: string | null;
  ownerName: string | null;
  ownerPhone: string | null;
  memberSince: string | null;
  score: BusinessScore;
  profit: number;
  existingDebt: number;
  monthlyRepayments: number;
}

/** Shape returned by /lender/businesses/{id}/performance (MonthlyPerformancePoint). */
export interface MonthlyPerformancePoint {
  month: string;
  sales: number;
  expenses: number;
  profit: number;
  transactions: number;
  score: number;
}

/** Shape returned by /lender/businesses (LenderBusinessSummary). */
export interface LenderBusinessSummary {
  businessId: string;
  businessName: string;
  ownerName: string | null;
  ownerPhone: string | null;
  latestApplicationId: string;
  latestStatus: LoanApplicationStatus;
  latestAmount: number;
  lastAppliedAt: string;
  applicationsCount: number;
  score: number;
  loanLimit: number;
}

/** Shape returned by /lender/businesses/{id}/transactions (Transaction entity). */
export interface BusinessTransaction {
  id: string;
  transactionType: "credit" | "debit";
  transactionMethod: string;
  transactionPurpose: string;
  transactionPurposeDetail: string | null;
  confirmationCode: string | null;
  transactionAmount: number;
  paymentChannel: string;
  receiverName: string | null;
  senderName: string | null;
  senderNumber: string | null;
  transactionStatus: "initiated" | "success" | "failed";
  createdAt: string;
}

/** Shape returned by /lender/businesses/{id}/expenses (LenderExpenseResponse). */
export interface BusinessExpense {
  id: string;
  expenseType: string | null;
  otherName: string | null;
  amount: number;
  paymentMethod: "cash" | "mpesa" | null;
  status: "pending" | "completed" | "failed" | null;
  createdAt: string;
}

/** Shape returned by /lender/businesses/{id}/loans (ExistingLoanResponse). */
export interface ExistingLoan {
  id: string;
  source: "SYSTEM" | "OTHER";
  institutionName: string;
  institutionType: string | null;
  institutionLogoUrl: string | null;
  loanBalance: number;
  monthlyRepaymentAmount: number;
  endDate: string;
}

export interface BusinessLoans {
  loans: ExistingLoan[];
  totalBalance: number;
  totalMonthlyRepayment: number;
}

export interface ApprovePayload {
  offerAmount: number;
  offerTenorMonths: number;
  offerInterestRate: number;
  notes?: string;
}

export interface DecisionReasonPayload {
  reason: string;
  notes?: string;
}

/** Shape returned by /lender/lending-products (LendingProductResponse). */
export interface LendingProduct {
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
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LendingProductPayload {
  name: string;
  description?: string;
  interestRate: number;
  minAmount: number;
  maxAmount: number;
  minTenorMonths: number;
  maxTenorMonths: number;
  minHealthScore?: number;
  isActive?: boolean;
}
