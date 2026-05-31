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
 *     => uniquement DEMO-003. Les comptes en évaluation/préparation sont exclus.
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_ACCOUNTS: PayoutAccount[] = [
  {
    tradingAccountId: 'TWF_Q0VNT0E3',
    rithmicAccountId: 'DEMO-003',
    label: 'TWF_Q0VNT0E3',
    capitalUsd: 104200,       // = balance courante du compte broker
    initialBalanceUsd: 100000,
    pnlRetirableUsd: 3360,    // montant retirable maintenant (~80% du PnL 4200)
    pendingPayoutUsd: 500,    // demande en attente
    lastPayoutAtUtc: '2026-04-12T10:00:00.000Z',
    profitSplitPercent: 80,
    profitSplitLabel: '80 %',
  },
];

/* -----------------------------------------------------------------------------
 *  2) RÉSUMÉ (4 stats en haut de page)
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_SUMMARY: PayoutSummary = {
  totalPnlAllAccounts: 4200,     // PnL du compte broker
  payoutCount: 2,                // = nb de demandes « Approved »
  totalWithdrawn: 1800,          // = somme des montants nets approuvés (1080 + 720)
  activeBrokerAccountCount: 1,
  totalWithdrawable: 3360,       // = pnlRetirableUsd du compte broker
  totalCurrentBalance: 104200,   // = capitalUsd du compte broker
  totalInitialBalance: 100000,   // = initialBalanceUsd du compte broker
  pendingPayoutAmount: 500,      // = pendingPayoutUsd
};

/* -----------------------------------------------------------------------------
 *  3) DEMANDES DE PAYOUT (tableau « Historique des demandes »)
 *     status reconnus : 'Approved' | 'Pending' | 'Rejected'
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_REQUESTS: PayoutRequestItem[] = [
  {
    id: 'req-1', amountUsd: 1200, netAmountUsd: 1080, status: 'Approved',
    adminNotes: null, requestedAtUtc: '2026-04-10T09:00:00.000Z',
    processedAtUtc: '2026-04-11T09:00:00.000Z', completedAtUtc: '2026-04-12T10:00:00.000Z',
    tradingAccountId: 'TWF_Q0VNT0E3', rithmicAccountId: 'DEMO-003', retirablePercent: 80,
  },
  {
    id: 'req-2', amountUsd: 800, netAmountUsd: 720, status: 'Approved',
    adminNotes: null, requestedAtUtc: '2026-04-10T09:30:00.000Z',
    processedAtUtc: '2026-04-11T09:30:00.000Z', completedAtUtc: '2026-04-12T10:30:00.000Z',
    tradingAccountId: 'TWF_Q0VNT0E3', rithmicAccountId: 'DEMO-003', retirablePercent: 80,
  },
  {
    id: 'req-3', amountUsd: 500, netAmountUsd: 450, status: 'Pending',
    adminNotes: null, requestedAtUtc: '2026-05-28T14:00:00.000Z',
    processedAtUtc: null, completedAtUtc: null,
    tradingAccountId: 'TWF_Q0VNT0E3', rithmicAccountId: 'DEMO-003', retirablePercent: 80,
  },
  {
    id: 'req-4', amountUsd: 300, netAmountUsd: 270, status: 'Rejected',
    adminNotes: 'Documents manquants', requestedAtUtc: '2026-03-15T11:00:00.000Z',
    processedAtUtc: '2026-03-16T11:00:00.000Z', completedAtUtc: null,
    tradingAccountId: 'TWF_Q0VNT0E3', rithmicAccountId: 'DEMO-003', retirablePercent: 80,
  },
];

/* -----------------------------------------------------------------------------
 *  4) RÉPARTITION PAR COMPTE (donut — montants approuvés uniquement)
 *     total = somme des slices ; percent = part de chaque compte.
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_DISTRIBUTION: PayoutDistributionResponse = {
  totalApprovedUsd: 2000, // = 1200 + 800 (compte broker DEMO-003)
  slices: [
    { rithmicAccountId: 'DEMO-003', totalApprovedUsd: 2000, percent: 100 },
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
    { date: '2026-01-01', label: 'janv. 26', byAccount: { 'DEMO-003': 300 },  totalUsd: 300 },
    { date: '2026-02-01', label: 'févr. 26', byAccount: { 'DEMO-003': 0 },    totalUsd: 0 },
    { date: '2026-03-01', label: 'mars 26',  byAccount: { 'DEMO-003': 700 },  totalUsd: 700 },
    { date: '2026-04-01', label: 'avr. 26',  byAccount: { 'DEMO-003': 1000 }, totalUsd: 1000 },
    { date: '2026-05-01', label: 'mai 26',   byAccount: { 'DEMO-003': 0 },    totalUsd: 0 },
  ],
};

/* -----------------------------------------------------------------------------
 *  6) PERFORMANCE (courbe « PnL retirable » — une série par période)
 *     `withdrawableUsd` = montant retirable cumulé à la date.
 * -------------------------------------------------------------------------- */
export const MOCK_PAYOUT_PERFORMANCE: Record<PayoutPerformancePeriod, PayoutPerformancePoint[]> = {
  '1M': [
    { date: '2026-05-04', label: 'S1', withdrawableUsd: 1800 },
    { date: '2026-05-11', label: 'S2', withdrawableUsd: 2200 },
    { date: '2026-05-18', label: 'S3', withdrawableUsd: 2600 },
    { date: '2026-05-25', label: 'S4', withdrawableUsd: 3022 },
  ],
  '3M': [
    { date: '2026-03-01', label: 'MARS', withdrawableUsd: 1200 },
    { date: '2026-04-01', label: 'AVR',  withdrawableUsd: 2100 },
    { date: '2026-05-01', label: 'MAI',  withdrawableUsd: 3022 },
  ],
  '1Y': [
    { date: '2025-06-01', label: 'JUIN', withdrawableUsd: 400 },
    { date: '2025-08-01', label: 'AOÛT', withdrawableUsd: 850 },
    { date: '2025-10-01', label: 'OCT',  withdrawableUsd: 1400 },
    { date: '2025-12-01', label: 'DÉC',  withdrawableUsd: 1900 },
    { date: '2026-02-01', label: 'FÉV',  withdrawableUsd: 2300 },
    { date: '2026-04-01', label: 'AVR',  withdrawableUsd: 2700 },
    { date: '2026-05-01', label: 'MAI',  withdrawableUsd: 3022 },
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
