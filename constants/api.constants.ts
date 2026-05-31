export const API_CONSTANTS = {
  AUTH_ROUTES_WITHOUT_SESSION_REDIRECT: new Set([
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/forgot-password',
    '/api/auth/reset-password',
    '/api/auth/verify-email',
    '/api/auth/resend-verification',
  ]),
  FRIENDLY_STATUS_MESSAGE: {
    400: 'Requête invalide.',
    401: 'Veuillez vous reconnecter.',
    403: 'Action non autorisée.',
    404: 'Ressource introuvable.',
    409: 'Conflit avec une ressource existante.',
    422: 'Données invalides.',
    429: 'Trop de tentatives, réessayez plus tard.',
    500: 'Une erreur inattendue est survenue.',
    502: 'Service momentanément indisponible.',
    503: 'Service momentanément indisponible.',
    504: 'Service momentanément indisponible.',
  } as Record<number, string>,
} as const;
