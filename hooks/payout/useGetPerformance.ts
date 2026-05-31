import { useQuery } from "@tanstack/react-query";
import { getPerformance } from "@/services/api/payout";
import type { PayoutPerformancePeriod } from "@/types/payout";

export const useGetPerformance = (period: PayoutPerformancePeriod) => {
  return useQuery({
    queryKey: ["payout-performance", period],
    queryFn: () => getPerformance(period),
  });
};
