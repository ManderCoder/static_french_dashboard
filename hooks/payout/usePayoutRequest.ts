import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ApiError } from "@/types/api";
import { payoutRequest } from "@/services/api/payout";
import type { PayoutRequestBody, PayoutRequestItem } from "@/types/payout";

export function usePayoutRequest() {
  const queryClient = useQueryClient();

  return useMutation<PayoutRequestItem, ApiError, PayoutRequestBody>({
    mutationFn: (data) => payoutRequest(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["payout-summary"] });
      void queryClient.invalidateQueries({ queryKey: ["payout-accounts"] });
      void queryClient.invalidateQueries({ queryKey: ["payout-requests"] });
      toast.success("Request sent", {
        description: "Your payout request has been submitted.",
      });
    },
    onError: (err) => {
      toast.error("Request failed", {
        description: err.message,
      });
    },
  });
}
