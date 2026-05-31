import api from '../api';
import type { CheckoutBody, CheckoutResponse } from '@/types/checkout';

export const checkoutApi = {
  checkout: (data: CheckoutBody) => {
    return api.post<CheckoutResponse>('/api/payment/checkout', data);
  },
};
