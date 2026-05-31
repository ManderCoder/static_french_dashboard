import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/services/api/api';
import { getOrder } from '@/services/api/payment';
import type { PaymentOrder } from '@/types/payment';

export const paymentKeys = {
  all: ['payment'] as const,
  order: (id: string) => [...paymentKeys.all, 'order', id] as const,
};

export const usePayment = (orderId: string | undefined) => {
  return useQuery<PaymentOrder, ApiError>({
    queryKey: paymentKeys.order(orderId ?? ''),
    queryFn: () => getOrder(orderId!),
    enabled: Boolean(orderId),
  });
};




