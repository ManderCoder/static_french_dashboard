import api from '../api';
import type {
  ChangeEmailBody,
  ChangeEmailResponse,
  ChangePasswordBody,
  ChangePasswordResponse,
  DocumentItem,
  GetPaymentHistoryParams,
  PaymentHistoryPageResponse,
  UpdateProfileBody,
  UpdateProfileResponse,
} from '@/types/profile';

function appendNumberParam(
  params: URLSearchParams,
  key: string,
  value: number | undefined,
) {
  if (value === undefined || Number.isNaN(value)) return;
  params.set(key, String(value));
}

export const getHistoryPayment = (query: GetPaymentHistoryParams = {}) => {
  const params = new URLSearchParams();
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 10;

  if (query.planCode?.trim())
    params.set('planCode', query.planCode.trim());
  if (query.kind?.trim()) params.set('kind', query.kind.trim());
  if (query.status?.trim()) params.set('status', query.status.trim());
  if (query.fromDate?.trim()) params.set('fromDate', query.fromDate.trim());
  if (query.toDate?.trim()) params.set('toDate', query.toDate.trim());
  appendNumberParam(params, 'amount', query.amount);
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));

  const qs = params.toString();
  return api.get<PaymentHistoryPageResponse>(`/api/payment/history?${qs}`);
};

export const profileApi = {
  updateProfile: (data: UpdateProfileBody) =>
    api.put<UpdateProfileResponse>('/api/auth/profile', data),
  updateEmail: (data: ChangeEmailBody) =>
    api.post<ChangeEmailResponse>('/api/auth/change-email', data),
  updatePassword: (data: ChangePasswordBody) =>
    api.post<ChangePasswordResponse>('/api/auth/change-password', data),
  getDocument: () =>
    api.get<DocumentItem[]>('/api/me/documents'),
  downloadDocument: (id: string) =>
    api.get<Blob>(`/api/me/documents/${id}/download`, { responseType: 'blob' }),
};
