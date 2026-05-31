import { useQueries } from '@tanstack/react-query';
import {
  dashboardApi,
  hasDashboardQueryDates,
  type DashboardDateQueryParams,
} from '@/services/api/dashboard';
import type { Dashboard } from '@/types/dashboard';
import { dashboardKeys } from './useDash';

export function useMultiDashboard(
  rithmicAccountIds: string[],
  dateRange: DashboardDateQueryParams | null,
) {
  const filtered = rithmicAccountIds.filter(Boolean);
  const datesReady = hasDashboardQueryDates(dateRange);

  const results = useQueries({
    queries: filtered.map((accountId) => ({
      queryKey: datesReady
        ? dashboardKeys.byAccount(accountId, dateRange.fromDate, dateRange.toDate)
        : ([...dashboardKeys.all, accountId, 'pending'] as const),
      queryFn: () => dashboardApi.getDashboard(accountId, dateRange!),
      enabled: Boolean(accountId) && datesReady,
      refetchOnWindowFocus: false,
    })),
  });

  const dashboards = new Map<string, Dashboard>();
  let isLoading = false;

  results.forEach((result, index) => {
    if (result.isLoading) isLoading = true;
    if (result.data) {
      dashboards.set(filtered[index], result.data);
    }
  });

  return { dashboards, isLoading };
}
