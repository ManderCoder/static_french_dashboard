import { useQuery } from '@tanstack/react-query';
import { accountApi } from '@/services/api/account';
import type { Account } from '@/types/account';

export const useAccounts = () => {
  const query = useQuery<Account[]>({
    queryKey: ['accounts'],
    queryFn: () => accountApi.getAccounts(),
  });

  const uploadedAccounts = query.data?.filter(
    (account) => account.provisioningStatus === 'Completed',
  ) ?? [];

  return {
    ...query,
    uploadedAccounts,
  };
};
