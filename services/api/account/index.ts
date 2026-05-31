import api from '../api';
import type { Account } from '@/types/account';
import { USE_MOCK_DATA, MOCK_ACCOUNTS } from '@/lib/mock/dashboard-mock';

export const accountApi = {
  getAccounts: () => {
    if (USE_MOCK_DATA) return Promise.resolve(MOCK_ACCOUNTS);
    return api.get<Account[]>('/api/accounts');
  },
  deleteAccount: (id: string) => {
    return api.delete<void>(`/api/accounts/${encodeURIComponent(id)}`);
  },
};
