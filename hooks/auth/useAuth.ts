import { useMutation, useQuery, UseQueryResult } from '@tanstack/react-query';
import { authApi } from '@/services/api/auth';
import { ApiError } from '@/services/api/api';
import { AUTH_KEYS, ROUTES } from '@/constants';
import { USE_MOCK_DATA } from '@/lib/mock/dashboard-mock';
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
  StoredUser,
} from '@/types/auth';

export const authQueryKeys = {
  me: ['auth', 'me'] as const,
};

function buildCookie(name: string, value: string, maxAge: number) {
  const secure =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
      ? '; Secure'
      : '';
  return `${name}=${value}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
}

function persistToken(token: string) {
  localStorage.setItem(AUTH_KEYS.TOKEN, token);
  document.cookie = buildCookie(AUTH_KEYS.TOKEN, token, 60 * 60 * 24 * 7);
}

function clearAuth() {
  localStorage.removeItem(AUTH_KEYS.TOKEN);
  localStorage.removeItem(AUTH_KEYS.LEGACY_USER);
  document.cookie = buildCookie(AUTH_KEYS.TOKEN, '', 0);
}

export const useRegister = () => {
  return useMutation<RegisterResponse, ApiError, RegisterData>({
    mutationFn: (data: RegisterData) => authApi.register(data),
    onSuccess: (data) => {
      if (typeof window !== 'undefined' && data.token) {
        persistToken(data.token);
      }
    },
  });
};

export const useLogin = () => {
  return useMutation<LoginResponse, ApiError, LoginData>({
    mutationFn: (data: LoginData) => authApi.login(data),
    onSuccess: (data) => {
      if (typeof window !== 'undefined' && data.token) {
        persistToken(data.token);
      }
    },
  });
};

export const useForgotPassword = () => {
  return useMutation<ForgotPasswordResponse, ApiError, ForgotPasswordData>({
    mutationFn: (data: ForgotPasswordData) => authApi.forgotPassword(data),
  });
};

export const useResetPassword = () => {
  return useMutation<ResetPasswordResponse, ApiError, ResetPasswordData>({
    mutationFn: (data: ResetPasswordData) => authApi.resetPassword(data),
  });
};

export const useGetUser = (enabled = true): UseQueryResult<AuthMeResponse, ApiError> => {
  return useQuery<AuthMeResponse, ApiError>({
    queryKey: authQueryKeys.me,
    queryFn: () => authApi.getUser(),
    enabled:
      enabled &&
      typeof window !== 'undefined' &&
      (USE_MOCK_DATA || Boolean(localStorage.getItem(AUTH_KEYS.TOKEN))),
  });
};


export const useCurrentUser = (): { user: StoredUser | null; isLoading: boolean } => {
  const { data, isLoading } = useGetUser();
  if (!data?.user) return { user: null, isLoading };
  const { id, email, firstName, lastName } = data.user;
  return { user: { id, email, firstName, lastName }, isLoading };
};


export function logout() {
  if (typeof window !== 'undefined') {
    clearAuth();
    window.location.href = ROUTES.LOGIN;
  }
}
