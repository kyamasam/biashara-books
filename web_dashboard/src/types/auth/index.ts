export type UserType = "MERCHANT" | "FINANCIAL_INSTITUTION";

export type InstitutionType = "chama" | "bank" | "sacco" | "loan_apps" | "others";

export interface FinancialInstitution {
  id: string;
  name: string;
  institutionType: InstitutionType;
  logoUrl: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface Business {
  id: string;
  name: string;
  userId: string;
  industryId: string | null;
  shortCode: string | null;
  shortCodeType: string | null;
  shortcodeBalance: number | null;
  shortcodeLoanLimit: number | null;
  createdAt: string | null;
  updatedAt: string | null;
}

/** Shape returned by GET /users/me (UserResponse). */
export interface CurrentUser {
  id: string;
  username: string;
  email: string | null;
  phoneCode: string | null;
  phoneNumber: string | null;
  userType: UserType;
  currentBusinessId: string | null;
  currentBusiness: Business | null;
  financialInstitutionId: string | null;
  financialInstitution: FinancialInstitution | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface LoginPayload {
  phoneNumber: string;
  pin: string;
}

/** Shape returned by POST /auth/login/pin (AuthResponse). */
export interface AuthResponse {
  token: string;
  userId: string;
  username: string;
  email: string | null;
  phoneCode: string | null;
  phoneNumber: string | null;
  userType: UserType;
  financialInstitutionId: string | null;
  message: string | null;
}
