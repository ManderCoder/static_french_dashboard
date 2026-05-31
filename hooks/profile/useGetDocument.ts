import { useQuery } from '@tanstack/react-query';
import { profileApi } from '@/services/api/profile';

export const documentQueryKeys = {
  all: ['documents'] as const,
};

export function useGetDocument() {
  return useQuery({
    queryKey: documentQueryKeys.all,
    queryFn: () => profileApi.getDocument(),
  });
}
