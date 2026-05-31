import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import type { ApiError } from '@/types/api';
import { API_CONSTANTS, AUTH_KEYS, ROUTES } from '@/constants';

export type { ApiError };

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

// DEV ONLY: quand NEXT_PUBLIC_DISABLE_AUTH=true, on n'éjecte plus l'utilisateur
// vers /login sur une réponse 401. Permet de travailler l'UI du dashboard sans
// backend ni connexion. Ne pas activer en production.
const AUTH_DISABLED = process.env.NEXT_PUBLIC_DISABLE_AUTH === 'true';
const API_ORIGIN = (() => {
  try {
    return RAW_API_URL ? new URL(RAW_API_URL).origin : '';
  } catch {
    return '';
  }
})();

const apiClient: AxiosInstance = axios.create({
  baseURL: RAW_API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});


function isAuthorizedTarget(config: InternalAxiosRequestConfig): boolean {
  const raw = config.url ?? '';
  if (raw === '') return false;
  if (raw.startsWith('/')) {
    const base = config.baseURL ?? RAW_API_URL;
    return base === RAW_API_URL && RAW_API_URL !== '';
  }
  try {
    return API_ORIGIN !== '' && new URL(raw).origin === API_ORIGIN;
  } catch {
    return false;
  }
}

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined' && isAuthorizedTarget(config)) {
      const token = localStorage.getItem(AUTH_KEYS.TOKEN);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

function normalizeRequestPath(requestUrl: string): string {
  const withoutQuery = requestUrl.split('?')[0] ?? '';
  if (withoutQuery.startsWith('http')) {
    return new URL(withoutQuery).pathname;
  }
  return withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
}

function shouldRedirectUnauthorizedOn401(requestUrl: string | undefined): boolean {
  if (!requestUrl) return true;
  try {
    const path = normalizeRequestPath(requestUrl);
    return !API_CONSTANTS.AUTH_ROUTES_WITHOUT_SESSION_REDIRECT.has(path);
  } catch {
    return true;
  }
}

function pickUserFacingMessage(
  status: number,
  upstream: { message?: unknown; error?: unknown; status?: unknown },
  requestUrl?: string
): string {
  const fallback =
    API_CONSTANTS.FRIENDLY_STATUS_MESSAGE[status] ?? API_CONSTANTS.FRIENDLY_STATUS_MESSAGE[500];

  if (upstream.status === 'Banned' && typeof upstream.message === 'string' && upstream.message.trim()) {
    return upstream.message;
  }

  const isLoginRequest = requestUrl && requestUrl.includes('/login');
  if (isLoginRequest && typeof upstream.message === 'string' && upstream.message.trim()) {
    return upstream.message;
  }

  if (typeof upstream.message === 'string' && upstream.message.trim()) {
    return upstream.message;
  }
  if (typeof upstream.error === 'string' && upstream.error.trim()) {
    return upstream.error;
  }
  
  return fallback;
}

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    const customError: ApiError = {
      message: API_CONSTANTS.FRIENDLY_STATUS_MESSAGE[500],
      statusCode: error.response?.status || 500,
    };

    if (error.response) {
      const data = (error.response.data ?? {}) as Record<string, unknown>;
      customError.message = pickUserFacingMessage(
        customError.statusCode,
        { message: data.message, error: data.error, status: data.status },
        error.config?.url
      );
      customError.errors = data.errors as ApiError['errors'];
      customError.emailVerificationRequired = Boolean(
        data.emailVerificationRequired,
      );
      customError.email =
        typeof data.email === 'string' ? data.email : undefined;

      if (
        !AUTH_DISABLED &&
        customError.statusCode === 401 &&
        shouldRedirectUnauthorizedOn401(error.config?.url)
      ) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem(AUTH_KEYS.TOKEN);
          localStorage.removeItem(AUTH_KEYS.LEGACY_USER);
          const secure = window.location.protocol === 'https:' ? '; Secure' : '';
          document.cookie = `${AUTH_KEYS.TOKEN}=; path=/; max-age=0; SameSite=Lax${secure}`;
          window.location.href = ROUTES.LOGIN;
        }
      }
    } else if (error.request) {
      customError.message = 'Vérifiez votre connexion Internet.';
    } else {
      customError.message = API_CONSTANTS.FRIENDLY_STATUS_MESSAGE[500];
    }

    return Promise.reject(customError);
  }
);

export const api = {
  get: <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    return apiClient.get<T>(url, config).then((response) => response.data);
  },

  post: <T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T> => {
    return apiClient.post<T>(url, data, config).then((response) => response.data);
  },

  put: <T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T> => {
    return apiClient.put<T>(url, data, config).then((response) => response.data);
  },

  patch: <T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T> => {
    return apiClient.patch<T>(url, data, config).then((response) => response.data);
  },

  delete: <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    return apiClient.delete<T>(url, config).then((response) => response.data);
  },

  upload: <T>(url: string, formData: FormData, config?: AxiosRequestConfig): Promise<T> => {
    return apiClient
      .post<T>(url, formData, {
        ...config,
        headers: {
          ...config?.headers,
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((response) => response.data);
  },
};

export default api;
