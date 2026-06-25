/* =============================================================================
 *  DONNÉES MOCK DU DASHBOARD — DEV UNIQUEMENT
 * =============================================================================
 *  Actif quand NEXT_PUBLIC_USE_MOCK=true (puis redémarre `npm run dev`).
 *
 *  ┌──────────────────────────────────────────────────────────────────────┐
 *  │  DEUX choses par compte, toutes dans ACCOUNT_CONFIGS :                 │
 *  │                                                                        │
 *  │  • trades  : { count, wins, avgWin, avgLoss }                          │
 *  │      => GÉNÈRE une longue liste de trades (≥200) utilisée UNIQUEMENT   │
 *  │         pour : la COURBE d'équité, l'HISTOGRAMME « trading activity »  │
 *  │         (dailyPnl) et le TABLEAU des trades.                           │
 *  │                                                                        │
 *  │  • metrics : TOUT le reste du dashboard, ÉDITABLE À LA MAIN            │
 *  │      Tu saisis les VALEURS ABSOLUES ; les RAPPORTS & POURCENTAGES      │
 *  │      sont RECALCULÉS auto (winRate, profitFactor, longPercent,         │
 *  │      gainLossRatio/Percent, top20Percent, bottom80, jauges %,          │
 *  │      commission %, greenDayRate, totalTrades, avgPnlPerTrade…).        │
 *  │      Inutile d'éditer ces champs-là : ils sont écrasés au calcul.      │
 *  └──────────────────────────────────────────────────────────────────────┘
 * ========================================================================== */

import type { Account } from '@/types/account';
import type { AuthMeResponse } from '@/types/auth';
import type {
  Dashboard,
  DashboardTradesResponse,
  DailyPnlEntry,
  Gauges,
  RiskAnalysis,
  PerformancePnlResponse,
  PerformancePnlSeries,
  PlanRules,
  PnlBySymbolEntry,
  PnlByWeekdayEntry,
  RecentTrade,
  Summary,
  TradesReport,
  WinLoss,
  greenDay,
} from '@/types/dashboard';

/** Flag global : true => le front utilise les données mock ci-dessous.
 *  Activé PAR DÉFAUT (mode démo) pour que le dashboard et la page payout
 *  affichent des données et n'aient pas d'écran « aucune donnée ».
 *  Pour revenir au backend réel, définir NEXT_PUBLIC_USE_MOCK=false. */
export const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK !== 'false';

/* =============================================================================
 *  0) UTILISATEUR  (affiché en bas de la sidebar — éditable)
 * ========================================================================== */
export const MOCK_AUTH_ME: AuthMeResponse = {
  user: {
    id: 'TWF_Q0VNT0E1',
    email: 'john.doe@gmail.com',
    firstName: 'John',
    lastName: 'Doe',
    address1: '12 rue du Marché',
    city: 'Paris',
    country: 'France',
    postalCode: '75001',
    role: 'user',
    createdAt: '2026-05-01T09:00:00.000Z',
    isActive: true,
    status: 'Active',
    suspendReason: null,
    banReason: null,
    statusChangedAtUtc: null,
  },
  accounts: [],
};

/* =============================================================================
 *  1) RÉGLAGES PAR COMPTE  (LA seule section à éditer)
 * ========================================================================== */
/** Métriques affichées telles quelles (aucun calcul). */
interface AccountMetrics {
  gauges: Gauges;
  summary: Summary;
  tradesReport: TradesReport;
  winLoss: WinLoss;
  greenDay: greenDay;
  riskAnalysis: RiskAnalysis;
  pnlBySymbol: PnlBySymbolEntry[];
  pnlByWeekday: PnlByWeekdayEntry[];
  drawdownRemaining: number;
}

interface AccountConfig {
  account: Account;
  rules: PlanRules;
  /** Génère la longue liste de trades (courbe + histogramme + tableau). */
  trades: { count: number; wins: number; avgWin: number; avgLoss: number };
  /** Toutes les autres métriques — éditables à la main. */
  metrics: AccountMetrics;
}

const ACCOUNT_CONFIGS: AccountConfig[] = [
  /* ---- TWF_Q0VNT0E1 : Évaluation 50K --------------------------------------- */
  {
    account: {
      id: 'TWF_Q0VNT0E1',
      rithmicAccountId: 'TWF_Q0VNT0E1',
      planCode: 'PRO',
      tier: 'PRO',
      stage: 'Evaluation',
      displayLabel: 'TWF_Q0VNT0E1',
      initialBalance: 0,
      isActive: true,
      provisioningStatus: 'Completed',
      lifecycleStatus: 'Active',
      createdAt: '2026-05-01T09:00:00.000Z',
    },
    rules: {
      startingBalance: 0,
      finalBalance: 5000,
      minimumBalance: -3000,
      trailingDrawdown: 3000,
      dailyLossLimit: 500,
      contractLimit: 6,
      requiredProfitableTradingDays: 10,
      requiredDailyProfitThreshold: 200,
      inactivityDays: 7,
    },
    trades: { count: 210, wins: 130, avgWin: 100, avgLoss: -140 }, // courbe/histogramme/tableau
    metrics: {
      gauges: {
        balanceFinale: { percent: 36, current: 1800, target: 5000, label: 'Balance finale' },
        tradingDays: { percent: 60, current: 6, target: 10, label: 'Jours de trading' },
        drawdown: { percent: 20, current: 600, target: 3000, label: 'Drawdown' },
        dailyLoss: { percent: 50, current: 250, target: 500, label: 'Perte journalière' },
      },
      summary: {
        currentBalance: 1800,
        startingBalance: 0,
        totalPnl: 1800,
        profitFactor: 1.16,
        grossProfit: 2766,
        grossLoss: -966,
        commission: 88,
        commissionPercentOfPnl: 4.88,
      },
      tradesReport: {
        longTrades: 105,
        shortTrades: 98,
        longPercent: 50,
        avgLongPnl: 56,
        avgShortPnl: 45,
        avgTradingSize: 1.8,
        avgWinningSize: 1.7,
        avgLosingSize: 1.9,
      },
      winLoss: {
        totalTrades: 210,
        winTrades: 130,
        lossTrades: 80,
        winRate: 61.9,
        top20Percent: 67,
        top20Pnl: 1206,
        bottom80Pnl: 594,
        top20TradeCount: 42,
        bottom80TradeCount: 168,
        bestTradeUsd: 164,
        worstTradeUsd: -229,
        totalPnl: 1800,
        gainLossRatio: 0.71,
        gainLossPercent: 53.7,
        avgGain: 100,
        avgLoss: -140,
        avgPnlPerTrade: 9,
        bestWinStreak: 4,
      },
      greenDay: {
        greenDays: 40,
        redDays: 25,
        totalTradingDays: 65,
        greenDayRate: 61.5,
        bestGreenDayStreak: 6,
      },
      riskAnalysis: {
        downsideDeviationRatio: 0.4,
        lossStreakDamage: 26,
        worstLossStreakLength: 5,
        worstLossStreakUsd: -640,
        maxDrawdownUsd: 600,
        drawdownBudgetUsd: 3000,
      },
      pnlBySymbol: [
        { symbol: 'ES', pnlUsd: 820, tradeCount: 95 },
        { symbol: 'NQ', pnlUsd: 560, tradeCount: 72 },
        { symbol: 'CL', pnlUsd: -100, tradeCount: 23 },
        { symbol: 'GC', pnlUsd: 150, tradeCount: 12 },
        { symbol: 'MES', pnlUsd: 70, tradeCount: 8 },
      ],
      pnlByWeekday: [
        { dayOfWeek: '1', dayName: 'Lundi', avgPnlUsd: 156, tradingDayCount: 13 },
        { dayOfWeek: '2', dayName: 'Mardi', avgPnlUsd: 230, tradingDayCount: 14 },
        { dayOfWeek: '3', dayName: 'Mercredi', avgPnlUsd: 200, tradingDayCount: 13 },
        { dayOfWeek: '4', dayName: 'Jeudi', avgPnlUsd: 56, tradingDayCount: 13 },
        { dayOfWeek: '5', dayName: 'Vendredi', avgPnlUsd: -120, tradingDayCount: 12 },
      ],
      drawdownRemaining: 600,
    },
  },

  /* ---- TWF_Q0VNT0E2 : Préparation 100K ------------------------------------- */
  {
    account: {
      id: 'TWF_Q0VNT0E2',
      rithmicAccountId: 'TWF_Q0VNT0E2',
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
    rules: {
      startingBalance: 10000,
      finalBalance: 12000,
      minimumBalance: 4000,
      trailingDrawdown: 6000,
      dailyLossLimit: 2000,
      contractLimit: 10,
      requiredProfitableTradingDays: 5,
      requiredDailyProfitThreshold: 400,
      inactivityDays: 7,
    },
    trades: { count: 204, wins: 120, avgWin: 125, avgLoss: -150 },
    metrics: {
      gauges: {
        balanceFinale: { percent: 100, current: 12400, target: 12000, label: 'Balance finale' },
        tradingDays: { percent: 80, current: 4, target: 5, label: 'Jours de trading' },
        drawdown: { percent: 15, current: 900, target: 6000, label: 'Drawdown' },
        dailyLoss: { percent: 12.5, current: 250, target: 2000, label: 'Perte journalière' },
      },
      summary: {
        currentBalance: 12400,
        startingBalance: 10000,
        totalPnl: 2400,
        profitFactor: 1.19,
        grossProfit: 5500,
        grossLoss: -3100,
        commission: 121,
        commissionPercentOfPnl: 26.7,
      },
      tradesReport: {
        longTrades: 95,
        shortTrades: 102,
        longPercent: 50,
        avgLongPnl: 132,
        avgShortPnl: 118,
        avgTradingSize: 1.8,
        avgWinningSize: 1.9,
        avgLosingSize: 1.7,
      },
      winLoss: {
        totalTrades: 204,
        winTrades: 120,
        lossTrades: 84,
        winRate: 58.8,
        top20Percent: 60,
        top20Pnl: 1440,
        bottom80Pnl: 960,
        top20TradeCount: 41,
        bottom80TradeCount: 163,
        bestTradeUsd: 206,
        worstTradeUsd: -252,
        totalPnl: 2400,
        gainLossRatio: 0.83,
        gainLossPercent: 54.3,
        avgGain: 125,
        avgLoss: -150,
        avgPnlPerTrade: 12,
        bestWinStreak: 5,
      },
      greenDay: {
        greenDays: 42,
        redDays: 24,
        totalTradingDays: 62,
        greenDayRate: 61.3,
        bestGreenDayStreak: 5,
      },
      riskAnalysis: {
        downsideDeviationRatio: 0.7,
        lossStreakDamage: 24,
        worstLossStreakLength: 4,
        worstLossStreakUsd: -700,
        maxDrawdownUsd: 900,
        drawdownBudgetUsd: 6000,
      },
      pnlBySymbol: [
        { symbol: 'ES', pnlUsd: 1100, tradeCount: 92 },
        { symbol: 'NQ', pnlUsd: 700, tradeCount: 70 },
        { symbol: 'CL', pnlUsd: -350, tradeCount: 22 },
        { symbol: 'GC', pnlUsd: 50, tradeCount: 12 },
        { symbol: 'MES', pnlUsd: 100, tradeCount: 8 },
      ],
      pnlByWeekday: [
        { dayOfWeek: '1', dayName: 'Lundi', avgPnlUsd: 230, tradingDayCount: 12 },
        { dayOfWeek: '2', dayName: 'Mardi', avgPnlUsd: 320, tradingDayCount: 13 },
        { dayOfWeek: '3', dayName: 'Mercredi', avgPnlUsd: 280, tradingDayCount: 13 },
        { dayOfWeek: '4', dayName: 'Jeudi', avgPnlUsd: -56, tradingDayCount: 12 },
        { dayOfWeek: '5', dayName: 'Vendredi', avgPnlUsd: -120, tradingDayCount: 12 },
      ],
      drawdownRemaining: 900,
    },
  },

  /* ---- TWF_Q0VNT0E3 : Broker (financé) — pas d'« Informations Challenge » --- */
  {
    account: {
      id: 'TWF_Q0VNT0E3',
      rithmicAccountId: 'TWF_Q0VNT0E3',
      planCode: 'BROKER',
      tier: '10K',
      stage: 'Broker',
      displayLabel: 'TWF_Q0VNT0E3',
      initialBalance: 10000,
      isActive: true,
      provisioningStatus: 'Completed',
      lifecycleStatus: 'Funded',
      createdAt: '2026-03-01T09:00:00.000Z',
    },
    rules: {
      startingBalance: 10000,
      finalBalance: 10000,
      minimumBalance: 6000,
      trailingDrawdown: 4000,
      dailyLossLimit: 2500,
      contractLimit: 10,
      requiredProfitableTradingDays: 0,
      requiredDailyProfitThreshold: 0,
      inactivityDays: 30,
    },
    trades: { count: 230, wins: 150, avgWin: 120, avgLoss: -160 }, // somme = 5200 (= profit payment)
    metrics: {
      gauges: {
        balanceFinale: { percent: 0, current: 15200, target: 10000, label: 'Balance finale' },
        tradingDays: { percent: 0, current: 0, target: 0, label: 'Jours de trading' },
        drawdown: { percent: 25, current: 1000, target: 4000, label: 'Drawdown' },
        dailyLoss: { percent: 16, current: 400, target: 2500, label: 'Perte journalière' },
      },
      summary: {
        currentBalance: 15200,   // = startingBalance 10000 + totalPnl 5200 (= capital payment)
        startingBalance: 10000,
        totalPnl: 5200,          // = profit payment E3
        profitFactor: 1.41,
        grossProfit: 18000,      // 150 gains × 120
        grossLoss: -12800,       // 80 pertes × -160
        commission: 720,
        commissionPercentOfPnl: 9.6,
      },
      tradesReport: {
        longTrades: 122,
        shortTrades: 108,
        longPercent: 50,
        avgLongPnl: 198,
        avgShortPnl: 156,
        avgTradingSize: 6.8,
        avgWinningSize: 6.2,
        avgLosingSize: 7,
      },
      winLoss: {
        totalTrades: 230,
        winTrades: 150,
        lossTrades: 80,
        winRate: 65.2,
        top20Percent: 58,
        top20Pnl: 3200,
        bottom80Pnl: 2000,
        top20TradeCount: 46,
        bottom80TradeCount: 184,
        bestTradeUsd: 208,
        worstTradeUsd: -244,
        totalPnl: 5200,        // = profit payment E3
        gainLossRatio: 0.75,
        gainLossPercent: 61.9,
        avgGain: 120,          // 18000 / 150
        avgLoss: -160,         // -12800 / 80
        avgPnlPerTrade: 23,
        bestWinStreak: 5,
      },
      greenDay: {
        greenDays: 49,
        redDays: 21,
        totalTradingDays: 69,
        greenDayRate: 65.2,
        bestGreenDayStreak: 7,
      },
      riskAnalysis: {
        downsideDeviationRatio: 0.6,
        lossStreakDamage: 1.3,
        worstLossStreakLength: 4,
        worstLossStreakUsd: -650,
        maxDrawdownUsd: 1000,
        drawdownBudgetUsd: 4000,
      },
      pnlBySymbol: [
        { symbol: 'ES', pnlUsd: 2400, tradeCount: 104 },
        { symbol: 'NQ', pnlUsd: 1700, tradeCount: 78 },
        { symbol: 'CL', pnlUsd: 650, tradeCount: 25 },
        { symbol: 'GC', pnlUsd: 350, tradeCount: 15 },
        { symbol: 'MES', pnlUsd: 100, tradeCount: 8 },
      ],
      pnlByWeekday: [
        { dayOfWeek: '1', dayName: 'Lundi', avgPnlUsd: 500, tradingDayCount: 14 },
        { dayOfWeek: '2', dayName: 'Mardi', avgPnlUsd: 350, tradingDayCount: 14 },
        { dayOfWeek: '3', dayName: 'Mercredi', avgPnlUsd: 400, tradingDayCount: 14 },
        { dayOfWeek: '4', dayName: 'Jeudi', avgPnlUsd: -230, tradingDayCount: 14 },
        { dayOfWeek: '5', dayName: 'Vendredi', avgPnlUsd: 50, tradingDayCount: 13 },
      ],
      drawdownRemaining: 1000,
    },
  },
];

/* -----------------------------------------------------------------------------
 *  Comptes présents dans le menu déroulant MAIS sans données dashboard.
 *  (Comptes broker E4 / E5 — alignés sur la page payment. Aucune liste de trades
 *   ni métrique : sélectionner ces comptes affiche un dashboard vide.)
 * -------------------------------------------------------------------------- */
const EXTRA_ACCOUNTS: Account[] = [
  {
    id: 'TWF_Q0VNT0E4',
    rithmicAccountId: 'TWF_Q0VNT0E4',
    planCode: 'BROKER',
    tier: '5K',
    stage: 'Broker',
    displayLabel: 'TWF_Q0VNT0E4',
    initialBalance: 5000,
    isActive: true,
    provisioningStatus: 'Completed',
    lifecycleStatus: 'Funded',
    createdAt: '2026-03-01T09:00:00.000Z',
  },
  {
    id: 'TWF_Q0VNT0E5',
    rithmicAccountId: 'TWF_Q0VNT0E5',
    planCode: 'BROKER',
    tier: '2.5K',
    stage: 'Broker',
    displayLabel: 'TWF_Q0VNT0E5',
    initialBalance: 2500,
    isActive: true,
    provisioningStatus: 'Completed',
    lifecycleStatus: 'Funded',
    createdAt: '2026-03-01T09:00:00.000Z',
  },
];

/** Dashboard "vide" pour un compte sans config (E4 / E5) : aucune donnée de trading. */
function emptyDashboard(acc: Account): Dashboard {
  const gauge = (label: string) => ({ percent: 0, current: 0, target: 0, label });
  return {
    accountId: acc.rithmicAccountId,
    planCode: acc.planCode,
    tier: acc.tier,
    stage: acc.stage,
    lifecycleStatus: acc.lifecycleStatus,
    planRules: {
      startingBalance: acc.initialBalance,
      finalBalance: acc.initialBalance,
      minimumBalance: null,
      trailingDrawdown: 0,
      dailyLossLimit: 0,
      contractLimit: 0,
      requiredProfitableTradingDays: 0,
      requiredDailyProfitThreshold: 0,
      inactivityDays: 0,
    },
    gauges: {
      balanceFinale: { ...gauge('Balance finale'), current: acc.initialBalance, target: acc.initialBalance },
      tradingDays: gauge('Jours de trading'),
      drawdown: gauge('Drawdown'),
      dailyLoss: gauge('Perte journalière'),
    },
    summary: {
      currentBalance: acc.initialBalance,
      startingBalance: acc.initialBalance,
      totalPnl: 0,
      profitFactor: 0,
      grossProfit: 0,
      grossLoss: 0,
      commission: 0,
      commissionPercentOfPnl: 0,
    },
    tradesReport: {
      longTrades: 0, shortTrades: 0, longPercent: 0,
      avgLongPnl: 0, avgShortPnl: 0, avgTradingSize: 0, avgWinningSize: 0, avgLosingSize: 0,
    },
    winLoss: {
      totalTrades: 0, winTrades: 0, lossTrades: 0, winRate: 0,
      top20Percent: 0, top20Pnl: 0, bottom80Pnl: 0, top20TradeCount: 0, bottom80TradeCount: 0,
      bestTradeUsd: 0, worstTradeUsd: 0, totalPnl: 0, gainLossRatio: 0, gainLossPercent: 0,
      avgGain: 0, avgLoss: 0, avgPnlPerTrade: 0, bestWinStreak: 0,
    },
    dailyAnalysis: { dailyPnl: [], pnlBySymbol: [], pnlByWeekday: [], drawdownRemaining: 0 },
    greenDay: { greenDays: 0, redDays: 0, totalTradingDays: 0, greenDayRate: 0, bestGreenDayStreak: 0 },
    riskAnalysis: {
      downsideDeviationRatio: 0, lossStreakDamage: 0, worstLossStreakLength: 0,
      worstLossStreakUsd: 0, maxDrawdownUsd: 0, drawdownBudgetUsd: 0,
    },
  };
}

export const MOCK_ACCOUNTS: Account[] = [
  ...ACCOUNT_CONFIGS.map((c) => c.account),
  ...EXTRA_ACCOUNTS,
];

/* =============================================================================
 *  2) GÉNÉRATION DES TRADES  (déterministe & réaliste — ne pas éditer)
 *     PRNG seedé (pas de Math.random) => trades identiques au build/SSR/CSR.
 * ========================================================================== */
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

type Prng = () => number;

/** PRNG déterministe (mulberry32). */
function mulberry32(seed: number): Prng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Symboles pondérés (ES/NQ plus fréquents) + prix de base & volatilité réalistes.
const GEN_SYMBOLS = [
  { symbol: 'ES', exchange: 'CME', pointValue: 50, base: 5280, drift: 6, weight: 5 },
  { symbol: 'NQ', exchange: 'CME', pointValue: 20, base: 18450, drift: 25, weight: 4 },
  { symbol: 'CL', exchange: 'NYMEX', pointValue: 1000, base: 78.5, drift: 0.4, weight: 2 },
  { symbol: 'GC', exchange: 'COMEX', pointValue: 100, base: 2340, drift: 4, weight: 2 },
  { symbol: 'MES', exchange: 'CME', pointValue: 5, base: 5280, drift: 6, weight: 1 },
];
const SYMBOL_PICK = GEN_SYMBOLS.flatMap((s) => Array<typeof s>(s.weight).fill(s));

// Session US (UTC) ~13:30 → 20:00 ; ancre = vendredi 29/05/2026 (jour ouvré récent).
const SESSION_START_MIN = 13 * 60 + 30;
const SESSION_END_MIN = 20 * 60;
const ANCHOR_DAY = Date.UTC(2026, 4, 29);

function pick<T>(prng: Prng, arr: T[]): T {
  return arr[Math.floor(prng() * arr.length)] ?? arr[0];
}

/** n entiers de même signe que `total/n`, de somme EXACTE `total`, avec variation. */
function distributeAmounts(prng: Prng, n: number, total: number): number[] {
  if (n <= 0) return [];
  const spread = 0.7;
  const weights = Array.from({ length: n }, () => 1 + (prng() * 2 - 1) * spread);
  const wsum = weights.reduce((a, b) => a + b, 0);
  const ints = weights.map((w) => Math.round((total * w) / wsum));
  let diff = total - ints.reduce((a, b) => a + b, 0);
  for (let k = 0; diff !== 0; k++) {
    const step = Math.sign(diff);
    ints[k % n] += step;
    diff -= step;
  }
  return ints;
}

/** Mélange déterministe (Fisher-Yates). */
function shuffle<T>(prng: Prng, arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateTrades(cfg: AccountConfig): RecentTrade[] {
  const { count, wins, avgWin, avgLoss } = cfg.trades;
  const accountId = cfg.account.rithmicAccountId;
  const losses = count - wins;
  const prng = mulberry32(hashSeed(accountId));

  // PnL variés mais de somme exacte (cohérence de la courbe/histogramme).
  const winPnls = distributeAmounts(prng, wins, wins * avgWin);
  const lossPnls = distributeAmounts(prng, losses, losses * avgLoss);

  // Séquence gagnant/perdant mélangée => streaks naturels.
  const outcomes = shuffle(prng, [
    ...Array<boolean>(wins).fill(true),
    ...Array<boolean>(losses).fill(false),
  ]);

  // Dates : on remonte le temps en sautant les week-ends, nb de trades/jour variable.
  const dates: number[] = [];
  let dayOffset = 0;
  while (dates.length < count) {
    const dayMs = ANCHOR_DAY - dayOffset * 86_400_000;
    dayOffset++;
    const dow = new Date(dayMs).getUTCDay();
    if (dow === 0 || dow === 6) continue; // week-end exclu
    const perDay = 1 + Math.floor(prng() * 6); // 1 à 6 trades / jour
    for (let k = 0; k < perDay && dates.length < count; k++) dates.push(dayMs);
  }

  let wi = 0;
  let li = 0;
  const trades: RecentTrade[] = [];
  for (let i = 0; i < count; i++) {
    const pnl = outcomes[i] ? winPnls[wi++] : lossPnls[li++];
    const sym = pick(prng, SYMBOL_PICK);
    const side: 'Long' | 'Short' = prng() < 0.5 ? 'Long' : 'Short';
    const qty = 1 + Math.floor(prng() * prng() * 4); // biaisé vers 1-2 (jusqu'à 4)
    const sign = side === 'Long' ? 1 : -1;

    const entryPrice = round2(sym.base + (prng() * 2 - 1) * sym.drift * 6);
    const points = pnl / (sym.pointValue * qty);
    const exitPrice = round2(entryPrice + sign * points);

    const entryMin = SESSION_START_MIN + Math.floor(prng() * (SESSION_END_MIN - SESSION_START_MIN - 90));
    const durationMin = 3 + Math.floor(prng() * 87); // 3 à 90 min
    const entryMs = dates[i] + entryMin * 60_000;
    const exitMs = entryMs + durationMin * 60_000;
    const entryTimeUtc = new Date(entryMs).toISOString();
    const exitTimeUtc = new Date(exitMs).toISOString();
    const h = Math.floor(durationMin / 60);
    const m = durationMin % 60;

    trades.push({
      accountId,
      symbol: sym.symbol,
      exchange: sym.exchange,
      side,
      quantity: qty,
      entryPrice,
      entryTimeUtc,
      entryDateUtc: entryTimeUtc.slice(0, 10),
      entrySource: 'Manual',
      exitPrice,
      exitTimeUtc,
      exitDateUtc: exitTimeUtc.slice(0, 10),
      realizedPnlPoints: round2(points),
      realizedPnlUsd: pnl,
      duration: h > 0 ? `${h}h ${m}m` : `${m}m`,
    });
  }
  return trades;
}

const ALL_TRADES: RecentTrade[] = ACCOUNT_CONFIGS.flatMap(generateTrades);

/* =============================================================================
 *  3) COURBE + HISTOGRAMME  (dérivés des trades — ne pas éditer)
 *     Seuls dailyPnl (histogramme « trading activity ») et la courbe d'équité
 *     sont calculés depuis les trades. Tout le reste vient de metrics.
 * ========================================================================== */
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const round0 = (n: number) => Math.round(n);
const round1 = (n: number) => Math.round(n * 10) / 10;
const clampPct = (n: number) => Math.max(0, Math.min(100, round1(n)));
const safeDiv = (a: number, b: number) => (b === 0 ? 0 : a / b);

function tradesFor(accountId: string): RecentTrade[] {
  return ALL_TRADES.filter((t) => t.accountId === accountId);
}

function byExitAsc(a: RecentTrade, b: RecentTrade): number {
  return new Date(a.exitTimeUtc).getTime() - new Date(b.exitTimeUtc).getTime();
}

function buildDailyPnl(trades: RecentTrade[]): DailyPnlEntry[] {
  const byDate = new Map<string, RecentTrade[]>();
  for (const t of trades) {
    const list = byDate.get(t.entryDateUtc) ?? [];
    list.push(t);
    byDate.set(t.entryDateUtc, list);
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, ts]) => ({
      date,
      realizedPnlPoints: round2(sum(ts.map((t) => t.realizedPnlPoints))),
      realizedPnlUsd: round0(sum(ts.map((t) => t.realizedPnlUsd))),
      tradeCount: ts.length,
    }));
}

function buildSeriesFrom(accountId: string, trades: RecentTrade[]): PerformancePnlSeries {
  const sorted = [...trades].sort(byExitAsc);
  const points = [
    { tradeIndex: 0, tradeTimeUtc: sorted[0]?.entryTimeUtc ?? '2026-01-01T00:00:00.000Z', pnlUsd: 0 },
  ];
  let cum = 0;
  sorted.forEach((t, i) => {
    cum += t.realizedPnlUsd;
    points.push({ tradeIndex: i + 1, tradeTimeUtc: t.exitTimeUtc, pnlUsd: round0(cum) });
  });
  return { accountId, points };
}

const ALL_DATES = ALL_TRADES.flatMap((t) => [t.entryDateUtc, t.exitDateUtc]).sort();
const FROM_DATE = ALL_DATES[0] ?? '2026-01-01';
const TO_DATE = ALL_DATES[ALL_DATES.length - 1] ?? '2026-05-31';

/* -----------------------------------------------------------------------------
 *  Filtrage par plage de dates (day / week / month / custom).
 *  Les dates sont des `YYYY-MM-DD` => comparaison lexicographique sûre.
 *  `range` null/undefined => aucun filtre (toute la période).
 * -------------------------------------------------------------------------- */
export type MockDateRange = { fromDate?: string; toDate?: string } | null | undefined;

function inDateRange(t: RecentTrade, range: MockDateRange): boolean {
  if (!range) return true;
  if (range.fromDate && t.entryDateUtc < range.fromDate) return false;
  if (range.toDate && t.entryDateUtc > range.toDate) return false;
  return true;
}

function tradesForRange(accountId: string, range: MockDateRange): RecentTrade[] {
  return tradesFor(accountId).filter((t) => inDateRange(t, range));
}

/** Dernière date de trade. Sert d'ancre aux presets day/week/month en mode mock :
 *  les trades sont historiques, une ancre « aujourd'hui » tomberait dans le vide. */
export const MOCK_LATEST_TRADE_DATE = TO_DATE;

/* =============================================================================
 *  4) EXPORTS consommés par les services API
 *     dailyPnl (histogramme) = dérivé des trades ; le reste = metrics (manuel).
 * ========================================================================== */
export function getMockDashboard(accountId: string, range?: MockDateRange): Dashboard {
  const found = ACCOUNT_CONFIGS.find((c) => c.account.rithmicAccountId === accountId);
  // Comptes présents dans le menu mais sans données (E4 / E5) => dashboard vide.
  if (!found) {
    const extra = EXTRA_ACCOUNTS.find((a) => a.rithmicAccountId === accountId);
    if (extra) return emptyDashboard(extra);
  }
  const cfg = found ?? ACCOUNT_CONFIGS[0];
  const { account, rules, metrics: m } = cfg;

  // --- Jauges : `percent` recalculé depuis current/target -------------------
  const gauges: Gauges = {
    balanceFinale: {
      ...m.gauges.balanceFinale,
      percent: clampPct(
        safeDiv(
          m.gauges.balanceFinale.current - rules.startingBalance,
          m.gauges.balanceFinale.target - rules.startingBalance,
        ) * 100,
      ),
    },
    tradingDays: {
      ...m.gauges.tradingDays,
      percent: clampPct(safeDiv(m.gauges.tradingDays.current, m.gauges.tradingDays.target) * 100),
    },
    drawdown: {
      ...m.gauges.drawdown,
      percent: clampPct(safeDiv(m.gauges.drawdown.current, m.gauges.drawdown.target) * 100),
    },
    dailyLoss: {
      ...m.gauges.dailyLoss,
      percent: clampPct(safeDiv(m.gauges.dailyLoss.current, m.gauges.dailyLoss.target) * 100),
    },
  };

  // --- Résumé : profitFactor & commission % recalculés ----------------------
  const summary: Summary = {
    ...m.summary,
    profitFactor: round2(safeDiv(m.summary.grossProfit, Math.abs(m.summary.grossLoss))),
    commissionPercentOfPnl: round1(safeDiv(m.summary.commission, Math.abs(m.summary.totalPnl)) * 100),
  };

  // --- Rapport trades : longPercent recalculé -------------------------------
  const tradesReport: TradesReport = {
    ...m.tradesReport,
    longPercent: round1(
      safeDiv(m.tradesReport.longTrades, m.tradesReport.longTrades + m.tradesReport.shortTrades) * 100,
    ),
  };

  // --- Win/Loss : totaux, taux et ratios recalculés -------------------------
  const totalTrades = m.winLoss.winTrades + m.winLoss.lossTrades;
  const winLoss: WinLoss = {
    ...m.winLoss,
    totalTrades,
    winRate: round1(safeDiv(m.winLoss.winTrades, totalTrades) * 100),
    avgPnlPerTrade: round0(safeDiv(m.winLoss.totalPnl, totalTrades)),
    gainLossRatio: round2(safeDiv(m.winLoss.avgGain, Math.abs(m.winLoss.avgLoss))),
    gainLossPercent: clampPct(safeDiv(m.winLoss.avgGain, m.winLoss.avgGain + Math.abs(m.winLoss.avgLoss)) * 100),
    top20Percent: round1(safeDiv(m.winLoss.top20Pnl, m.winLoss.totalPnl) * 100),
    bottom80Pnl: round0(m.winLoss.totalPnl - m.winLoss.top20Pnl),
    bottom80TradeCount: totalTrades - (m.winLoss.top20TradeCount ?? 0),
  };

  // --- Jours verts : total & taux recalculés --------------------------------
  const totalTradingDays = m.greenDay.greenDays + m.greenDay.redDays;
  const greenDayMetric: greenDay = {
    ...m.greenDay,
    totalTradingDays,
    greenDayRate: round1(safeDiv(m.greenDay.greenDays, totalTradingDays) * 100),
  };

  return {
    accountId: account.rithmicAccountId,
    planCode: account.planCode,
    tier: account.tier,
    stage: account.stage,
    lifecycleStatus: account.lifecycleStatus,
    planRules: rules,
    gauges,
    summary,
    tradesReport,
    winLoss,
    dailyAnalysis: {
      dailyPnl: buildDailyPnl(tradesForRange(account.rithmicAccountId, range)), // histogramme (dérivé, filtré par plage)
      pnlBySymbol: m.pnlBySymbol,
      pnlByWeekday: m.pnlByWeekday,
      drawdownRemaining: m.drawdownRemaining,
    },
    greenDay: greenDayMetric,
    riskAnalysis: m.riskAnalysis,
  };
}

export function mockTradesResponse(
  accountId: string,
  range?: MockDateRange,
): DashboardTradesResponse {
  const trades = tradesForRange(accountId, range);
  return {
    fromDate: range?.fromDate ?? FROM_DATE,
    toDate: range?.toDate ?? TO_DATE,
    count: trades.length,
    trades,
  };
}

/** Courbe d'équité (Performance PnL) construite depuis les trades filtrés par plage. */
export function getMockPerformancePnl(range?: MockDateRange): PerformancePnlResponse {
  return {
    fromDate: range?.fromDate ?? FROM_DATE,
    toDate: range?.toDate ?? TO_DATE,
    series: ACCOUNT_CONFIGS.map((c) =>
      buildSeriesFrom(c.account.rithmicAccountId, tradesForRange(c.account.rithmicAccountId, range)),
    ),
  };
}

/** Période complète (rétro-compat / défaut sans filtre). */
export const MOCK_PERFORMANCE_PNL: PerformancePnlResponse = getMockPerformancePnl();
