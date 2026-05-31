
import { useQuery } from "@tanstack/react-query";
import { getAccounts } from "@/services/api/payout";

export const useGetAccounts = () => {
    return useQuery({
        queryKey: ['payout-accounts'],
        queryFn: getAccounts,
    });
};