import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/services/api/api';
import { profileApi } from '@/services/api/profile';
import type { UpdateProfileBody, UpdateProfileResponse } from '@/types/profile';
import { authQueryKeys } from '@/hooks/auth/useAuth';

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation<UpdateProfileResponse, ApiError, UpdateProfileBody>({
    mutationFn: (data) => profileApi.updateProfile(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: authQueryKeys.me });
      toast.success('Profil mis à jour', {
        description: 'Vos informations ont été enregistrées.',
      });
    },
    onError: (err) => {
      toast.error('Échec de la mise à jour', {
        description: err.message,
      });
    },
  });
};
