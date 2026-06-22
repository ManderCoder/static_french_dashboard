"use client";

import { memo, useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Info, Sparkles, Layers, Lightbulb, Check, ChevronDown, Trophy, TrendingUp, Calendar, Shield, Ban, Activity } from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { cn } from "@/lib/utils";
import { sanitizeAccountDropdownLabel } from "@/lib/account-dropdown-label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  Gauges,
  Summary,
  TradesReport,
  DailyPnlEntry,
  WinLoss,
  greenDay,
  RiskAnalysis,
} from "@/types/dashboard";
import type { Account } from "@/types/account";
import {
  GlobalPerformanceChart,
  DailyPnlBarChart,
  AnalysisGauge,
  ReportPieChart,
  ACCOUNT_PALETTE,
  type PerformanceChartSeries,
} from "@/components/dashboard/analytics-charts";
import { usePerformancePnl } from "@/hooks/dashboard/usePerformance";
import type { DashboardDateQueryParams } from "@/services/api/dashboard";

function formatCurrency(value: number, keepDecimals: boolean = false): string {
  const options = keepDecimals
    ? { minimumFractionDigits: 1, maximumFractionDigits: 2 }
    : { minimumFractionDigits: 0, maximumFractionDigits: 2 };

  return value
    .toLocaleString("en-US", options)
    .replace(/\u202f/g, " ");
}


function downsideDeviationMarkerPosition(ratio: number): number {
  const v = Math.max(0, ratio);
  if (v <= 0.5) return (v / 0.5) * 25;
  if (v <= 1) return 25 + ((v - 0.5) / 0.5) * 25;
  if (v <= 2) return 50 + (v - 1) * 25;
  return Math.min(100, 75 + ((v - 2) / 2) * 25);
}


function lossStreakDamageMarkerPosition(damage: number): number {
  const v = Math.max(0, damage);
  if (v <= 20) return (v / 20) * 20;
  if (v <= 50) return 20 + ((v - 20) / 30) * 30;
  if (v <= 100) return 50 + ((v - 50) / 50) * 25;
  return Math.min(100, 75 + ((v - 100) / 100) * 25);
}

function displayTierLabel(tier: string | undefined): string {
  if (!tier?.trim()) return "—";
  const normalized = tier.trim();
  if (normalized.toLowerCase() === "starter") return "Débutant";
  return normalized;
}

/** PnL minimum (USD) à atteindre pour valider un jour de trading, selon le plan. */
function minDailyValidationPnl(tier: string | undefined): number {
  switch (tier?.trim().toLowerCase()) {
    case "starter":
    case "beginner":
      return 100;
    case "pro":
      return 200;
    case "expert":
      return 400;
    default:
      return 0;
  }
}

const GAUGE_META = [
  {
    key: "balanceFinale" as const,
    title: "SOLDE FINAL",
    description: "Le solde final est le capital que vous devez atteindre.",
  },
  {
    key: "tradingDays" as const,
    title: "JOURS DE TRADING",
    description:
      "Un jour de trading n'est comptabilisé que lorsque le montant journalier minimum requis est atteint.",
  },
  {
    key: "drawdown" as const,
    title: "DRAWDOWN TRAÎNANT",
    description:
      "Le drawdown traînant est une limite de perte qui augmente avec vos gains pour sécuriser votre capital.",
  },
  {
    key: "dailyLoss" as const,
    title: "PERTE QUOTIDIENNE",
    description: "La perte quotidienne est la perte maximale autorisée sur une seule journée de trading.",
  },
];

function metricInfoTooltipClass(key: keyof Gauges): string {
  const base =
    "max-w-[min(250px,calc(100vw-2rem))] rounded-xl px-3 py-2 text-start text-xs font-semibold leading-relaxed shadow-lg";
  switch (key) {
    case "balanceFinale":
      return cn(base, "bg-lime-green text-dark-green");
    case "tradingDays":
      return cn(base, "bg-pale-violet text-deep-violet");
    case "drawdown":
    case "dailyLoss":
      return cn(base, "bg-soft-yellow text-bronze");
    default:
      return cn(base, "bg-lime-green text-dark-green");
  }
}

function metricInfoTooltipArrowClass(key: keyof Gauges): string {
  switch (key) {
    case "balanceFinale":
      return "fill-lime-green";
    case "tradingDays":
      return "fill-pale-violet";
    case "drawdown":
    case "dailyLoss":
      return "fill-soft-yellow";
    default:
      return "fill-lime-green";
  }
}

function MetricCardSkeleton() {
  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[#fce9fc]/60 bg-white p-6 shadow-sm">
      <div className="absolute right-4 top-4 h-8 w-8 rounded-full bg-[#2a4d25]/6" />
      <div className="flex items-center justify-center">
        <Skeleton className="h-3 w-28 rounded-md bg-[#2a4d25]/8" />
      </div>
      <div className="relative my-6 flex items-center justify-center">
        <div className="h-[120px] w-[120px] rounded-full border-[8px] border-[#2a4d25]/5" />
      </div>
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="h-8 w-24 rounded-lg bg-[#2a4d25]/7" />
        <div className="h-px w-full bg-[#2a4d25]/8" />
        <div className="flex w-full items-center justify-between">
          <Skeleton className="h-3 w-20 rounded-sm bg-[#2a4d25]/8" />
          <Skeleton className="h-6 w-6 rounded-md bg-[#2a4d25]/10" />
        </div>
      </div>
    </div>
  );
}

export function MetricCardsSection({
  gauges,
  tier,
  contractLimit,
  isLoading,
}: {
  gauges?: Gauges;
  tier?: string;
  contractLimit?: number;
  isLoading: boolean;
}) {
  const tierLabel = displayTierLabel(tier);
  const contracts = Number.isFinite(contractLimit) ? contractLimit : 0;
  const minDailyPnl = minDailyValidationPnl(tier);

  if (isLoading || !gauges) {
    return (
      <div className="flex flex-col gap-5 rounded-[2rem] border border-[#fce9fc]/80 bg-white/40 p-3 shadow-sm sm:p-4">
        <div className="flex flex-col gap-3 px-1 pt-1 sm:px-3 sm:pt-2 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-dark-green" />
            <h2 className="text-[17px] font-black tracking-tight text-dark-green sm:text-[18px]">Informations du challenge</h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-dark-green/80">
            <Skeleton className="h-4 w-20 rounded bg-[#2a4d25]/10" />
            <Skeleton className="h-4 w-24 rounded bg-[#2a4d25]/10" />
            <Skeleton className="h-4 w-28 rounded bg-[#2a4d25]/10" />
          </div>
        </div>
        <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <MetricCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex flex-col gap-4 rounded-3xl bg-white p-3 shadow-[0_4px_24px_rgba(81,0,62,0.10)] sm:p-4">
        <div className="flex flex-col gap-3 px-1 pt-1 sm:px-3 sm:pt-2 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-[22px] w-[22px] text-dark-green" />
            <h2 className="text-[17px] font-black tracking-tight text-dark-green sm:text-[19px]">Informations du challenge</h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] font-bold text-dark-green/70 sm:text-[13px]">
            <div>
              Plan : <span className="text-dark-green uppercase ml-1">{tierLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              Contrats max : <span className="text-dark-green ml-1">{contracts}</span>
              <Layers className="h-4 w-4 text-dark-green" />
            </div>
            <div>
              PnL journalier min : <span className="text-dark-green ml-1">${minDailyPnl}</span>
            </div>
          </div>
        </div>

        <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {GAUGE_META.map((meta) => {
            const gauge = gauges[meta.key];
            
            let variant: "highlight" | "purple" | "yellow" = "highlight";
            let FooterIcon = TrendingUp;
            let iconColorClass = "text-dark-green bg-lime-green";
            let titleColorClass = "text-dark-green/90";
            let valueColorClass = "text-dark-green";
            
            if (meta.key === "tradingDays") {
              variant = "purple";
              FooterIcon = Calendar;
              iconColorClass = "text-deep-violet bg-lavender";
              titleColorClass = "text-deep-violet";
              valueColorClass = "text-deep-violet";
            } else if (meta.key === "drawdown") {
              variant = "yellow";
              FooterIcon = Shield;
              iconColorClass = "text-bronze bg-soft-yellow";
              titleColorClass = "text-bronze";
              valueColorClass = "text-bronze";
            } else if (meta.key === "dailyLoss") {
              variant = "yellow";
              FooterIcon = Ban;
              iconColorClass = "text-bronze bg-soft-yellow";
              titleColorClass = "text-bronze";
              valueColorClass = "text-bronze";
            }

            return (
              <div
                key={meta.key}
                className="group relative flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[#fce9fc]/60 bg-white p-5 transition-all duration-300 hover:-translate-y-1 shadow-lg"
              >
                <div className="relative flex items-center justify-center">
                  <p className={cn("text-[12px] font-black tracking-widest uppercase", titleColorClass)}>{meta.title}</p>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className={cn(
                          "absolute right-0 top-1/2 -translate-y-1/2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-90 focus:outline-none",
                          iconColorClass
                        )}
                      >
                        <Info className="h-3.5 w-3.5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      align="end"
                      sideOffset={8}
                      className={metricInfoTooltipClass(meta.key)}
                      arrowClassName={metricInfoTooltipArrowClass(meta.key)}
                    >
                      {meta.description}
                    </TooltipContent>
                  </Tooltip>
                </div>

                <div className="my-5 flex flex-col items-center  justify-center gap-3">
                  <MetricCircularProgress percent={gauge.percent} variant={variant} />
                  
                  <p className={cn(
                    "flex items-baseline gap-1.5 text-[26px] font-black tabular-nums tracking-tighter mt-1",
                    valueColorClass
                  )}>
                    {gauge.current}
                    {meta.key === "tradingDays" ? (
                      <span className="text-[16px] font-bold tracking-normal">jours</span>
                    ) : (
                      <span className="text-[20px] font-black">$</span>
                    )}
                  </p>
                </div>

                <div className="mt-auto border-t border-[#fce9fc]/60 pt-4">
                  <div className="flex w-full items-center justify-between text-[11px] font-bold uppercase tracking-widest text-dark-green/60">
                    <span>
                      {meta.key === "balanceFinale" || meta.key === "tradingDays" ? "OBJECTIF " : "MAX "}
                      <span className="text-dark-green/80">
                        {gauge.target} {meta.key === "tradingDays" ? "jours" : "$"}
                      </span>
                    </span>
                    <div className={cn("flex h-6 w-6 items-center justify-center rounded-md", iconColorClass)}>
                      <FooterIcon className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </TooltipProvider>
  );
}

function BannerSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl bg-lime-green/40 border border-dark-green/5">
      <div className="grid grid-cols-1 divide-y divide-dark-green/10 md:grid-cols-4 md:divide-x md:divide-y-0">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center justify-center gap-2 py-6 px-4">
            <Skeleton className="h-3 w-16 rounded bg-dark-green/10" />
            <Skeleton className="h-7 w-28 rounded bg-dark-green/10" />
            <Skeleton className="h-3 w-20 rounded bg-dark-green/10" />
          </div>
        ))}
      </div>
    </div>
  );
}

function CapitalSummaryBannerInner({ summary }: { summary: Summary }) {
  const pnlPercent =
    summary.startingBalance > 0
      ? ((summary.totalPnl / summary.startingBalance) * 100).toFixed(2)
      : "0.00";

  return (
    <div className="overflow-hidden shadow-lg rounded-3xl bg-lime-green ">
      <div className="grid grid-cols-1 divide-y divide-dark-green/10 md:grid-cols-4 md:divide-x md:divide-y-0">
        <div className="flex flex-col items-center justify-center gap-1 py-4 px-3 sm:py-5 sm:px-4">
          <p className="text-[11px] font-black uppercase tracking-widest text-dark-green/70">Capital</p>
          <p className="text-[22px] font-black tracking-tighter text-dark-green sm:text-[28px]">
            {formatCurrency(summary.currentBalance)} <span className="text-[18px] sm:text-[22px]">$</span>
          </p>
          <p className="text-[11px] font-bold uppercase tracking-widest text-dark-green/60">
            Capital initial
          </p>
          <p className="text-[13px] font-black text-dark-green/80">
            {formatCurrency(summary.startingBalance)} $
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-1 py-4 px-3 sm:py-5 sm:px-4">
          <p className="text-[11px] font-black uppercase tracking-widest text-dark-green/70">PNL</p>
          <p className="text-[22px] font-black tracking-tighter text-dark-green sm:text-[28px]">
            {summary.totalPnl >= 0 ? "+" : ""}{formatCurrency(summary.totalPnl)} <span className="text-[18px] sm:text-[22px]">$</span>
          </p>
          <p className="text-[11px] font-bold uppercase tracking-widest text-dark-green/60">
            Résultat total
          </p>
          <p className="text-[13px] font-black text-dark-green/80">
            {summary.totalPnl >= 0 ? "+" : ""}{pnlPercent} %
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-1 py-4 px-3 sm:py-5 sm:px-4">
          <p className="text-[11px] font-black uppercase tracking-widest text-dark-green/70">Commissions</p>
          <p className="text-[22px] font-black tracking-tighter text-dark-green sm:text-[28px]">
            {formatCurrency(summary.commission)} <span className="text-[18px] sm:text-[22px]">$</span>
          </p>
          <p className="text-[11px] font-bold uppercase tracking-widest text-dark-green/60">
            Frais totaux
          </p>
          <p className="text-[13px] font-black text-dark-green/80">
            {summary.commissionPercentOfPnl} % du PNL
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-1 py-4 px-3 sm:py-5 sm:px-4">
          <p className="text-[11px] font-black uppercase tracking-widest text-dark-green/70">Facteur de profit</p>
          <p className="text-[22px] font-black tracking-tighter text-dark-green sm:text-[28px]">
            {summary.profitFactor.toFixed(2)}
          </p>
          <p className="text-[11px] font-bold uppercase tracking-widest text-dark-green/60">
            Profits / Pertes
          </p>
          <p className="text-[13px] font-black text-dark-green/80">
            +{formatCurrency(summary.grossProfit)} $
            <span className="mx-2 text-dark-green/40">|</span>
            -{formatCurrency(Math.abs(summary.grossLoss))} $
          </p>
        </div>
      </div>
    </div>
  );
}

export function CapitalSummaryBanner({ summary, isLoading }: { summary?: Summary; isLoading: boolean }) {
  if (isLoading || !summary) return <BannerSkeleton />;
  return <CapitalSummaryBannerInner summary={summary} />;
}

function PerformanceOverviewSkeleton() {
  return (
    <div className="flex flex-col gap-5 rounded-[2rem] border border-[#fce9fc]/80 bg-[#fbfdf9] p-4 shadow-sm">
      <div className="flex items-center gap-2.5 px-3 pt-2">
        <Skeleton className="h-5 w-5 rounded bg-dark-green/10" />
        <Skeleton className="h-6 w-48 rounded bg-dark-green/10" />
      </div>
      <BannerSkeleton />
      <div className="grid w-full min-w-0 grid-cols-1 gap-3 lg:grid-cols-3 lg:items-stretch">
        <div className="flex flex-col rounded-3xl border border-[#2a4d25]/5 bg-white p-6 lg:col-span-2 lg:p-8">
          <Skeleton className="h-5 w-32 bg-[#2a4d25]/8" />
          <Skeleton className="mt-8 h-[300px] w-full rounded-2xl bg-[#2a4d25]/5" />
        </div>
        <div className="flex flex-col rounded-3xl border border-[#2a4d25]/5 bg-white p-6 lg:p-8">
          <Skeleton className="h-5 w-28 bg-[#2a4d25]/8" />
          <Skeleton className="mx-auto mt-8 h-[160px] w-[280px] rounded-2xl bg-[#2a4d25]/5" />
        </div>
      </div>
      <div className="grid w-full min-w-0 grid-cols-1 gap-3 lg:grid-cols-3 lg:items-stretch">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex flex-col rounded-3xl border border-[#2a4d25]/5 bg-white p-6 lg:p-8">
            <Skeleton className="h-5 w-20 bg-[#2a4d25]/8" />
            <Skeleton className="mx-auto mt-8 h-36 w-36 rounded-full bg-[#2a4d25]/5" />
            <Skeleton className="mt-6 h-px w-full bg-[#2a4d25]/10" />
            <div className="mt-4 flex flex-col gap-2">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="flex items-center justify-between">
                  <Skeleton className="h-3 w-24 bg-[#2a4d25]/8" />
                  <Skeleton className="h-3 w-12 bg-[#2a4d25]/8" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PerformanceOverviewSection({
  summary,
  tradesReport,
  winLoss,
  greenDay,
  accounts,
  primaryAccountId,
  isLoading,
  performanceDateRange,
}: {
  summary?: Summary;
  tradesReport?: TradesReport;
  winLoss?: WinLoss;
  greenDay?: greenDay;
  accounts: Account[];
  primaryAccountId: string;
  isLoading: boolean;
  performanceDateRange: DashboardDateQueryParams | null;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (accounts.length > 0 && selectedIds.length === 0) {
      setSelectedIds(accounts.map((a) => a.id));
    }
  }, [accounts, selectedIds.length]);

  const selectedRithmicIds = useMemo(
    () =>
      selectedIds
        .map((id) => accounts.find((a) => a.id === id)?.rithmicAccountId ?? "")
        .filter(Boolean),
    [selectedIds, accounts],
  );

  const selectedRithmicSet = useMemo(() => new Set(selectedRithmicIds), [selectedRithmicIds]);

  const { data: perfPnlData, isLoading: chartsLoading } = usePerformancePnl(performanceDateRange);

  const chartSeries = useMemo<PerformanceChartSeries[]>(() => {
    if (!perfPnlData?.series) return [];
    return perfPnlData.series.flatMap((s) => {
      if (!s.points.length) return [];
      if (!selectedRithmicSet.has(s.accountId)) return [];
      const account = accounts.find((a) => a.rithmicAccountId === s.accountId);
      const colorIndex = account ? accounts.findIndex((a) => a.id === account.id) : 0;
      const series: PerformanceChartSeries = {
        accountId: s.accountId,
        label: account?.displayLabel ?? s.accountId,
        points: s.points,
        colorIndex: colorIndex >= 0 ? colorIndex : 0,
      };
      return [series];
    });
  }, [perfPnlData, accounts, selectedRithmicSet]);

  const toggleAccount = useCallback((id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev;
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  }, []);

  const selectAllAccounts = useCallback(() => {
    setSelectedIds(accounts.map((a) => a.id));
  }, [accounts]);

  const deselectToOneAccount = useCallback(() => {
    const first = accounts[0]?.id;
    if (first) setSelectedIds([first]);
  }, [accounts]);

  if (isLoading || !summary || !tradesReport || !winLoss) {
    return <PerformanceOverviewSkeleton />;
  }

  const gd: greenDay = greenDay ?? {
    greenDays: 0,
    redDays: 0,
    totalTradingDays: 0,
    greenDayRate: 0,
    bestGreenDayStreak: 0,
  };
  const greenDayRatePie = Math.min(100, Math.max(0, Math.round(gd.greenDayRate)));

  const chartIsLoading = chartsLoading || !performanceDateRange;
  const lossRate = winLoss.totalTrades > 0 ? ((winLoss.lossTrades / winLoss.totalTrades) * 100).toFixed(1) : "0.0";
  const winRateFormatted = winLoss.winRate.toFixed(1);

  const smallCardClass = "flex flex-col rounded-3xl border border-[#2a4d25]/5 bg-white p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] transition-all hover:shadow-[0_6px_24px_rgb(0,0,0,0.06)] sm:p-6";
  const rowClass = "flex items-center justify-between";
  const labelClass = "text-xs font-semibold text-dark-green/80";
  const valueClass = "text-xs font-black text-dark-green";
  const dividerClass = "my-5 h-px w-full bg-gradient-to-r from-transparent via-dark-green/10 to-transparent";

  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-white p-3 shadow-[0_4px_24px_rgba(81,0,62,0.10)] sm:p-4">
      <div className="flex items-center gap-2.5 px-1 pt-1 sm:px-3 sm:pt-2">
        <TrendingUp className="h-[22px] w-[22px] text-dark-green" />
        <h2 className="text-[17px] font-black tracking-tight text-dark-green sm:text-[19px]">Aperçu des performances</h2>
      </div>

      <CapitalSummaryBannerInner summary={summary} />

      <div className="grid w-full min-w-0 grid-cols-1 gap-3 lg:grid-cols-3 lg:items-stretch">
        <div className="group flex h-full min-h-0 min-w-0 flex-col rounded-3xl border border-[#2a4d25]/5 bg-white p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] transition-all hover:shadow-[0_6px_24px_rgb(0,0,0,0.06)] sm:p-6 lg:col-span-2 lg:p-8">
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="shrink-0 text-base font-bold text-dark-green sm:text-lg">PnL de performance</h3>
            {accounts.length > 1 && (
              <div className="flex min-w-0 items-center justify-start sm:justify-end">
                <AccountDropdownSelector
                  accounts={accounts}
                  selectedIds={selectedIds}
                  onToggle={toggleAccount}
                  onSelectAll={selectAllAccounts}
                  onDeselectToOne={deselectToOneAccount}
                />
              </div>
            )}
          </div>
          <div className="mt-5 flex min-h-0 flex-1 flex-col justify-center sm:mt-6">
            <div className="h-[240px] w-full min-w-0 max-h-[320px] shrink-0 sm:h-[280px]">
              {chartIsLoading ? (
                <div className="flex h-full items-center justify-center">
                  <div className="h-full min-h-[200px] w-full animate-pulse rounded-3xl bg-[#f5faf0]" />
                </div>
              ) : (
                <GlobalPerformanceChart series={chartSeries} />
              )}
            </div>
          </div>
        </div>

        <div className="flex h-full min-h-0 min-w-0 flex-col rounded-3xl border border-[#2a4d25]/5 bg-white p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] transition-all hover:shadow-[0_6px_24px_rgb(0,0,0,0.06)] sm:p-6 lg:p-8">
          <div className="flex shrink-0 flex-col mb-6 sm:mb-8">
            <h3 className="text-lg font-black text-dark-green tracking-tight leading-none mb-1.5">Rapport des trades</h3>
            <p className="text-xs font-medium text-dark-green/80 tracking-tight">Détail des trades</p>
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            {tradesReport.longTrades + tradesReport.shortTrades === 0 ? (
              <div className="flex h-full min-h-[250px] w-full flex-col items-center justify-center rounded-3xl bg-water-green p-6 text-center">
                <p className="text-sm font-black text-dark-green">Aucun rapport de trades</p>
                <p className="text-xs text-dark-green/80 mt-1 max-w-[200px]">Aucun trade enregistré pour la période sélectionnée.</p>
              </div>
            ) : (
              <>
                <div className="flex min-h-0 flex-1 gap-4 min-w-0">
                <div className="flex min-h-[200px] items-stretch gap-4 sm:gap-6 min-w-[110px]">
                  <div className="flex h-full min-h-[200px] w-6 shrink-0 flex-col">
                    <div
                      className="w-full bg-neon-green rounded-t-full"
                      style={{ height: `calc(${tradesReport.longPercent}% - 2px)` }}
                    />
                    <div
                      className="w-full bg-dark-green rounded-b-full"
                      style={{ height: `calc(${100 - tradesReport.longPercent}% - 2px)` }}
                    />
                  </div>
                  <div className="flex flex-col justify-between py-1">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-black tracking-widest uppercase text-dark-green/80">LONG</span>
                      <span className="mt-1 text-3xl font-black leading-none tracking-tighter text-dark-green">{tradesReport.longTrades}</span>
                      <span className="mt-1.5 text-sm font-bold text-dark-green">{Math.round(tradesReport.longPercent)}%</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-black tracking-widest uppercase text-dark-green/80">SHORT</span>
                      <span className="mt-1 text-3xl font-black leading-none tracking-tighter text-dark-green">{tradesReport.shortTrades}</span>
                      <span className="mt-1.5 text-sm font-bold text-dark-green">{Math.round(100 - tradesReport.longPercent)}%</span>
                    </div>
                  </div>
                </div>

                <div className="w-px bg-[#2a4d25]/10" />

                <div className="flex min-w-0 flex-col justify-between flex-1 py-1">
                  <div className="flex flex-col gap-4">
                    <h4 className="text-[11px] font-semibold tracking-widest uppercase text-dark-green">SIDE</h4>
                    <div className="flex flex-col">
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-dark-green/80">
                        <span className="truncate">PnL Long moyen</span>
                        <span className="text-sm font-bold text-dark-green tracking-tight whitespace-nowrap">{tradesReport.avgLongPnl.toFixed(1)} $</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-dark-green/80">
                        <span className="truncate">PnL Short moyen</span>
                        <span className="text-sm font-bold text-dark-green tracking-tight whitespace-nowrap">{tradesReport.avgShortPnl.toFixed(1)} $</span>
                      </div>
                    </div>
                  </div>
                  <div className="my-6 h-px w-full bg-[#2a4d25]/10" />
                  <div className="flex flex-col gap-4">
                    <h4 className="text-[11px] font-black tracking-widest uppercase text-dark-green">SIZE</h4>
                    <div className="flex flex-col">
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-dark-green/80">
                        <span className="truncate">Taille moyenne</span>
                        <span className="text-sm font-bold text-dark-green tracking-tight whitespace-nowrap">{tradesReport.avgTradingSize.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-dark-green/80">
                        <span className="truncate">Taille gagnante moyenne</span>
                        <span className="text-sm font-bold text-dark-green tracking-tight whitespace-nowrap">{tradesReport.avgWinningSize.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-dark-green/80">
                        <span className="truncate">Taille perdante moyenne</span>
                        <span className="text-sm font-bold text-dark-green tracking-tight whitespace-nowrap">{tradesReport.avgLosingSize.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                </div>

                <div className="my-7 h-[1px] w-full shrink-0 bg-[#2a4d25]/10" />
                <div className="mb-1 flex shrink-0 items-center">
                  <span className="text-sm font-bold text-dark-green">
                    {tradesReport.longTrades + tradesReport.shortTrades} Total des trades
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 xl:items-stretch">
        <div className={smallCardClass}>
          <h3 className="font-bold text-dark-green">Taux de réussite</h3>
          <p className="text-xs font-medium text-dark-green/80 tracking-tight">Trades gagnants / perdants</p>
          <div className="mt-6 flex flex-col flex-1 items-center gap-3">
            <div className="drop-shadow-sm">
              <ReportPieChart percent={Math.round(winLoss.winRate)} label="Taux de réussite" color="var(--color-dark-green, #25440c)" restColor="var(--color-lime-green, #ddffb7)" />
            </div>
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-lime-green" />
                <span className="text-[11px] font-semibold text-dark-green/70">Pertes</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-dark-green" />
                <span className="text-[11px] font-semibold text-dark-green/70">Gains</span>
              </div>
            </div>
          </div>
          <div className={dividerClass} />
          <div className="flex flex-col gap-1">
            <div className={rowClass}>
              <span className={labelClass}>Total des trades</span>
              <span className={valueClass}>{winLoss.totalTrades}</span>
            </div>
            <div className={rowClass}>
              <span className={labelClass}>Trades gagnants</span>
              <span className={valueClass}>{winLoss.winTrades} </span>
            </div>
            <div className={rowClass}>
              <span className={labelClass}>Trades perdants</span>
              <span className={valueClass}>{winLoss.lossTrades} </span>
            </div>
            <div className={rowClass}>
              <span className={labelClass}>Meilleure série</span>
              <span className={valueClass}>{winLoss.bestWinStreak} </span>
            </div>
          </div>
        </div>

        <div className={smallCardClass}>
          <h3 className="font-bold text-dark-green">Jours positifs</h3>
          <p className="text-xs font-medium text-dark-green/80 tracking-tight">Jours profitables / total</p>
          <div className="mt-6 flex flex-col flex-1 items-center gap-3">
            <div className="drop-shadow-sm">
              <ReportPieChart
                percent={greenDayRatePie}
                label="Jours positifs"
                color="var(--color-dark-green, #25440c)"
                restColor="var(--color-lime-green, #ddffb7)"
              />
            </div>
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-lime-green" />
                <span className="text-[11px] font-semibold text-dark-green/70">Jours négatifs</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-dark-green" />
                <span className="text-[11px] font-semibold text-dark-green/70">Jours positifs</span>
              </div>
            </div>
          </div>
          <div className={dividerClass} />
          <div className="flex flex-col gap-1">
            <div className={rowClass}>
              <span className={labelClass}>Jours positifs</span>
              <span className={valueClass}>{gd.greenDays}</span>
            </div>
            <div className={rowClass}>
              <span className={labelClass}>Jours négatifs</span>
              <span className={valueClass}>{gd.redDays}</span>
            </div>
            <div className={rowClass}>
              <span className={labelClass}>Total des jours</span>
              <span className={valueClass}>{gd.totalTradingDays}</span>
            </div>
            <div className={rowClass}>
              <span className={labelClass}>Meilleure série</span>
              <span className={valueClass}>{gd.bestGreenDayStreak}</span>
            </div>
          </div>
        </div>

        <div className={cn(smallCardClass, "md:col-span-2 xl:col-span-1")}>
          <h3 className="font-bold text-dark-green">Gain / Perte</h3>
          <p className="text-xs font-medium text-dark-green/80 tracking-tight">Ratio gains/pertes</p>
          <div className="mt-6 flex flex-col flex-1 items-center gap-3">
            <div className="drop-shadow-sm">
              <ReportPieChart percent={winLoss.gainLossPercent} label="Ratio" color="var(--color-dark-green, #25440c)" restColor="var(--color-lime-green, #ddffb7)" />
            </div>
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-lime-green" />
                <span className="text-[11px] font-semibold text-dark-green/70">Perte moyenne</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-dark-green" />
                <span className="text-[11px] font-semibold text-dark-green/70">Gain moyen</span>
              </div>
            </div>
          </div>
          <div className={dividerClass} />
          <div className="flex flex-col gap-1">
            <div className={rowClass}>
              <span className={labelClass}>Gain moyen</span>
              <span className={valueClass}>{winLoss.avgGain} $ </span>
            </div>
            <div className={rowClass}>
              <span className={labelClass}>Perte moyenne</span>
              <span className={valueClass}>{winLoss.avgLoss > 0 ? `-${winLoss.avgLoss}` : winLoss.avgLoss} $</span>
            </div>
            <div className={rowClass}>
              <span className={labelClass}>Ratio G/P</span>
              <span className={valueClass}>{winLoss.gainLossRatio}</span>
            </div>
            <div className={rowClass}>
              <span className={labelClass}>PnL moyen par trade</span>
              <span className={valueClass}>{winLoss.avgPnlPerTrade} $</span>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}

function GlobalAnalysisSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-7 w-56 bg-[#2a4d25]/8" />
      <div className="grid w-full min-w-0 grid-cols-1 gap-3 lg:grid-cols-3 lg:items-stretch">
        <div className="flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-6 lg:col-span-2 lg:p-8">
          <Skeleton className="h-5 w-32 bg-[#2a4d25]/8" />
          <Skeleton className="mt-8 h-[300px] w-full rounded-2xl bg-[#2a4d25]/5" />
        </div>
        <div className="flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-6 lg:p-8">
          <Skeleton className="h-5 w-28 bg-[#2a4d25]/8" />
          <Skeleton className="mx-auto mt-8 h-[160px] w-[280px] rounded-2xl bg-[#2a4d25]/5" />
          <div className="my-8 h-px w-full bg-gradient-to-r from-transparent via-[#2a4d25]/10 to-transparent" />
          <div className="flex flex-col gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <Skeleton className="h-3 w-20 bg-[#2a4d25]/8" />
                <Skeleton className="h-3 w-10 bg-[#2a4d25]/8" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getPerformancePnlSelectionLabel(accounts: Account[], selectedIds: string[]): string {
  if (accounts.length === 0) return "Tous les comptes";
  if (selectedIds.length === 0) return "Tous les comptes";
  if (selectedIds.length === accounts.length) return "Tous les comptes";
  if (selectedIds.length === 1) {
    const acc = accounts.find((a) => a.id === selectedIds[0]);
    return acc?.rithmicAccountId ?? selectedIds[0] ?? "—";
  }
  return `${selectedIds.length} comptes`;
}

function AccountDropdownSelector({
  accounts,
  selectedIds,
  onToggle,
  onSelectAll,
  onDeselectToOne,
}: {
  accounts: Account[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onDeselectToOne: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const allAccountsSelected = useMemo(
    () =>
      accounts.length > 0 &&
      selectedIds.length === accounts.length &&
      accounts.every((a) => selectedIds.includes(a.id)),
    [accounts, selectedIds],
  );

  const buttonLabel = useMemo(
    () => getPerformancePnlSelectionLabel(accounts, selectedIds),
    [accounts, selectedIds],
  );

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  return (
    <div className="flex max-w-full flex-wrap items-center gap-1.5 sm:gap-2" ref={ref}>
      {selectedIds.map((id) => {
        const account = accounts.find((a) => a.id === id);
        if (!account) return null;
        const index = accounts.indexOf(account);
        const palette = ACCOUNT_PALETTE[index % ACCOUNT_PALETTE.length];
        const cleaned = sanitizeAccountDropdownLabel(account.displayLabel);
        return (
          <span
            key={id}
            className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold leading-none"
            style={{
              backgroundColor: palette.gradientStart,
              color: palette.stroke,
            }}
            title={cleaned}
          >
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: palette.stroke }}
            />
            <span className="tabular-nums whitespace-nowrap">{cleaned}</span>
          </span>
        );
      })}

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all duration-200 cursor-pointer select-none",
            "border-[#25440c]/10 bg-white text-dark-green shadow-[0_2px_8px_rgba(37,68,12,0.06)]",
            "hover:shadow-[0_4px_12px_rgba(37,68,12,0.1)] hover:border-[#25440c]/20",
            open && "ring-2 ring-neon-green/40"
          )}
        >
          <span className="max-w-[200px] truncate" title={buttonLabel}>
            {buttonLabel}
          </span>
          <ChevronDown
            className={cn("h-3.5 w-3.5 shrink-0 text-dark-green/50 transition-transform duration-200", open && "rotate-180")}
          />
        </button>

        {open && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1.5 min-w-[200px] overflow-hidden rounded-xl border border-[#25440c]/8 bg-white py-1 shadow-[0_12px_40px_rgba(0,0,0,0.1)] backdrop-blur-sm sm:left-auto sm:right-0 sm:w-max sm:min-w-[220px]">
            <button
              type="button"
              onClick={() => {
                if (allAccountsSelected) {
                  onDeselectToOne();
                } else {
                  onSelectAll();
                }
              }}
              className="w-full cursor-pointer border-b border-[#25440c]/8 px-3 py-2.5 text-left text-xs font-bold  tracking-widest text-dark-green/80 transition-colors hover:bg-[#fafaf8] hover:text-dark-green"
            >
              {allAccountsSelected ? "Tout désélectionner" : "Tout sélectionner"}
            </button>
            {accounts.map((account, index) => {
              const isSelected = selectedIds.includes(account.id);
              const palette = ACCOUNT_PALETTE[index % ACCOUNT_PALETTE.length];
              const isOnlySelected = isSelected && selectedIds.length === 1;
              return (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => {
                    if (!isOnlySelected) onToggle(account.id);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-[12px] font-semibold transition-colors duration-150",
                    isSelected
                      ? "bg-lime-green text-dark-green"
                      : "text-dark-green/60 hover:bg-[#fafaf8] hover:text-dark-green",
                    isOnlySelected && "cursor-default"
                  )}
                >
                  <span
                    className={cn(
                      "h-2.5 w-2.5 rounded-full shrink-0 transition-all duration-200",
                      isSelected ? "scale-100 opacity-100" : "scale-75 opacity-30"
                    )}
                    style={{ backgroundColor: palette.stroke }}
                  />
                  <span className="flex-1 truncate">{sanitizeAccountDropdownLabel(account.displayLabel)}</span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-dark-green/50 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function GlobalAccountAnalysisSection({
  tradesReport,
  accounts,
  primaryAccountId,
  isLoading,
  performanceDateRange,
}: {
  tradesReport?: TradesReport;
  accounts: Account[];
  primaryAccountId: string;
  isLoading: boolean;
  performanceDateRange: DashboardDateQueryParams | null;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (accounts.length > 0 && selectedIds.length === 0) {
      setSelectedIds(accounts.map((a) => a.id));
    }
  }, [accounts, selectedIds.length]);

  const selectedRithmicIds = useMemo(
    () =>
      selectedIds
        .map((id) => accounts.find((a) => a.id === id)?.rithmicAccountId ?? "")
        .filter(Boolean),
    [selectedIds, accounts],
  );

  const selectedRithmicSet = useMemo(() => new Set(selectedRithmicIds), [selectedRithmicIds]);

  const { data: perfPnlData, isLoading: chartsLoading } = usePerformancePnl(performanceDateRange);

  const chartSeries = useMemo<PerformanceChartSeries[]>(() => {
    if (!perfPnlData?.series) return [];
    return perfPnlData.series.flatMap((s) => {
      if (!s.points.length) return [];
      if (!selectedRithmicSet.has(s.accountId)) return [];
      const account = accounts.find((a) => a.rithmicAccountId === s.accountId);
      const colorIndex = account ? accounts.findIndex((a) => a.id === account.id) : 0;
      const series: PerformanceChartSeries = {
        accountId: s.accountId,
        label: account?.displayLabel ?? s.accountId,
        points: s.points,
        colorIndex: colorIndex >= 0 ? colorIndex : 0,
      };
      return [series];
    });
  }, [perfPnlData, accounts, selectedRithmicSet]);

  const toggleAccount = useCallback((id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev;
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  }, []);

  const selectAllAccounts = useCallback(() => {
    setSelectedIds(accounts.map((a) => a.id));
  }, [accounts]);

  const deselectToOneAccount = useCallback(() => {
    const first = accounts[0]?.id;
    if (first) setSelectedIds([first]);
  }, [accounts]);

  if (isLoading || !tradesReport) return <GlobalAnalysisSkeleton />;

  const chartIsLoading = chartsLoading || !performanceDateRange;

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-[22px] font-bold tracking-tight text-dark-green">Analyse globale du compte</h2>

      <div className="grid w-full min-w-0 grid-cols-1 gap-3 lg:grid-cols-3 lg:items-stretch">
        <div className="group flex h-full min-h-0 min-w-0 flex-col rounded-3xl border border-[#2a4d25]/5 bg-white p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] sm:rounded-[2.5rem] sm:p-6 lg:col-span-2 lg:p-8">
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="shrink-0 text-base font-bold text-dark-green sm:text-lg">PnL de performance</h3>
            {accounts.length > 1 && (
              <div className="flex min-w-0 items-center justify-start sm:justify-end">
                <AccountDropdownSelector
                  accounts={accounts}
                  selectedIds={selectedIds}
                  onToggle={toggleAccount}
                  onSelectAll={selectAllAccounts}
                  onDeselectToOne={deselectToOneAccount}
                />
              </div>
            )}
          </div>
          <div className="mt-5 flex min-h-0 flex-1 flex-col justify-center sm:mt-6">
            <div className="h-[240px] w-full min-w-0 max-h-[320px] shrink-0 sm:h-[280px]">
              {chartIsLoading ? (
                <div className="flex h-full items-center justify-center">
                  <div className="h-full min-h-[200px] w-full animate-pulse rounded-3xl bg-[#f5faf0]" />
                </div>
              ) : (
                <GlobalPerformanceChart series={chartSeries} />
              )}
            </div>
          </div>
        </div>

        <div className="flex h-full min-h-0 flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] lg:p-8">
          <div className="flex shrink-0 flex-col mb-8">
            <h3 className="text-lg font-black text-dark-green tracking-tight leading-none mb-1.5">Rapport des trades</h3>
            <p className="text-xs font-medium text-dark-green/80 tracking-tight">Détail des trades</p>
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            {tradesReport.longTrades + tradesReport.shortTrades === 0 ? (
              <div className="flex h-full min-h-[250px] w-full flex-col items-center justify-center rounded-3xl bg-water-green p-6 text-center">
                <p className="text-sm font-black text-dark-green">Aucun rapport de trades</p>
                <p className="text-xs text-dark-green/80 mt-1 max-w-[200px]">Aucun trade enregistré pour la période sélectionnée.</p>
              </div>
            ) : (
              <>
                <div className="flex min-h-0 flex-1 gap-4">
                <div className="flex min-h-[200px] items-stretch gap-4 sm:gap-6 min-w-[120px]">
                  <div className="flex h-full min-h-[200px] w-6 shrink-0 flex-col">
                    <div
                      className="w-full bg-neon-green rounded-t-full"
                      style={{ height: `calc(${tradesReport.longPercent}% - 2px)` }}
                    />
                    <div
                      className="w-full bg-dark-green rounded-b-full"
                      style={{ height: `calc(${100 - tradesReport.longPercent}% - 2px)` }}
                    />
                  </div>

                  <div className="flex flex-col justify-between py-1">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-black tracking-widest uppercase text-dark-green/80">LONG</span>
                      <span className="mt-1 text-3xl font-black leading-none tracking-tighter text-dark-green">
                        {tradesReport.longTrades}
                      </span>
                      <span className="mt-1.5 text-sm font-bold text-dark-green">
                        {Math.round(tradesReport.longPercent)}%
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-black tracking-widest uppercase text-dark-green/80">SHORT</span>
                      <span className="mt-1 text-3xl font-black leading-none tracking-tighter text-dark-green">
                        {tradesReport.shortTrades}
                      </span>
                      <span className="mt-1.5 text-sm font-bold text-dark-green">
                        {Math.round(100 - tradesReport.longPercent)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="w-px bg-[#2a4d25]/10" />

                <div className="flex flex-col justify-between flex-1 py-1">
                  <div className="flex flex-col gap-4">
                    <h4 className="text-[11px] font-semibold tracking-widest uppercase text-dark-green">SIDE</h4>
                    <div className="flex flex-col">
                      <div className="flex items-center justify-between text-xs font-medium text-dark-green/80">
                        <span>PnL Long moyen</span>
                        <span className="text-sm font-bold text-dark-green tracking-tight">{tradesReport.avgLongPnl.toFixed(1)} $</span>
                      </div>
                      <div className="flex items-center justify-between text-xs font-medium text-dark-green/80">
                        <span>PnL Short moyen</span>
                        <span className="text-sm font-bold text-dark-green tracking-tight">{tradesReport.avgShortPnl.toFixed(1)} $</span>
                      </div>
                    </div>
                  </div>

                  <div className="my-6 h-px w-full bg-[#2a4d25]/10" />

                  <div className="flex flex-col gap-4">
                    <h4 className="text-[11px] font-black tracking-widest uppercase text-dark-green">SIZE</h4>
                    <div className="flex flex-col ">
                      <div className="flex items-center justify-between text-xs font-medium text-dark-green/80">
                        <span>Taille moyenne</span>
                        <span className="text-sm font-bold text-dark-green tracking-tight">{tradesReport.avgTradingSize.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs font-medium text-dark-green/80">
                        <span>Taille gagnante moyenne</span>
                        <span className="text-sm font-bold text-dark-green tracking-tight">{tradesReport.avgWinningSize.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs font-medium text-dark-green/80">
                        <span>Taille perdante moyenne</span>
                        <span className="text-sm font-bold text-dark-green tracking-tight">{tradesReport.avgLosingSize.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                </div>

                <div className="my-7 h-px w-full shrink-0 bg-[#2a4d25]/10" />

                <div className="mb-1 flex shrink-0 items-center">
                  <span className="text-sm font-bold text-dark-green">
                    {tradesReport.longTrades + tradesReport.shortTrades} Total des trades
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DailyAnalysisSkeleton() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-3 lg:grid-cols-3 lg:items-stretch">
      <div className="flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-6 lg:col-span-2 lg:p-8">
        <Skeleton className="h-5 w-28 bg-[#2a4d25]/8" />
        <Skeleton className="mt-8 h-[400px] w-full rounded-2xl bg-[#2a4d25]/5" />
      </div>
      <div className="flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-6 lg:p-8">
        <Skeleton className="mb-6 h-5 w-28 bg-[#2a4d25]/8" />
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-3xl bg-[#2a4d25]/5" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function DailyAnalysisSection({
  dailyPnl,
  drawdownRemaining,
  trailingDrawdown,
  riskAnalysis,
  isLoading,
}: {
  dailyPnl?: DailyPnlEntry[];
  drawdownRemaining?: number;
  trailingDrawdown?: number;
  riskAnalysis?: RiskAnalysis;
  isLoading: boolean;
}) {
  if (isLoading || !dailyPnl) return <DailyAnalysisSkeleton />;

  const useRiskDrawdown =
    riskAnalysis != null &&
    riskAnalysis.drawdownBudgetUsd > 0 &&
    Number.isFinite(riskAnalysis.maxDrawdownUsd);

  const drawdownConsumed =
    !useRiskDrawdown && trailingDrawdown != null && drawdownRemaining != null
      ? Math.max(0, trailingDrawdown - drawdownRemaining)
      : 0;

  const drawdownDenominator = useRiskDrawdown
    ? riskAnalysis.drawdownBudgetUsd
    : trailingDrawdown ?? 0;

  const drawdownNumerator = useRiskDrawdown
    ? Math.max(0, riskAnalysis.maxDrawdownUsd)
    : drawdownConsumed;

  const drawdownPercent =
    drawdownDenominator > 0
      ? Math.min(100, Math.round((drawdownNumerator / drawdownDenominator) * 100))
      : 0;

  const downsideValue = riskAnalysis
    ? riskAnalysis.downsideDeviationRatio.toFixed(2)
    : "1.22";
  const downsideMarker = riskAnalysis
    ? downsideDeviationMarkerPosition(riskAnalysis.downsideDeviationRatio)
    : 30;

  const lossStreakValue = riskAnalysis
    ? riskAnalysis.lossStreakDamage.toFixed(2)
    : "50.97";
  const lossStreakMarker = riskAnalysis
    ? lossStreakDamageMarkerPosition(riskAnalysis.lossStreakDamage)
    : 35;
  const lossStreakSubdetail = riskAnalysis
    ? `Pire série : ${riskAnalysis.worstLossStreakLength} ${
        riskAnalysis.worstLossStreakLength > 1 ? "trades" : "trade"
      } · ${formatCurrency(riskAnalysis.worstLossStreakUsd, true)} $`
    : undefined;

  const drawdownValueStr = useRiskDrawdown
    ? `${formatCurrency(riskAnalysis.maxDrawdownUsd)} $`
    : `${formatCurrency(drawdownConsumed)} $`;
  const drawdownMaxLabel = useRiskDrawdown
    ? `${formatCurrency(riskAnalysis.drawdownBudgetUsd)} $`
    : `${formatCurrency(trailingDrawdown ?? 0)} $`;

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-3 lg:grid-cols-3 lg:items-stretch">
      <div className="group flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] sm:p-6 lg:col-span-2 lg:p-8">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <h3 className="text-lg font-bold text-dark-green">Activité de trading</h3>
        </div>

        <div className="mt-6 min-h-[300px] w-full flex-1 sm:mt-8 sm:min-h-[400px]">
          <DailyPnlBarChart dailyPnl={dailyPnl} />
        </div>
      </div>

      <div className="group flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] sm:p-6 lg:col-span-1 lg:p-8">
        <h3 className="mb-6 text-lg font-bold text-dark-green">Analyse du risque</h3>
        <div className="flex flex-1 flex-col gap-4">
          <AnalysisProgressCard
            title="Downside Deviation Ratio"
            subtitle="Irrégularité des pertes"
            value={downsideValue}
            segments={[
              { className: "bg-lime-green", width: 25 },
              { className: "bg-soft-yellow", width: 25 },
              { className: "bg-pale-violet", width: 25 },
              { className: "bg-deep-violet", width: 25 }
            ]}
            markerPosition={downsideMarker}
            scaleLabels={[
              { label: "0", position: 0 },
              { label: "0.5", position: 25 },
              { label: "1.0", position: 50 },
              { label: "2.0", position: 75 },
              { label: "+", position: 100 }
            ]}
            tipText="Analysez vos 5 plus grosses pertes : un schéma commun (horaire, instrument, actualité) s'y cache probablement."
            tooltipText="Mesure l'irrégularité de vos pertes. Un score élevé signale des trades catastrophiques qui se démarquent et dominent votre risque réel."
          />

          <AnalysisProgressCard
            title="Loss Streak Damage"
            subtitle="Impact des séries perdantes"
            subdetail={lossStreakSubdetail}
            value={lossStreakValue}
            segments={[
              { className: "bg-lime-green", width: 20 },
              { className: "bg-soft-yellow", width: 30 },
              { className: "bg-pale-violet", width: 25 },
              { className: "bg-deep-violet", width: 25 }
            ]}
            markerPosition={lossStreakMarker}
            scaleLabels={[
              { label: "0", position: 0 },
              { label: "20", position: 20 },
              { label: "50", position: 50 },
              { label: "100", position: 75 },
              { label: "+", position: 100 }
            ]}
            tipText="Arrêt automatique après 3 pertes consécutives. Reprenez le lendemain avec une taille de position réduite."
            tooltipText="Mesure l'impact des séries perdantes sur votre capital. Combine l'aggravation des pertes et la dérive de la taille des positions sous stress."
          />

          <AnalysisProgressCard
            title="Drawdown"
            subtitle="Perte maximale sur le capital"
            value={drawdownValueStr}
            segments={[
              { className: "bg-soft-yellow", width: drawdownPercent > 0 ? drawdownPercent : 50 },
              { className: "bg-gray-100", width: drawdownPercent > 0 ? 100 - drawdownPercent : 50 }
            ]}
            scaleLabels={[
              { label: "0 $", position: 0, align: "left" },
              { label: drawdownMaxLabel, position: 100, align: "right" }
            ]}
            hideSegmentBorders={true}
            tipText="Zone de danger. Cessez de prendre tout risque supplémentaire et révisez votre dimensionnement."
            tooltipText="Représente la plus forte baisse de votre capital après un sommet. Plus il est faible, plus votre gestion du risque est maîtrisée. Plus il est élevé, plus la phase de repli a été marquée et difficile à récupérer."
          />
        </div>
      </div>
    </div>
  );
}

function AnalysisProgressCard({
  title,
  subtitle,
  subdetail,
  value,
  segments,
  markerPosition,
  scaleLabels,
  tipText,
  tooltipText,
  hideSegmentBorders,
}: {
  title: string;
  subtitle: string;
  subdetail?: string;
  value: string;
  segments: { className: string; width: number }[];
  markerPosition?: number;
  scaleLabels: { label: string; position: number; align?: "left" | "right" | "center" }[];
  tipText: string;
  tooltipText: string;
  hideSegmentBorders?: boolean;
}) {
  return (
    <TooltipProvider delayDuration={150}>
      <div className="group relative flex w-full flex-col justify-between rounded-3xl p-4 shadow-sm transition-all hover:bg-white hover:shadow-md sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-1">
          <h4 className="text-[15px] font-black tracking-tight text-dark-green sm:text-[17px]">{title}</h4>
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-[17px] font-black tracking-tighter text-dark-green sm:text-[19px]">{value}</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" aria-label={`Info : ${title}`} className="focus:outline-none ">
                  <Info className="h-4 w-4 text-dark-green/80 hover:text-dark-green cursor-pointer transition-colors mt-0.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent
                side="top"
                align="end"
                sideOffset={8}
                className="max-w-[min(250px,calc(100vw-2rem))] rounded-xl bg-soft-yellow px-4 py-3 text-start text-xs font-semibold leading-relaxed text-bronze shadow-lg"
                arrowClassName="fill-soft-yellow"
              >
                {tooltipText}
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
        <p
          className={cn(
            "text-[13px] font-bold text-dark-green mb-6"
          )}
        >
          {subtitle}
        </p>
        {/* {subdetail ? (
          <p className="text-[12px] font-semibold leading-snug text-dark-green/75 mb-5">{subdetail}</p>
        ) : null} */}

        <div className="relative mb-3 h-4 w-full">
          <div className="absolute inset-0 flex rounded-full bg-gray-100 overflow-hidden">
            {segments.map((seg, i) => (
              <div key={i} style={{ width: `${seg.width}%` }} className={cn("h-full", !hideSegmentBorders && "border-r border-white/50 last:border-r-0", seg.className)} />
            ))}
          </div>

          {markerPosition !== undefined && (
            <div
              className="absolute -top-[3px] -bottom-[3px] w-[2px] z-10 drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.5)]"
              style={{ left: `calc(${markerPosition}% - 1px)` }}
            >
              <div className="absolute top-[3px] bottom-[3px] left-0 right-0 bg-dark-green rounded-full" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[3px] border-r-[3px] border-t-[4px] border-t-dark-green border-l-transparent border-r-transparent" />
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[3px] border-r-[3px] border-b-[4px] border-b-dark-green border-l-transparent border-r-transparent" />
            </div>
          )}
        </div>

        <div className="relative flex w-full h-4 mb-6">
          {scaleLabels.map((lbl, i) => {
            let transformClass = "-translate-x-1/2";
            if (lbl.align === "left" || (lbl.position === 0 && !lbl.align)) transformClass = "translate-x-0";
            if (lbl.align === "right" || (lbl.position === 100 && !lbl.align)) transformClass = "-translate-x-full";

            return (
              <span
                key={i}
                className={cn("absolute text-[11px] font-black text-dark-green whitespace-nowrap", transformClass)}
                style={{ left: `${lbl.position}%` }}
              >
                {lbl.label}
              </span>
            );
          })}
        </div>

        <div className="flex gap-2.5 items-start mt-1">
          <div className="mt-[2px] shrink-0 text-dark-green">
            <Lightbulb className="h-4 w-4" />
          </div>
          <p className="text-xs font-semibold leading-snug text-dark-green/80">Conseil : {tipText}</p>
        </div>
      </div>
    </TooltipProvider>
  );
}

const MetricCircularProgress = memo(function MetricCircularProgress({
  percent,
  variant = "highlight",
}: {
  percent: number;
  variant?: "highlight" | "purple" | "yellow";
}) {
  const radius = 42;
  const strokeWidth = 9;
  const size = 110;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const arcLength = 0.75 * circumference;
  const gapLength = 0.25 * circumference;
  const filledLength = (percent / 100) * arcLength;

  let trackStroke = "var(--color-lime-green, #ddffb7)";
  let fillStroke = "var(--color-dark-green, #25440c)";
  let textColor = "text-dark-green";

  if (variant === "purple") {
    trackStroke = "var(--color-lavender, #fbcfff)";
    fillStroke = "var(--color-deep-violet, #51003e)";
    textColor = "text-deep-violet";
  } else if (variant === "yellow") {
    trackStroke = "var(--color-bronze, #3d3900)";
    fillStroke = "var(--color-soft-yellow, #fffc9c)";
    textColor = "text-bronze";
  }

  const fillStrokeWidth = strokeWidth + 2.5;

  return (
    <div className="relative mx-auto flex h-[150px]  w-[150px] items-center justify-center">
      <div className="absolute inset-0 flex items-center justify-center drop-shadow-lg">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-full w-full rotate-[135deg] transform transition-transform duration-500 ease-out group-hover:scale-105"
        >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={trackStroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${gapLength}`}
          className="opacity-100"
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={fillStroke}
          strokeWidth={fillStrokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${filledLength} ${circumference}`}
          className="transition-[stroke-dasharray] duration-1000 ease-out"
        />
        </svg>
      </div>
      <div className="absolute inset-0 flex items-center justify-center mt-1">
        <span className={cn("text-[22px] font-black tracking-tighter transition-colors duration-300", textColor)}>
          {percent}%
        </span>
      </div>
    </div>
  );
});


