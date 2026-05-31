import api from '../api';
import type {
  AuthMeResponse,
  ForgotPasswordData,
  ForgotPasswordResponse,
  LoginData,
  LoginResponse,
  RegisterData,
  RegisterResponse,
  ResetPasswordData,
  ResetPasswordResponse,
  VerifyEmailData,
  VerifyEmailResponse,
  ResendVerificationData,
  ResendVerificationResponse,
} from '@/types/auth';

export const authApi = {
  register: (data: RegisterData) => {
    return api.post<RegisterResponse>('/api/auth/register', data);
  },
  login: (data: LoginData) => {
    return api.post<LoginResponse>('/api/auth/login', data);
  },
  forgotPassword: (data: ForgotPasswordData) => {
    return api.post<ForgotPasswordResponse>(
      '/api/auth/forgot-password',
      data
    );
  },
  resetPassword: (data: ResetPasswordData) => {
    return api.post<ResetPasswordResponse>('/api/auth/reset-password', data);
  },
  verifyEmail: (data: VerifyEmailData) => {
    return api.post<VerifyEmailResponse>('/api/auth/verify-email', data);
  },
  resendVerification: (data: ResendVerificationData) => {
    return api.post<ResendVerificationResponse>('/api/auth/resend-verification', data);
  },
  getUser: () => {
    return api.get<AuthMeResponse>('/api/auth/me');
  },
};
