import type { AuthMeUser } from "./auth";

export interface UpdateProfileBody {
  firstName: string;
  lastName: string;
  address1: string;
  city: string;
  country: string;
  postalCode: string;
}

export interface UpdateProfileResponse {
  message?: string;
  user?: AuthMeUser;
}

export interface ChangeEmailBody {
  newEmail: string;
  currentPassword: string;
}

export interface ChangeEmailResponseUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface ChangeEmailResponse {
  user: ChangeEmailResponseUser;
  message: string;
}

export interface ChangePasswordBody {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  message?: string;
}

export interface PaymentHistoryItem {
  id: string;
  planCode: string;
  kind: string;
  label: string;
  amountInCents: number;
  amountUnits: number;
  currency: string;
  status: string;
  createdAtUtc: string;
  paidAtUtc: string | null;
  invoiceUrl?: string | null;
  inflowPaymentId: string;
  tradingAccountId: string | null;
  rithmicAccountId: string | null;
}

export interface PaymentHistoryPageResponse {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: PaymentHistoryItem[];
}

export interface GetPaymentHistoryParams {
  page?: number;
  pageSize?: number;
  planCode?: string;
  kind?: string;
  status?: string;
  fromDate?: string;
  toDate?: string;
  amount?: number;
}

export interface DocumentItem {
  id: string;
  userId: string;
  name: string;
  originalFileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedAtUtc: string;
  uploadedByAdminId: string;
}
