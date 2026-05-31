import { useQuery } from "@tanstack/react-query";
import { getSummary } from "@/services/api/payout";

export const useGetSummary = () => {
    return useQuery({
        queryKey: ['payout-summary'],
        queryFn: getSummary,
    });
};