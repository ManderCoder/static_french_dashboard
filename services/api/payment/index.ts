import api from '../api';
import type { PaymentOrder } from '@/types/payment';

export function getOrder(id: string) {
  return api.get<PaymentOrder>(
    `/api/payment/orders/${encodeURIComponent(id)}`,
  );
}
