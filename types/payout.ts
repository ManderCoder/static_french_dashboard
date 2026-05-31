export interface PayoutSummary {
    totalPnlAllAccounts: number;
    payoutCount: number;
    totalWithdrawn: number;
    activeBrokerAccountCount: number;
    totalWithdrawable: number;
    totalCurrentBalance: number;
    totalInitialBalance: number;
    pendingPayoutAmount: number;
  }


export type PayoutPerformancePeriod = "1M" | "3M" | "1Y";

export interface PayoutPerformancePoint {
  date: string;
  label: string;
  withdrawableUsd: number;
}

export interface Account {
  tradingAccountId: string;
  rithmicAccountId: string;
  label: string;
  capitalUsd: number;
  initialBalanceUsd: number;
  pnlRetirableUsd: number;
  pendingPayoutUsd: number;
  lastPayoutAtUtc: string | null;
  profitSplitPercent: number;
  profitSplitLabel: string;
}

export type PayoutHistoryChartApiRange = "1y" | "2y" | "all";


export interface PayoutHistoryBucket {
  date: string;
  label: string;
  byAccount: Record<string, number>;
  totalUsd: number;
}

export interface PayoutHistoryChartResponse {
  fromDate: string;
  toDate: string;
  buckets: PayoutHistoryBucket[];
}

export interface PayoutDistributionSlice {
  rithmicAccountId: string;
  totalApprovedUsd: number;
  percent: number;
}

export interface PayoutDistributionResponse {
  totalApprovedUsd: number;
  slices: PayoutDistributionSlice[];
}

export interface PayoutRequestItem {
  id: string;
  amountUsd: number;
  netAmountUsd?: number;
  status: string;
  adminNotes: string | null;
  requestedAtUtc: string;
  processedAtUtc: string | null;
  completedAtUtc: string | null;
  tradingAccountId: string;
  rithmicAccountId: string;
  retirablePercent: number;
}

export interface PayoutRequestsPageResponse {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: PayoutRequestItem[];
}

export interface GetPayoutRequestsParams {
  accountId?: string;
  status?: string;
  fromDate?: string;
  toDate?: string;
  amount?: number;
  retirablePercent?: number;
  page?: number;
  pageSize?: number;
}

export interface PayoutRequestBody {
  amountUsd: number;
  tradingAccountId: string;
}
