export interface PaymentOrder {
  orderId: string;
  planCode: string;
  amountInCents: number;
  currency: string;
  status: string;
  createdAtUtc: string;
  paidAtUtc: string | null;
  tradingAccountId: string | null;
}
