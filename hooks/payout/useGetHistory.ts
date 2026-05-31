import { useQuery } from "@tanstack/react-query";
import { getHistoryPayment } from "@/services/api/payout";
import type { PayoutHistoryChartApiRange, PayoutHistoryChartResponse } from "@/types/payout";
import type { HistoRange } from "@/components/payment/data";

export function historyHistoRangeToApi(range: HistoRange): PayoutHistoryChartApiRange {
  switch (range) {
    case "1an":
      return "1y";
    case "2ans":
      return "2y";
    case "Tout":
      return "all";
  }
}

export const useGetHistory = (range: HistoRange) => {
  const apiRange = historyHistoRangeToApi(range);

  return useQuery<PayoutHistoryChartResponse>({
    queryKey: ["payout-history-chart", apiRange],
    queryFn: () => getHistoryPayment(apiRange),
  });
};
