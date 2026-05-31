import api from '../api';
import type { PlanData } from '@/types/plan';

export const plansApi = {
  getPlans: () => {
    return api.get<PlanData[]>('/api/plans');
  },
};
