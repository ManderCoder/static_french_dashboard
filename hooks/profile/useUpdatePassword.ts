import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/services/api/api';
import { profileApi } from '@/services/api/profile';
import type { ChangePasswordBody, ChangePasswordResponse } from '@/types/profile';
import { authQueryKeys } from '@/hooks/auth/useAuth';

export const useUpdatePassword = () => {
  const queryClient = useQueryClient();

  return useMutation<ChangePasswordResponse, ApiError, ChangePasswordBody>({
    mutationFn: (data) => profileApi.updatePassword(data),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: authQueryKeys.me });
      toast.success('Mot de passe mis à jour', {
        description: data.message ?? 'Votre mot de passe a été modifié.',
      });
    },
    onError: (err) => {
      toast.error('Échec de la mise à jour du mot de passe', {
        description: err.message,
      });
    },
  });
};
