import { useQuery } from '@tanstack/react-query';
import { plansApi } from '@/services/api/plans';
import type { PlanData } from '@/types/plan';

export const usePlans = () => {
  return useQuery<PlanData[]>({
    queryKey: ['plans'],
    queryFn: () => plansApi.getPlans(),
  });
};
