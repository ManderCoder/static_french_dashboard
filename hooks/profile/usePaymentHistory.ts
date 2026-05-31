import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getHistoryPayment } from '@/services/api/profile';
import type { GetPaymentHistoryParams } from '@/types/profile';

function normalizePaymentHistoryQueryKey(params: GetPaymentHistoryParams) {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;
  return {
    page,
    pageSize,
    planCode: params.planCode?.trim() ?? '',
    kind: params.kind?.trim() ?? '',
    status: params.status?.trim() ?? '',
    fromDate: params.fromDate?.trim() ?? '',
    toDate: params.toDate?.trim() ?? '',
    amount: params.amount ?? null,
  } as const;
}

export const paymentHistoryQueryKeys = {
  all: ['payment-history'] as const,
  list: (params: GetPaymentHistoryParams) =>
    [...paymentHistoryQueryKeys.all, normalizePaymentHistoryQueryKey(params)] as const,
};

export function usePaymentHistory(params: GetPaymentHistoryParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;

  return useQuery({
    queryKey: paymentHistoryQueryKeys.list({ ...params, page, pageSize }),
    queryFn: () => getHistoryPayment({ ...params, page, pageSize }),
    placeholderData: keepPreviousData,
  });
}
