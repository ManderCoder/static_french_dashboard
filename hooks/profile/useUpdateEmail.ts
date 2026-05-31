import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/services/api/api';
import { profileApi } from '@/services/api/profile';
import type { ChangeEmailBody, ChangeEmailResponse } from '@/types/profile';
import { authQueryKeys, logout } from '@/hooks/auth/useAuth';

export const useUpdateEmail = () => {
  const queryClient = useQueryClient();

  return useMutation<ChangeEmailResponse, ApiError, ChangeEmailBody>({
    mutationFn: (data) => profileApi.updateEmail(data),
    onSuccess: (data) => {
      queryClient.removeQueries({ queryKey: authQueryKeys.me });
      toast.success('E-mail mis à jour', {
        description: data.message,
      });
      logout();
    },
    onError: (err) => {
      toast.error("Échec de la mise à jour de l'e-mail", {
        description: err.message,
      });
    },
  });
};
