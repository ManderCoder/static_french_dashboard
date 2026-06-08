/* =============================================================================
 *  DONNÉES MOCK DE LA PAGE PAIEMENT (PAYOUT) — DEV UNIQUEMENT
 * =============================================================================
 *  Actif quand NEXT_PUBLIC_USE_MOCK=true (même flag que le dashboard).
 *
 *  👉 STRUCTURE PLATE : chaque valeur est éditable à la main, indépendamment.
 *     Rien n'est recalculé — les commentaires « = … » sont juste des repères
 *     de cohérence (à respecter ou non, comme tu veux).
 *
 *  Sections éditables :
 *    1) MOCK_PAYOUT_ACCOUNTS     — comptes du bloc « Demande de payout »
 *    2) MOCK_PAYOUT_SUMMARY      — les 4 stats du haut de page
 *    3) MOCK_PAYOUT_REQUESTS     — tableau « Historique des demandes »
 *    4) MOCK_PAYOUT_DISTRIBUTION — donut « Répartition par compte »
 *    5) MOCK_PAYOUT_HISTORY      — barres « Historique des paiements »
 *    6) MOCK_PAYOUT_PERFORMANCE  — courbe « Performance » (par période)
 * ========================================================================== */

import type {
  Account as PayoutAccount,
  GetPayoutRequestsParams,
  PayoutDistributionResponse,
  PayoutHistoryChartApiRange,
  PayoutHistoryChartResponse,
  PayoutPerformancePeriod,
  PayoutPerformancePoint,
  PayoutRequestBody,
  PayoutRequestItem,
  PayoutRequestsPageResponse,
  PayoutSummary,
} from '@/types/payout';

/* -----------------------------------------------------------------------------
 *  1) COMPTES (bloc de demande de payout)
 *     Seuls les comptes en phase BROKER (financés) sont éligibles au payout.
 *     => 3 comptes broker : TWF_Q0VNT0E3 / E4 / E5.
 *        Les comptes en évaluation/préparation restent exclus.
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_ACCOUNTS: PayoutAccount[] = [
  {
    tradingAccountId: 'TWF_Q0VNT0E3',
    rithmicAccountId: 'TWF_Q0VNT0E3',
    label: 'TWF_Q0VNT0E3',
    capitalUsd: 15200,        // = initial 10000 + profit 5200
    initialBalanceUsd: 10000,
    pnlRetirableUsd: 5200,    // = profit du compte (15200 - 10000)
    pendingPayoutUsd: 500,    // demande en attente
    lastPayoutAtUtc: '2026-04-12T10:00:00.000Z',
    profitSplitPercent: 90,
    profitSplitLabel: '90 %',
  },
  {
    tradingAccountId: 'TWF_Q0VNT0E4',
    rithmicAccountId: 'TWF_Q0VNT0E4',
    label: 'TWF_Q0VNT0E4',
    capitalUsd: 7300,        // = initial 5000 + profit 2300
    initialBalanceUsd: 5000,
    pnlRetirableUsd: 2300,    // = profit du compte (7300 - 5000)
    pendingPayoutUsd: 0,      // aucune demande en attente
    lastPayoutAtUtc: '2026-05-05T10:00:00.000Z',
    profitSplitPercent: 90,
    profitSplitLabel: '90 %',
  },
  {
    tradingAccountId: 'TWF_Q0VNT0E5',
    rithmicAccountId: 'TWF_Q0VNT0E5',
    label: 'TWF_Q0VNT0E5',
    capitalUsd: 3610,         // = initial 2500 + profit 1110 
    initialBalanceUsd: 2500,
    pnlRetirableUsd: 1110,    // = profit du compte (5100 - 2500)
    pendingPayoutUsd: 400,    // demande en attente (req-8)
    lastPayoutAtUtc: '2026-03-20T10:00:00.000Z',
    profitSplitPercent: 90,
    profitSplitLabel: '90 %',
  },
];

/* -----------------------------------------------------------------------------
 *  2) RÉSUMÉ (4 stats en haut de page)
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_SUMMARY: PayoutSummary = {
  totalPnlAllAccounts: 8610,    // PnL cumulé : 5200 (E3) + 2300 (E4) + 1110 (E5)
  payoutCount: 7,                // nb de demandes « Approved » : 3 (E3) + 2 (E4) + 2 (E5)
  totalWithdrawn: 5623,          // net approuvé : (1080+720+270) + (1600+1200) + (850+510)
  activeBrokerAccountCount: 3,
  totalWithdrawable: 8610,      // somme pnlRetirableUsd = profits : 5200 + 2300 + 1110
  totalCurrentBalance: 26110,    // somme capitalUsd : 15200 + 7300 + 3610
  totalInitialBalance: 17500,    // somme initialBalanceUsd : 10000 + 5000 + 2500
  pendingPayoutAmount: 900,      // somme pendingPayoutUsd : 500 (E3) + 0 (E4) + 400 (E5)
};

/* -----------------------------------------------------------------------------
 *  3) DEMANDES DE PAYOUT (tableau « Historique des demandes »)
 *     status reconnus : 'Approved' | 'Pending' | 'Rejected'
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_REQUESTS: PayoutRequestItem[] = [
  {
    id: 'req-1', amountUsd: 1200, netAmountUsd: 1110, status: 'Approved',
    adminNotes: null, requestedAtUtc: '2026-04-10T09:00:00.000Z',
    processedAtUtc: '2026-04-11T09:00:00.000Z', completedAtUtc: '2026-04-12T10:00:00.000Z',
    tradingAccountId: 'TWF_Q0VNT0E3', rithmicAccountId: 'TWF_Q0VNT0E3', retirablePercent: 55,
  },
  {
    id: 'req-2', amountUsd: 800, netAmountUsd: 720, status: 'Approved',
    adminNotes: null, requestedAtUtc: '2026-04-10T09:30:00.000Z',
    processedAtUtc: '2026-04-11T09:30:00.000Z', completedAtUtc: '2026-04-12T10:30:00.000Z',
    tradingAccountId: 'TWF_Q0VNT0E3', rithmicAccountId: 'TWF_Q0VNT0E3', retirablePercent: 52,
  },
  {
    id: 'req-3', amountUsd: 500, netAmountUsd: 450, status: 'Pending',
    adminNotes: null, requestedAtUtc: '2026-05-28T14:00:00.000Z',
    processedAtUtc: null, completedAtUtc: null,
    tradingAccountId: 'TWF_Q0VNT0E3', rithmicAccountId: 'TWF_Q0VNT0E3', retirablePercent: 45,
  },
  {
    // Anciennement Rejected → désormais Approved (complété).
    id: 'req-4', amountUsd: 300, netAmountUsd: 270, status: 'Approved',
    adminNotes: null, requestedAtUtc: '2026-03-15T11:00:00.000Z',
    processedAtUtc: '2026-03-16T11:00:00.000Z', completedAtUtc: '2026-03-17T10:00:00.000Z',
    tradingAccountId: 'TWF_Q0VNT0E3', rithmicAccountId: 'TWF_Q0VNT0E3', retirablePercent: 52,
  },

  // --- Compte broker TWF_Q0VNT0E4 ---
  {
    id: 'req-5', amountUsd: 1050, netAmountUsd: 1035, status: 'Approved',
    adminNotes: null, requestedAtUtc: '2026-05-03T09:00:00.000Z',
    processedAtUtc: '2026-05-04T09:00:00.000Z', completedAtUtc: '2026-05-05T10:00:00.000Z',
    tradingAccountId: 'TWF_Q0VNT0E4', rithmicAccountId: 'TWF_Q0VNT0E4', retirablePercent: 41,
  },
  {
    id: 'req-6', amountUsd: 1000, netAmountUsd: 900, status: 'Approved',
    adminNotes: null, requestedAtUtc: '2026-05-03T09:30:00.000Z',
    processedAtUtc: '2026-05-04T09:30:00.000Z', completedAtUtc: '2026-05-05T10:30:00.000Z',
    tradingAccountId: 'TWF_Q0VNT0E4', rithmicAccountId: 'TWF_Q0VNT0E4', retirablePercent: 62,
  },

  // --- Compte broker TWF_Q0VNT0E5 ---
  {
    id: 'req-7', amountUsd: 1000, netAmountUsd: 850, status: 'Approved',
    adminNotes: null, requestedAtUtc: '2026-03-18T09:00:00.000Z',
    processedAtUtc: '2026-03-19T09:00:00.000Z', completedAtUtc: '2026-03-20T10:00:00.000Z',
    tradingAccountId: 'TWF_Q0VNT0E5', rithmicAccountId: 'TWF_Q0VNT0E5', retirablePercent: 60,
  },
  {
    // Payout le plus récent (30 mai) → reste en Pending.
    id: 'req-8', amountUsd: 400, netAmountUsd: 340, status: 'Pending',
    adminNotes: null, requestedAtUtc: '2026-05-30T14:00:00.000Z',
    processedAtUtc: null, completedAtUtc: null,
    tradingAccountId: 'TWF_Q0VNT0E5', rithmicAccountId: 'TWF_Q0VNT0E5', retirablePercent: 54,
  },
  {
    // Anciennement Rejected → désormais Approved (complété).
    id: 'req-9', amountUsd: 600, netAmountUsd: 510, status: 'Approved',
    adminNotes: null, requestedAtUtc: '2026-02-10T11:00:00.000Z',
    processedAtUtc: '2026-02-11T11:00:00.000Z', completedAtUtc: '2026-02-12T10:00:00.000Z',
    tradingAccountId: 'TWF_Q0VNT0E5', rithmicAccountId: 'TWF_Q0VNT0E5', retirablePercent: 50,
  },
];

/* -----------------------------------------------------------------------------
 *  4) RÉPARTITION PAR COMPTE (donut — montants approuvés uniquement)
 *     total = somme des slices ; percent = part de chaque compte.
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_DISTRIBUTION: PayoutDistributionResponse = {
  totalApprovedUsd: 7400, // = 2300 (E3) + 3500 (E4) + 1600 (E5)
  slices: [
    { rithmicAccountId: 'TWF_Q0VNT0E3', totalApprovedUsd: 2300, percent: 31 }, // 2300/7400
    { rithmicAccountId: 'TWF_Q0VNT0E4', totalApprovedUsd: 3500, percent: 47 }, // 3500/7400
    { rithmicAccountId: 'TWF_Q0VNT0E5', totalApprovedUsd: 1600, percent: 22 }, // 1600/7400
  ],
};

/* -----------------------------------------------------------------------------
 *  5) HISTORIQUE DES PAIEMENTS (barres empilées par mois)
 *     byAccount keyé par rithmicAccountId ; totalUsd = somme du mois.
 *     (Même jeu renvoyé pour toutes les périodes 1y / 2y / all.)
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_HISTORY: PayoutHistoryChartResponse = {
  fromDate: '2026-01-01',
  toDate: '2026-05-31',
  buckets: [
    // Par mois : montants nets versés (Approved/completed), répartis par compte.
    { date: '2026-01-01', label: 'Jan 26', byAccount: { 'TWF_Q0VNT0E3': 0,    'TWF_Q0VNT0E4': 0,    'TWF_Q0VNT0E5': 0 },    totalUsd: 0 },
    { date: '2026-02-01', label: 'Feb 26', byAccount: { 'TWF_Q0VNT0E3': 0,    'TWF_Q0VNT0E4': 0,    'TWF_Q0VNT0E5': 510 },  totalUsd: 510 },
    { date: '2026-03-01', label: 'Mar 26', byAccount: { 'TWF_Q0VNT0E3': 270,  'TWF_Q0VNT0E4': 0,    'TWF_Q0VNT0E5': 850 },  totalUsd: 1120 },
    { date: '2026-04-01', label: 'Apr 26', byAccount: { 'TWF_Q0VNT0E3': 1800, 'TWF_Q0VNT0E4': 0,    'TWF_Q0VNT0E5': 0 },    totalUsd: 1800 },
    { date: '2026-05-01', label: 'May 26', byAccount: { 'TWF_Q0VNT0E3': 0,    'TWF_Q0VNT0E4': 2800, 'TWF_Q0VNT0E5': 0 },    totalUsd: 2800 },
  ],
};

/* -----------------------------------------------------------------------------
 *  6) PERFORMANCE (courbe « PnL retirable » — une série par période)
 *     `withdrawableUsd` = montant retirable cumulé à la date.
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_PERFORMANCE: Record<PayoutPerformancePeriod, PayoutPerformancePoint[]> = {
  // Montant retirable cumulé (3 comptes broker) — converge vers totalWithdrawable / TOTAL PNL 8610.
  '1M': [
    { date: '2026-05-04', label: 'W1', withdrawableUsd: 6300 },
    { date: '2026-05-11', label: 'W2', withdrawableUsd: 7200 },
    { date: '2026-05-18', label: 'W3', withdrawableUsd: 7950 },
    { date: '2026-05-25', label: 'W4', withdrawableUsd: 8610 },
  ],
  '3M': [
    { date: '2026-03-01', label: 'MAR', withdrawableUsd: 5000 },
    { date: '2026-04-01', label: 'APR', withdrawableUsd: 6900 },
    { date: '2026-05-01', label: 'MAY', withdrawableUsd: 8610 },
  ],
  '1Y': [
    { date: '2025-06-01', label: 'JUN', withdrawableUsd: 1100 },
    { date: '2025-08-01', label: 'AUG', withdrawableUsd: 2300 },
    { date: '2025-10-01', label: 'OCT', withdrawableUsd: 3800 },
    { date: '2025-12-01', label: 'DEC', withdrawableUsd: 5300 },
    { date: '2026-02-01', label: 'FEB', withdrawableUsd: 6500 },
    { date: '2026-04-01', label: 'APR', withdrawableUsd: 7600 },
    { date: '2026-05-01', label: 'MAY', withdrawableUsd: 8610 },
  ],
};

/* =============================================================================
 *  HELPERS consommés par le service API  (filtrage / pagination / mutation)
 * ========================================================================== */
export function getMockPayoutHistory(
  _range: PayoutHistoryChartApiRange,
): PayoutHistoryChartResponse {
  return MOCK_PAYOUT_HISTORY;
}

export function getMockPayoutPerformance(
  period: PayoutPerformancePeriod,
): PayoutPerformancePoint[] {
  return MOCK_PAYOUT_PERFORMANCE[period] ?? MOCK_PAYOUT_PERFORMANCE['3M'];
}

export function getMockPayoutRequests(
  params: GetPayoutRequestsParams,
): PayoutRequestsPageResponse {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 6;

  let items = [...MOCK_PAYOUT_REQUESTS];
  const acc = params.accountId?.trim();
  if (acc) {
    items = items.filter(
      (r) => r.rithmicAccountId === acc || r.tradingAccountId === acc,
    );
  }
  const status = params.status?.trim().toLowerCase();
  if (status) {
    items = items.filter((r) => r.status.toLowerCase() === status);
  }

  const totalCount = items.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const start = (page - 1) * pageSize;
  return {
    page,
    pageSize,
    totalCount,
    totalPages,
    items: items.slice(start, start + pageSize),
  };
}

export function createMockPayoutRequest(body: PayoutRequestBody): PayoutRequestItem {
  const account = MOCK_PAYOUT_ACCOUNTS.find(
    (a) => a.tradingAccountId === body.tradingAccountId,
  );
  return {
    id: `req-${MOCK_PAYOUT_REQUESTS.length + 1}`,
    amountUsd: body.amountUsd,
    netAmountUsd: Math.round(body.amountUsd * 0.9 * 100) / 100,
    status: 'Pending',
    adminNotes: null,
    requestedAtUtc: new Date().toISOString(),
    processedAtUtc: null,
    completedAtUtc: null,
    tradingAccountId: body.tradingAccountId,
    rithmicAccountId: account?.rithmicAccountId ?? '',
    retirablePercent: account?.profitSplitPercent ?? 0,
  };
}
