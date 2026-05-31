import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/services/api/api';
import { accountApi } from '@/services/api/account';

export const useDeleteAccount = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, string>({
    mutationKey: ['delete-account'],
    mutationFn: (accountId: string) => accountApi.deleteAccount(accountId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Compte supprimé', {
        description: 'Le compte a été retiré de votre tableau de bord.',
      });
    },
    onError: (err) => {
      toast.error('Échec de la suppression', {
        description: err.message,
      });
    },
  });
};
