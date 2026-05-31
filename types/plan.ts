export interface PlanData {
  code: string;
  tier: string;
  stage: string;
  startingBalance: number;
  finalBalance: number | null;
  minimumBalance: number | null;
  trailingDrawdown: number | null;
  dailyLossLimit: number | null;
  contractLimit: number;
  requiredProfitableTradingDays: number | null;
  requiredDailyProfitThreshold: number | null;
  inactivityDays: number;
}
