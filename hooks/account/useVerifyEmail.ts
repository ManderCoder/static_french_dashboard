import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/services/api/auth';
import type { VerifyEmailData, VerifyEmailResponse } from '@/types/auth';
import { ApiError } from '@/services/api/api';

export const useVerifyEmail = () => {
  return useMutation<VerifyEmailResponse, ApiError, VerifyEmailData>({
    mutationFn: (data: VerifyEmailData) => authApi.verifyEmail(data),
  });
};
