import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getHistoryRequest } from "@/services/api/payout";
import type { GetPayoutRequestsParams } from "@/types/payout";

export const useGetHistoryRequest = (params: GetPayoutRequestsParams) => {
  const {
    accountId,
    status,
    fromDate,
    toDate,
    amount,
    retirablePercent,
    page = 1,
    pageSize = 20,
  } = params;

  return useQuery({
    queryKey: [
      "payout-requests",
      {
        accountId: accountId ?? "",
        status: status ?? "",
        fromDate: fromDate ?? "",
        toDate: toDate ?? "",
        amount: amount ?? null,
        retirablePercent: retirablePercent ?? null,
        page,
        pageSize,
      },
    ] as const,
    queryFn: () => getHistoryRequest(params),
    placeholderData: keepPreviousData,
  });
};
