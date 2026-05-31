import { useQuery } from '@tanstack/react-query';
import {
  dashboardApi,
  hasDashboardQueryDates,
  type DashboardDateQueryParams,
} from '@/services/api/dashboard';
import type { PerformancePnlResponse } from '@/types/dashboard';

export const performancePnlKeys = {
  all: ['dashboard', 'performance-pnl'] as const,
  byRange: (fromDate?: string, toDate?: string) =>
    [...performancePnlKeys.all, 'all-accounts', fromDate || 'all', toDate || 'all'] as const,
};

export function usePerformancePnl(dateRange: DashboardDateQueryParams | null) {
  const datesReady = hasDashboardQueryDates(dateRange);
  return useQuery<PerformancePnlResponse>({
    queryKey: datesReady
      ? performancePnlKeys.byRange(dateRange.fromDate, dateRange.toDate)
      : [...performancePnlKeys.all, 'pending'] as const,
    queryFn: () => dashboardApi.getPerformancePnl([], dateRange!),
    enabled: datesReady,
    refetchOnWindowFocus: false,
  });
}
