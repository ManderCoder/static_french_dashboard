import { useQuery } from '@tanstack/react-query';
import {
  dashboardApi,
  hasDashboardQueryDates,
  type DashboardDateQueryParams,
} from '@/services/api/dashboard';
import type { Dashboard, RiskAnalysis } from '@/types/dashboard';

export type { Dashboard, RiskAnalysis };

export const dashboardKeys = {
  all: ['dashboard'] as const,
  byAccount: (accountId: string, fromDate?: string, toDate?: string) =>
    [...dashboardKeys.all, accountId, fromDate || 'all', toDate || 'all'] as const,
};

export const useDashboard = (accountId: string, dateRange: DashboardDateQueryParams | null) => {
  const datesReady = hasDashboardQueryDates(dateRange);
  return useQuery<Dashboard>({
    queryKey: datesReady
      ? dashboardKeys.byAccount(accountId, dateRange.fromDate, dateRange.toDate)
      : [...dashboardKeys.all, accountId, 'pending'] as const,
    queryFn: () => dashboardApi.getDashboard(accountId, dateRange!),
    enabled: Boolean(accountId && datesReady),
    refetchOnWindowFocus: false,
  });
};
