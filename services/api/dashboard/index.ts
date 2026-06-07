import api from "../api";
import type {
  Dashboard,
  DashboardTradesResponse,
  PerformancePnlResponse,
  WinLoss,
} from "@/types/dashboard";
import {
  USE_MOCK_DATA,
  getMockDashboard,
  getMockPerformancePnl,
  mockTradesResponse,
} from "@/lib/mock/dashboard-mock";

/** Drives the PnL Top 20% ring: PnL share, or trade share when share is 0. */
export function top20PnlChartPercent(wl: WinLoss): number {
  const p = Math.round(wl.top20Percent);
  if (p > 0) return Math.min(100, p);
  if (wl.totalTrades > 0 && wl.top20TradeCount != null) {
    return Math.min(100, Math.max(0, Math.round((wl.top20TradeCount / wl.totalTrades) * 100)));
  }
  return Math.max(0, Math.min(100, p));
}

/** Query params for `GET /api/dashboard/:accountId` (ISO `yyyy-MM-dd`). */
export type DashboardDateQueryParams = {
  fromDate?: string;
  toDate?: string;
};

export function hasDashboardQueryDates(
  range: DashboardDateQueryParams | null,
): range is DashboardDateQueryParams {
  return range !== null;
}

export const dashboardApi = {
  getDashboard: (accountId: string, range: DashboardDateQueryParams): Promise<Dashboard> => {
    if (USE_MOCK_DATA) return Promise.resolve(getMockDashboard(accountId, range));
    return api.get<Dashboard>(`/api/dashboard/${accountId}`, {
      params: { fromDate: range.fromDate, toDate: range.toDate },
    });
  },
  getTrades: (
    accountId: string,
    range: DashboardDateQueryParams,
  ): Promise<DashboardTradesResponse> => {
    if (USE_MOCK_DATA) return Promise.resolve(mockTradesResponse(accountId, range));
    return api.get<DashboardTradesResponse>("/api/dashboard/trades", {
      params: {
        accountId,
        fromDate: range.fromDate,
        toDate: range.toDate,
      },
    });
  },
  getPerformancePnl: (
    accountIds: string[],
    range: DashboardDateQueryParams,
  ): Promise<PerformancePnlResponse> => {
    if (USE_MOCK_DATA) return Promise.resolve(getMockPerformancePnl(range));
    const params: Record<string, string> = {};
    if (range.fromDate !== undefined) params.fromDate = range.fromDate;
    if (range.toDate !== undefined) params.toDate = range.toDate;
    if (accountIds.length > 0) {
      params.accountIds = accountIds.join(",");
    }
    return api.get<PerformancePnlResponse>("/api/dashboard/performance-pnl", {
      params,
    });
  },
};
