import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/services/api/auth';
import type { ResendVerificationData, ResendVerificationResponse } from '@/types/auth';
import { ApiError } from '@/services/api/api';

export const useResendVerification = () => {
  return useMutation<ResendVerificationResponse, ApiError, ResendVerificationData>({
    mutationFn: (data: ResendVerificationData) => authApi.resendVerification(data),
  });
};
