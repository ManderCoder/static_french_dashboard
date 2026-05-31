export interface PlanRules {
  startingBalance: number;
  finalBalance: number;
  minimumBalance: number | null;
  trailingDrawdown: number;
  dailyLossLimit: number;
  contractLimit: number;
  requiredProfitableTradingDays: number;
  requiredDailyProfitThreshold: number;
  inactivityDays: number;
}

export interface Gauge {
  percent: number;
  current: number;
  target: number;
  label: string;
}

export interface Gauges {
  balanceFinale: Gauge;
  tradingDays: Gauge;
  drawdown: Gauge;
  dailyLoss: Gauge;
}

export interface Summary {
  currentBalance: number;
  startingBalance: number;
  totalPnl: number;
  profitFactor: number;
  grossProfit: number;
  grossLoss: number;
  commission: number;
  commissionPercentOfPnl: number;
}

export interface TradesReport {
  longTrades: number;
  shortTrades: number;
  longPercent: number;
  avgLongPnl: number;
  avgShortPnl: number;
  avgTradingSize: number;
  avgWinningSize: number;
  avgLosingSize: number;
}

export interface WinLoss {
  totalTrades: number;
  winTrades: number;
  lossTrades: number;
  winRate: number;
  top20Percent: number;
  top20Pnl: number;
  /** PnL of the other ~80% of trades (replaces deriving from total − top20). */
  bottom80Pnl?: number;
  top20TradeCount?: number;
  bottom80TradeCount?: number;
  bestTradeUsd?: number;
  worstTradeUsd?: number;
  totalPnl: number;
  gainLossRatio: number;
  gainLossPercent: number;
  avgGain: number;
  avgLoss: number;
  avgPnlPerTrade: number;
  bestWinStreak: number;
}

export interface greenDay {
  greenDays: number;
  redDays: number;
  totalTradingDays: number;
  greenDayRate: number;
  bestGreenDayStreak: number;
}

export interface DailyPnlEntry {
  date: string;
  realizedPnlPoints: number;
  realizedPnlUsd: number;
  tradeCount: number;
}

export interface PnlBySymbolEntry {
  symbol: string;
  pnlUsd: number;
  tradeCount: number;
}

export interface PnlByWeekdayEntry {
  dayOfWeek: string;
  dayName: string;
  avgPnlUsd: number;
  tradingDayCount: number;
}

export interface DailyAnalysis {
  dailyPnl: DailyPnlEntry[];
  pnlBySymbol: PnlBySymbolEntry[];
  pnlByWeekday: PnlByWeekdayEntry[];
  drawdownRemaining: number;
}

export interface RiskAnalysis {
  downsideDeviationRatio: number;
  lossStreakDamage: number;
  worstLossStreakLength: number;
  worstLossStreakUsd: number;
  maxDrawdownUsd: number;
  drawdownBudgetUsd: number;
}

export interface RecentTrade {
  accountId: string;
  symbol: string;
  exchange: string;
  side: string;
  quantity: number;
  entryPrice: number;
  entryTimeUtc: string;
  entryDateUtc: string;
  entrySource: string;
  exitPrice: number;
  exitTimeUtc: string;
  exitDateUtc: string;
  realizedPnlPoints: number;
  realizedPnlUsd: number;
  duration: string;
}

export interface Dashboard {
  accountId: string;
  planCode: string;
  tier: string;
  stage: string;
  lifecycleStatus: string;
  planRules: PlanRules;
  gauges: Gauges;
  summary: Summary;
  tradesReport: TradesReport;
  winLoss: WinLoss;
  dailyAnalysis: DailyAnalysis;
  greenDay: greenDay;
  riskAnalysis?: RiskAnalysis;
}

export interface DashboardTradesResponse {
  fromDate: string;
  toDate: string;
  count: number;
  trades: RecentTrade[];
}

export interface PerformancePnlPoint {
  tradeIndex: number;
  tradeTimeUtc: string;
  pnlUsd: number;
}

export interface PerformancePnlSeries {
  accountId: string;
  points: PerformancePnlPoint[];
}

export interface PerformancePnlResponse {
  fromDate: string;
  toDate: string;
  series: PerformancePnlSeries[];
}
