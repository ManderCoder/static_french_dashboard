import { useMemo } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import {
  dashboardApi,
  hasDashboardQueryDates,
  type DashboardDateQueryParams,
} from '@/services/api/dashboard';
import type { DashboardTradesResponse } from '@/types/dashboard';

export const tradesKeys = {
  all: ['dashboard', 'trades'] as const,
  byAccount: (accountId: string, fromDate?: string, toDate?: string) =>
    [...tradesKeys.all, accountId, fromDate || 'all', toDate || 'all'] as const,
};

export function useTrade(accountId: string, dateRange: DashboardDateQueryParams | null) {
  const datesReady = hasDashboardQueryDates(dateRange);
  return useQuery<DashboardTradesResponse>({
    queryKey: datesReady
      ? tradesKeys.byAccount(accountId, dateRange.fromDate, dateRange.toDate)
      : ([...tradesKeys.all, accountId, 'pending'] as const),
    queryFn: () => dashboardApi.getTrades(accountId, dateRange!),
    enabled: Boolean(accountId && datesReady),
    refetchOnWindowFocus: false,
  });
}

export function useMultiTrades(rithmicAccountIds: string[], dateRange: DashboardDateQueryParams | null) {

  const uniqueIds = [...new Set(rithmicAccountIds.filter(Boolean))];
  const datesReady = hasDashboardQueryDates(dateRange);

  const results = useQueries({
    queries: uniqueIds.map((accountId) => ({
      queryKey: datesReady
        ? tradesKeys.byAccount(accountId, dateRange.fromDate, dateRange.toDate)
        : ([...tradesKeys.all, accountId, 'pending'] as const),
      queryFn: () => dashboardApi.getTrades(accountId, dateRange!),
      enabled: Boolean(accountId) && datesReady,
      refetchOnWindowFocus: false,
    })),
  });

  const dataFingerprint = uniqueIds.join(',') + '|' + results.map((r) => r.dataUpdatedAt ?? 0).join(',');

  const tradesByAccount = useMemo(() => {
    const map = new Map<string, DashboardTradesResponse>();
    results.forEach((result, index) => {
      if (result.data) {
        map.set(uniqueIds[index], result.data);
      }
    });
    return map;
  }, [dataFingerprint]);

  const queriesLoading = results.some((r) => r.isLoading);
  /** True when IDs exist but bounds are unavailable (incomplete custom) or trades are fetching. */
  const isLoading = queriesLoading || (uniqueIds.length > 0 && !datesReady);

  return { tradesByAccount, isLoading };
}
