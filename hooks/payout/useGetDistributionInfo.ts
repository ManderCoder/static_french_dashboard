import { useQuery } from "@tanstack/react-query";
import { getDistributionInfo } from "@/services/api/payout";
import type { PayoutDistributionResponse } from "@/types/payout";

export const useGetDistributionInfo = () => {
  return useQuery<PayoutDistributionResponse>({
    queryKey: ["payout-distribution"],
    queryFn: getDistributionInfo,
  });
};
