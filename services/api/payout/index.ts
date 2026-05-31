import type {
  Account,
  GetPayoutRequestsParams,
  PayoutDistributionResponse,
  PayoutHistoryChartApiRange,
  PayoutHistoryChartResponse,
  PayoutPerformancePeriod,
  PayoutPerformancePoint,
  PayoutRequestBody,
  PayoutRequestItem,
  PayoutRequestsPageResponse,
  PayoutSummary,
} from "@/types/payout";
import api from "../api";
import { USE_MOCK_DATA } from "@/lib/mock/dashboard-mock";
import {
  MOCK_PAYOUT_ACCOUNTS,
  MOCK_PAYOUT_DISTRIBUTION,
  MOCK_PAYOUT_SUMMARY,
  createMockPayoutRequest,
  getMockPayoutHistory,
  getMockPayoutPerformance,
  getMockPayoutRequests,
} from "@/lib/mock/payout-mock";

function appendNumberParam(
  params: URLSearchParams,
  key: string,
  value: number | undefined,
) {
  if (value === undefined || Number.isNaN(value)) return;
  params.set(key, String(value));
}

export const getSummary = async () => {
  if (USE_MOCK_DATA) return MOCK_PAYOUT_SUMMARY;
  return api.get<PayoutSummary>("/api/payout/summary");
};

export const getAccounts = async () => {
  if (USE_MOCK_DATA) return MOCK_PAYOUT_ACCOUNTS;
  return api.get<Account[]>("/api/payout/accounts");
};

export const getPerformance = async (period: PayoutPerformancePeriod) => {
  if (USE_MOCK_DATA) return getMockPayoutPerformance(period);
  return api.get<PayoutPerformancePoint[]>(`/api/payout/performance?period=${period}`);
};

export const getHistoryPayment = async (range: PayoutHistoryChartApiRange) => {
  if (USE_MOCK_DATA) return getMockPayoutHistory(range);
  return api.get<PayoutHistoryChartResponse>(
    `/api/payout/history-chart?range=${range}`,
  );
};

export const getDistributionInfo = async () => {
  if (USE_MOCK_DATA) return MOCK_PAYOUT_DISTRIBUTION;
  return api.get<PayoutDistributionResponse>("/api/payout/distribution");
};

export const getHistoryRequest = async (query: GetPayoutRequestsParams) => {
  if (USE_MOCK_DATA) return getMockPayoutRequests(query);
  const params = new URLSearchParams();
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 20;

  if (query.accountId?.trim()) params.set("accountId", query.accountId.trim());
  if (query.status?.trim()) params.set("status", query.status.trim());
  if (query.fromDate?.trim()) params.set("fromDate", query.fromDate.trim());
  if (query.toDate?.trim()) params.set("toDate", query.toDate.trim());
  appendNumberParam(params, "amount", query.amount);
  appendNumberParam(params, "retirablePercent", query.retirablePercent);
  params.set("page", String(page));
  params.set("pageSize", String(pageSize));

  const qs = params.toString();
  return api.get<PayoutRequestsPageResponse>(`/api/payout/requests?${qs}`);
};

export const payoutRequest = async (body: PayoutRequestBody) => {
  if (USE_MOCK_DATA) return createMockPayoutRequest(body);
  return api.post<PayoutRequestItem, PayoutRequestBody>("/api/payout/request", body);
};