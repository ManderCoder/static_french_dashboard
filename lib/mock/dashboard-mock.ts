/* =============================================================================
 *  DONNÉES MOCK DU DASHBOARD — DEV UNIQUEMENT
 * =============================================================================
 *  Active ces données en mettant NEXT_PUBLIC_USE_MOCK=true dans .env.local
 *  (puis redémarre `npm run dev`).
 *
 *  👉 STRUCTURE PLATE : chaque métrique est une valeur littérale que tu peux
 *     changer À LA MAIN, indépendamment des autres. Rien n'est recalculé.
 *     Les valeurs ci-dessous partent d'un jeu cohérent (sommes/ratios qui
 *     s'emboîtent) — à toi de les ajuster comme tu veux.
 *
 *  Sections éditables :
 *    1) MOCK_ACCOUNTS        — comptes (menu déroulant)
 *    2) MOCK_DASHBOARD       — TOUTES les métriques (cartes, jauges, analyses…)
 *    3) MOCK_TRADES          — lignes du tableau « trades récents »
 *    4) MOCK_PERFORMANCE_PNL — points du graphique d'équité
 * ========================================================================== */

import type { Account } from '@/types/account';
import type {
  Dashboard,
  DashboardTradesResponse,
  PerformancePnlResponse,
  RecentTrade,
} from '@/types/dashboard';

/** Flag global : true => le front utilise les données mock ci-dessous. */
export const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

/* =============================================================================
 *  1) COMPTES  (menu déroulant en haut du dashboard)
 *     Seuls les comptes `provisioningStatus: 'Completed'` sont affichés.
 * ========================================================================== */
export const MOCK_ACCOUNTS: Account[] = [
  {
    id: 'TWF_Q0VNT0E1', // Base64 de 'DEMO-001' pour simuler un ID encodé
    rithmicAccountId: 'DEMO-001',
    planCode: 'PRO',
    tier: 'PRO',
    stage: 'Évaluation',
    displayLabel: 'TWF_Q0VNT0E1',
    initialBalance: 50000,
    isActive: true,
    provisioningStatus: 'Completed',
    lifecycleStatus: 'Active',
    createdAt: '2026-05-01T09:00:00.000Z',
  },
  {
    id: 'TWF_Q0VNT0E2', // Base64 de 'DEMO-002' pour simuler un ID encodé
    rithmicAccountId: 'DEMO-002',
    planCode: 'EXPERT',
    tier: 'EXPERT',
    stage: 'PREPARATION',
    displayLabel: 'TWF_Q0VNT0E2',
    initialBalance: 100000,
    isActive: false,
    provisioningStatus: 'Completed',
    lifecycleStatus: 'Active',
    createdAt: '2026-04-15T09:00:00.000Z',
  },
];

/* =============================================================================
 *  2) DASHBOARD  (toutes les métriques affichées — éditable champ par champ)
 *     Le même objet est renvoyé pour le compte sélectionné ; seuls
 *     accountId / tier / stage / planCode sont repris du compte choisi.
 * ========================================================================== */
export const MOCK_DASHBOARD: Dashboard = {
  accountId: 'DEMO-001',
  planCode: 'PRO',
  tier: 'PRO',
  stage: 'Évaluation',
  lifecycleStatus: 'Active',

  // --- Règles du plan -------------------------------------------------------
  planRules: {
    startingBalance: 50000,
    finalBalance: 53000,
    minimumBalance: 48000,
    trailingDrawdown: 2000,
    dailyLossLimit: 1000,
    contractLimit: 6,
    requiredProfitableTradingDays: 10,
    requiredDailyProfitThreshold: 200,
    inactivityDays: 7,
  },

  // --- Jauges (4 anneaux de progression) ------------------------------------
  //  percent = remplissage de l'anneau (0–100) | current/target = libellés
  gauges: {
    balanceFinale: { percent: 87.7, current: 52630, target: 53000, label: 'Balance finale' },
    tradingDays: { percent: 60, current: 6, target: 10, label: 'Jours de trading' },
    drawdown: { percent: 20, current: 400, target: 2000, label: 'Drawdown' },
    dailyLoss: { percent: 3, current: 30, target: 1000, label: 'Perte journalière' },
  },

  // --- Résumé financier -----------------------------------------------------
  summary: {
    currentBalance: 52630,   // = startingBalance + totalPnl
    startingBalance: 50000,
    totalPnl: 2630,          // = grossProfit + grossLoss
    profitFactor: 2.98,      // = grossProfit / |grossLoss|
    grossProfit: 3960,
    grossLoss: -1330,
    commission: 80,
    commissionPercentOfPnl: 3.0,
  },

  // --- Rapport sur les trades ----------------------------------------------
  tradesReport: {
    longTrades: 9,
    shortTrades: 5,
    longPercent: 64.3,       // = longTrades / (long+short) * 100
    avgLongPnl: 296,
    avgShortPnl: -6,
    avgTradingSize: 1.4,
    avgWinningSize: 1.7,
    avgLosingSize: 1.0,
  },

  // --- Gains / Pertes -------------------------------------------------------
  winLoss: {
    totalTrades: 14,         // = winTrades + lossTrades
    winTrades: 9,
    lossTrades: 5,
    winRate: 64.3,           // = winTrades / totalTrades * 100
    top20Percent: 74.1,      // part du PnL réalisée par le top 20% des trades
    top20Pnl: 1950,
    bottom80Pnl: 680,        // = totalPnl - top20Pnl
    top20TradeCount: 3,
    bottom80TradeCount: 11,
    bestTradeUsd: 750,
    worstTradeUsd: -400,
    totalPnl: 2630,
    gainLossRatio: 1.65,     // = avgGain / |avgLoss|
    gainLossPercent: 74.9,   // anneau « Ratio » (0–100)
    avgGain: 440,            // = grossProfit / winTrades
    avgLoss: -266,           // = grossLoss / lossTrades
    avgPnlPerTrade: 188,     // = totalPnl / totalTrades
    bestWinStreak: 3,
  },

  // --- Analyse journalière (graphiques bas de page) -------------------------
  dailyAnalysis: {
    // somme des realizedPnlUsd = totalPnl (2630) ; somme des tradeCount = 14
    dailyPnl: [
      { date: '2026-05-25', realizedPnlPoints: 26.0,  realizedPnlUsd: 1000, tradeCount: 2 },
      { date: '2026-05-26', realizedPnlPoints: -4.78, realizedPnlUsd: -30,  tradeCount: 2 },
      { date: '2026-05-27', realizedPnlPoints: 16.0,  realizedPnlUsd: 450,  tradeCount: 3 },
      { date: '2026-05-28', realizedPnlPoints: -5.0,  realizedPnlUsd: 140,  tradeCount: 2 },
      { date: '2026-05-29', realizedPnlPoints: -0.91, realizedPnlUsd: 170,  tradeCount: 2 },
      { date: '2026-05-30', realizedPnlPoints: 5.0,   realizedPnlUsd: 750,  tradeCount: 1 },
      { date: '2026-05-31', realizedPnlPoints: -14.5, realizedPnlUsd: 150,  tradeCount: 2 },
    ],
    // somme des pnlUsd = totalPnl (2630) ; somme des tradeCount = 14
    pnlBySymbol: [
      { symbol: 'ES', pnlUsd: 2200, tradeCount: 6 },
      { symbol: 'CL', pnlUsd: 510,  tradeCount: 2 },
      { symbol: 'NQ', pnlUsd: 440,  tradeCount: 4 },
      { symbol: 'GC', pnlUsd: -520, tradeCount: 2 },
    ],
    pnlByWeekday: [
      { dayOfWeek: '1', dayName: 'Lundi',    avgPnlUsd: 1000, tradingDayCount: 1 },
      { dayOfWeek: '2', dayName: 'Mardi',    avgPnlUsd: -30,  tradingDayCount: 1 },
      { dayOfWeek: '3', dayName: 'Mercredi', avgPnlUsd: 450,  tradingDayCount: 1 },
      { dayOfWeek: '4', dayName: 'Jeudi',    avgPnlUsd: 140,  tradingDayCount: 1 },
      { dayOfWeek: '5', dayName: 'Vendredi', avgPnlUsd: 170,  tradingDayCount: 1 },
    ],
    drawdownRemaining: 400, // drawdown consommé ; le composant affiche (trailing − ce montant)
  },

  // --- Jours verts / rouges -------------------------------------------------
  greenDay: {
    greenDays: 6,            // = nb de jours dont realizedPnlUsd > 0
    redDays: 1,
    totalTradingDays: 7,     // = greenDays + redDays
    greenDayRate: 85.7,      // = greenDays / totalTradingDays * 100
    bestGreenDayStreak: 5,
  },

  // --- Analyse de risque ----------------------------------------------------
  riskAnalysis: {
    downsideDeviationRatio: 0.4,
    lossStreakDamage: 26,   // (moy. des sommes de pertes par série) / (perte moy. par trade)
    worstLossStreakLength: 1,
    worstLossStreakUsd: -400,
    maxDrawdownUsd: 400,
    drawdownBudgetUsd: 2000,
  },
};

/* =============================================================================
 *  3) TRADES  (tableau « trades récents » — éditable ligne par ligne)
 *     `accountId` doit correspondre au `rithmicAccountId` d'un compte.
 * ========================================================================== */
export const MOCK_TRADES: RecentTrade[] = [
  {
    accountId: 'DEMO-001', symbol: 'ES', exchange: 'CME', side: 'Long', quantity: 2,
    entryPrice: 5280.25, entryTimeUtc: '2026-05-31T13:32:00.000Z', entryDateUtc: '2026-05-31',
    entrySource: 'Manual', exitPrice: 5285.75, exitTimeUtc: '2026-05-31T13:58:00.000Z',
    exitDateUtc: '2026-05-31', realizedPnlPoints: 5.5, realizedPnlUsd: 550, duration: '26m',
  },
  {
    accountId: 'DEMO-001', symbol: 'NQ', exchange: 'CME', side: 'Short', quantity: 1,
    entryPrice: 18450.0, entryTimeUtc: '2026-05-31T14:10:00.000Z', entryDateUtc: '2026-05-31',
    entrySource: 'Manual', exitPrice: 18470.0, exitTimeUtc: '2026-05-31T14:22:00.000Z',
    exitDateUtc: '2026-05-31', realizedPnlPoints: -20.0, realizedPnlUsd: -400, duration: '12m',
  },
  {
    accountId: 'DEMO-001', symbol: 'ES', exchange: 'CME', side: 'Long', quantity: 3,
    entryPrice: 5274.0, entryTimeUtc: '2026-05-30T15:05:00.000Z', entryDateUtc: '2026-05-30',
    entrySource: 'Manual', exitPrice: 5279.0, exitTimeUtc: '2026-05-30T15:40:00.000Z',
    exitDateUtc: '2026-05-30', realizedPnlPoints: 5.0, realizedPnlUsd: 750, duration: '35m',
  },
  {
    accountId: 'DEMO-001', symbol: 'CL', exchange: 'NYMEX', side: 'Long', quantity: 1,
    entryPrice: 78.50, entryTimeUtc: '2026-05-29T13:15:00.000Z', entryDateUtc: '2026-05-29',
    entrySource: 'Manual', exitPrice: 78.79, exitTimeUtc: '2026-05-29T13:45:00.000Z',
    exitDateUtc: '2026-05-29', realizedPnlPoints: 0.29, realizedPnlUsd: 290, duration: '30m',
  },
  {
    accountId: 'DEMO-001', symbol: 'GC', exchange: 'COMEX', side: 'Short', quantity: 1,
    entryPrice: 2342.0, entryTimeUtc: '2026-05-29T15:10:00.000Z', entryDateUtc: '2026-05-29',
    entrySource: 'Manual', exitPrice: 2343.2, exitTimeUtc: '2026-05-29T15:30:00.000Z',
    exitDateUtc: '2026-05-29', realizedPnlPoints: -1.2, realizedPnlUsd: -120, duration: '20m',
  },
  {
    accountId: 'DEMO-002', symbol: 'NQ', exchange: 'CME', side: 'Long', quantity: 2,
    entryPrice: 18400.0, entryTimeUtc: '2026-05-27T14:45:00.000Z', entryDateUtc: '2026-05-27',
    entrySource: 'Manual', exitPrice: 18413.0, exitTimeUtc: '2026-05-27T15:10:00.000Z',
    exitDateUtc: '2026-05-27', realizedPnlPoints: 13.0, realizedPnlUsd: 520, duration: '25m',
  },
];

/* =============================================================================
 *  4) COURBE DE PERFORMANCE (graphique d'équité cumulée par compte)
 *     `pnlUsd` = PnL cumulé. Le dernier point devrait valoir le totalPnl.
 * ========================================================================== */
export const MOCK_PERFORMANCE_PNL: PerformancePnlResponse = {
  fromDate: '2026-05-25',
  toDate: '2026-05-31',
  series: [
    {
      accountId: 'DEMO-001',
      points: [
        { tradeIndex: 0, tradeTimeUtc: '2026-05-25T13:30:00.000Z', pnlUsd: 0 },
        { tradeIndex: 1, tradeTimeUtc: '2026-05-25T15:20:00.000Z', pnlUsd: 1000 },
        { tradeIndex: 2, tradeTimeUtc: '2026-05-26T16:40:00.000Z', pnlUsd: 970 },
        { tradeIndex: 3, tradeTimeUtc: '2026-05-27T16:52:00.000Z', pnlUsd: 1420 },
        { tradeIndex: 4, tradeTimeUtc: '2026-05-28T15:45:00.000Z', pnlUsd: 1560 },
        { tradeIndex: 5, tradeTimeUtc: '2026-05-29T15:30:00.000Z', pnlUsd: 1730 },
        { tradeIndex: 6, tradeTimeUtc: '2026-05-30T15:40:00.000Z', pnlUsd: 2480 },
        { tradeIndex: 7, tradeTimeUtc: '2026-05-31T14:22:00.000Z', pnlUsd: 2630 },
      ],
    },
    {
      accountId: 'DEMO-002',
      points: [
        { tradeIndex: 0, tradeTimeUtc: '2026-05-25T13:30:00.000Z', pnlUsd: 0 },
        { tradeIndex: 1, tradeTimeUtc: '2026-05-27T15:10:00.000Z', pnlUsd: 520 },
        { tradeIndex: 2, tradeTimeUtc: '2026-05-28T15:38:00.000Z', pnlUsd: 770 },
        { tradeIndex: 3, tradeTimeUtc: '2026-05-31T16:28:00.000Z', pnlUsd: 1020 },
      ],
    },
  ],
};

/* =============================================================================
 *  EXPORTS consommés par les services API  (ne pas avoir besoin d'y toucher)
 * ========================================================================== */
export function getMockDashboard(accountId: string): Dashboard {
  const account = MOCK_ACCOUNTS.find((a) => a.rithmicAccountId === accountId);
  return {
    ...MOCK_DASHBOARD,
    accountId,
    tier: account?.tier ?? MOCK_DASHBOARD.tier,
    stage: account?.stage ?? MOCK_DASHBOARD.stage,
    planCode: account?.planCode ?? MOCK_DASHBOARD.planCode,
  };
}

export function mockTradesResponse(accountId: string): DashboardTradesResponse {
  const trades = MOCK_TRADES.filter((t) => t.accountId === accountId);
  return { fromDate: '2026-05-25', toDate: '2026-05-31', count: trades.length, trades };
}
