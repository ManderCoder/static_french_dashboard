export interface CheckoutBody {
  planCode: string;
}

export interface CheckoutResponse {
  orderId: string;
  purchaseUrl: string | null;
  planCode: string;
  tier: string;
  amountInCents: number;
  currency: string;
  message: string;
}
