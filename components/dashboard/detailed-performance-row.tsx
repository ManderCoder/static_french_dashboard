"use client";

import { memo, useMemo } from "react";
import { Activity } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, ReferenceLine } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { top20PnlChartPercent } from "@/services/api/dashboard";
import type { WinLoss, PnlBySymbolEntry, PnlByWeekdayEntry } from "@/types/dashboard";
import { cn } from "@/lib/utils";

function formatCurrency(value: number): string {
  return value
    .toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    .replace(/\u202f/g, " ");
}

/** `$` devant la valeur (signe avant le `$` pour les n\u00e9gatifs). */
function formatUsdSigned(value: unknown): string {
  const n = typeof value === "number" ? value : Number(value);
  const safe = Number.isFinite(n) ? n : 0;
  return `${safe < 0 ? "-" : ""}$${Math.abs(safe).toLocaleString("en-US")}`;
}

/** Ligne de tooltip PnL : label coll\u00e9 \u00e0 gauche (sous le titre) + valeur en `$` \u00e0 droite. */
function pnlTooltipRow(value: unknown) {
  return (
    <div className="flex w-full items-center justify-between gap-8">
      <span className="font-medium">PnL</span>
      <span className="font-mono font-bold tabular-nums">{formatUsdSigned(value)}</span>
    </div>
  );
}

const DAY_FR: Record<string, string> = {
  Monday: "Lun", Tuesday: "Mar", Wednesday: "Mer", Thursday: "Jeu", Friday: "Ven", Saturday: "Sam", Sunday: "Dim",
  Mon: "Lun", Tue: "Mar", Wed: "Mer", Thu: "Jeu", Fri: "Ven", Sat: "Sam", Sun: "Dim",
  Mo: "Lun", Tu: "Mar", We: "Mer", Th: "Jeu", Fr: "Ven", Sa: "Sam", Su: "Dim",
  Lundi: "Lun", Mardi: "Mar", Mercredi: "Mer", Jeudi: "Jeu", Vendredi: "Ven", Samedi: "Sam", Dimanche: "Dim",
  "1": "Lun", "2": "Mar", "3": "Mer", "4": "Jeu", "5": "Ven", "6": "Sam", "7": "Dim",
  "0": "Dim",
};

function toDayFr(raw: string): string {
  if (!raw) return raw;
  const trimmed = raw.trim();
  return DAY_FR[trimmed] ?? DAY_FR[trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase()] ?? trimmed;
}

const Top20Pie = memo(function Top20Pie({ percent }: { percent: number }) {
  const top20Value = percent;
  const restValue = Math.max(0, 100 - percent);
  const data = [
    { name: "Top 20%", value: top20Value },
    { name: "Remaining 80%", value: restValue },
  ];
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="relative flex h-[140px] drop-shadow-lg w-[140px]  items-center justify-center sm:h-[160px] sm:w-[160px]">
        <ResponsiveContainer width="100%" height="100%" >
          <PieChart>
            <Pie
              data={data}
              innerRadius="55"
              outerRadius="70"
              startAngle={90}
              endAngle={-270}
              dataKey="value"
              stroke="none"
              cornerRadius={40}
              paddingAngle={5}
            >
              <Cell fill="var(--color-dark-green, #25440c)" />
              <Cell fill="var(--color-lime-green, #ddffb7)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <span className="text-[24px] font-black leading-none tracking-tight text-[#1b3b1a] sm:text-[28px]">
            {top20Value > 0 ? "+" : ""}{top20Value}%
          </span>
          <span className="mt-1  font-bold  text-dark-green/50">Du total</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-dark-green" />
          <span className="text-[11px] font-semibold text-dark-green/70">Trades Top 20%</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-lime-green" />
          <span className="text-[11px] font-semibold text-dark-green/70">80% restants</span>
        </div>
      </div>
    </div>
  );
});

function DetailedPerformanceSkeleton() {
  return (
    <div className="grid gap-3 lg:grid-cols-3 lg:items-stretch">
      <div className="flex flex-col gap-3 lg:col-span-1">
        <div className="flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-6 lg:p-8">
          <Skeleton className="mb-6 h-5 w-28 bg-[#2a4d25]/8" />
          <Skeleton className="mx-auto h-[160px] w-[160px] rounded-full bg-[#2a4d25]/5" />
          <div className="mt-6 flex flex-col gap-2 pt-6">
            <Skeleton className="h-3 w-full bg-[#2a4d25]/8" />
            <Skeleton className="h-3 w-full bg-[#2a4d25]/8" />
          </div>
        </div>
        <div className="flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-6 lg:p-8">
          <Skeleton className="mb-6 h-5 w-36 bg-[#2a4d25]/8" />
          <Skeleton className="h-[280px] w-full rounded-2xl bg-[#2a4d25]/5" />
        </div>
      </div>
      <div className="flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-6 lg:col-span-2 lg:p-8">
        <Skeleton className="mb-8 h-5 w-28 bg-[#2a4d25]/8" />
        <Skeleton className="h-[400px] w-full rounded-2xl bg-[#2a4d25]/5" />
      </div>
    </div>
  );
}

export const DetailedPerformanceRow = memo(function DetailedPerformanceRow({
  winLoss,
  pnlBySymbol,
  pnlByWeekday,
  isLoading,
}: {
  winLoss?: WinLoss;
  pnlBySymbol?: PnlBySymbolEntry[];
  pnlByWeekday?: PnlByWeekdayEntry[];
  isLoading: boolean;
}) {
  const cardOuterClass =
    "group flex h-full min-w-0 flex-col rounded-3xl border border-[#2a4d25]/5 bg-white p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] sm:rounded-[2.5rem] sm:p-6 lg:p-8";

  const assetChartData = useMemo(() => {
    if (!pnlBySymbol) return [];
    return pnlBySymbol.map((entry) => ({ asset: entry.symbol, pnl: entry.pnlUsd }));
  }, [pnlBySymbol]);

  const weekdayChartData = useMemo(() => {
    if (!pnlByWeekday) return [];
    return pnlByWeekday.map((entry) => ({
      day: toDayFr(entry.dayName),
      pnl: entry.avgPnlUsd,
    }));
  }, [pnlByWeekday]);

  if (isLoading || !winLoss || !pnlBySymbol || !pnlByWeekday) {
    return <DetailedPerformanceSkeleton />;
  }

  const bottom80Pnl =
    winLoss.bottom80Pnl ?? (winLoss.totalPnl - winLoss.top20Pnl);
  const bestUsd = winLoss.bestTradeUsd;
  const worstUsd = winLoss.worstTradeUsd;

  const assetPnlValues = assetChartData.map((d) => d.pnl);
  const assetMaxAbs = Math.max(Math.abs(Math.min(...assetPnlValues, 0)), Math.abs(Math.max(...assetPnlValues, 0)), 100);
  const assetBound = Math.ceil(assetMaxAbs / 100) * 100;

  const weekdayPnlValues = weekdayChartData.map((d) => d.pnl);
  const weekdayMaxAbs = Math.max(Math.abs(Math.min(...weekdayPnlValues, 0)), Math.abs(Math.max(...weekdayPnlValues, 0)), 100);
  const weekdayBound = Math.ceil(weekdayMaxAbs / 100) * 100;

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 lg:items-stretch">
        <div className={cardOuterClass}>
          <div className="mb-5 flex flex-col gap-0">
            <h3 className="text-base font-bold tracking-tight text-dark-green sm:text-lg">PnL TOP 20 %</h3>
            <span className="text-xs font-semibold text-dark-green/80 tracking-tight">Contribution des meilleurs trades</span>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center py-2 sm:py-4">
            <Top20Pie percent={top20PnlChartPercent(winLoss)} />
          </div>
          <div className="mt-5 flex shrink-0 flex-col pt-5 sm:mt-6 sm:pt-6">
            <div className="mb-4 h-px w-full bg-[#2a4d25]/10" />
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-dark-green/80">Trades Top 20%</span>
                <span className="whitespace-nowrap text-xs font-black text-dark-green">
                  {winLoss.top20Pnl >= 0 ? "+" : ""} {formatCurrency(winLoss.top20Pnl)} $
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-dark-green/80">80% restants</span>
                <span className="whitespace-nowrap text-xs font-black text-[#1b3b1a]">
                  {bottom80Pnl >= 0 ? "+" : ""} {formatCurrency(bottom80Pnl)} $
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-dark-green/80">Meilleur trade</span>
                <span className="whitespace-nowrap text-xs font-black text-dark-green">
                  {bestUsd == null
                    ? "—"
                    : `${bestUsd >= 0 ? "+" : "-"} ${formatCurrency(Math.abs(bestUsd))} $`}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-dark-green/80">Pire trade</span>
                {worstUsd == null ? (
                  <span className="whitespace-nowrap text-xs font-black text-dark-green">—</span>
                ) : (
                  <span
                    className={cn(
                      "whitespace-nowrap text-xs font-black text-dark-green",
                      
                    )}
                  >
                    {formatCurrency(worstUsd)} $
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className={cardOuterClass}>
          <div className="flex flex-col gap-0 mb-5">
            <h3 className="text-base font-bold tracking-tight text-dark-green sm:text-lg">Performance par instrument</h3>
            <p className="text-xs font-semibold text-dark-green/80 tracking-tight">Vos actifs les plus et les moins rentables</p>
          </div>
          <div className="mt-2 flex min-h-[220px] min-w-0 flex-1 flex-col">
            {assetChartData.length === 0 ? (
              <div className="flex h-full min-h-[200px] w-full flex-col items-center justify-center rounded-3xl bg-water-green p-6 text-center">
                <p className="text-sm font-black text-dark-green">Aucune donnée</p>
                <p className="text-xs font-medium text-dark-green/80 mt-1 max-w-[200px]">Aucun instrument n'a été tradé durant cette période.</p>
              </div>
            ) : (
              <ChartContainer config={{ pnl: { label: "PnL" } }} className="aspect-auto h-full min-h-0 w-full min-w-0">
                <BarChart
                  data={assetChartData}
                  layout="vertical"
                  margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={false} />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "#2a4d25", opacity: 0.6 }}
                    domain={[-assetBound, assetBound]}
                  />
                  <YAxis
                    type="category"
                    dataKey="asset"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "#697268ff", fontWeight: "600" }}
                    width={48}
                  />
                  <ChartTooltip
                    cursor={{ fill: "rgba(42, 77, 37, 0.04)" }}
                    content={
                      <ChartTooltipContent
                        className="min-w-[10rem] border-[var(--color-lime-green,#ddffb7)] bg-[var(--color-lime-green,#ddffb7)] [&_*]:!text-dark-green"
                        labelClassName="font-semibold"
                        formatter={(value) => pnlTooltipRow(value)}
                      />
                    }
                  />
                  <ReferenceLine x={0} stroke="#2a4d25" strokeOpacity={0.2} />
                  <Bar dataKey="pnl" radius={[0, 4, 4, 0]} maxBarSize={32}>
                    {assetChartData.map((entry, index) => (
                      <Cell
                        key={`asset-cell-${index}`}
                        fill={
                          entry.pnl >= 0
                            ? "var(--color-neon-green, #b9ff99)"
                            : "var(--color-dark-green, #25440c)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            )}
          </div>
        </div>

      <div className={`${cardOuterClass} md:col-span-2 lg:col-span-1`}>
        <div className="mb-6 flex shrink-0 flex-col items-start justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
          <div className="mb-5 flex flex-col gap-0">
            <h3 className="text-base font-bold tracking-tight text-dark-green sm:text-lg">Rythme hebdomadaire</h3>
            <span className="text-xs font-semibold text-dark-green/80 tracking-tight">Vos jours les plus rentables en moyenne</span>
          </div>
        </div>

        <div className="flex min-h-[220px] min-w-0 flex-1 flex-col sm:min-h-[240px]">
          {weekdayChartData.length === 0 ? (
            <div className="flex h-full min-h-[200px] w-full flex-col items-center justify-center rounded-3xl bg-water-green p-6 text-center">
              <p className="text-sm font-black text-dark-green">Aucune donnée</p>
              <p className="text-xs font-medium text-dark-green/80 mt-1 max-w-[200px]">Aucun trade enregistré pour analyser le rythme.</p>
            </div>
          ) : (
            <ChartContainer config={{ pnl: { label: "PnL moyen" } }} className="aspect-auto h-full min-h-0 w-full min-w-0">
              <BarChart data={weekdayChartData} margin={{ top: 20, right: 8, left: -8, bottom: 10 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#2a4d25"
                  strokeOpacity={0.1}
                />
                <ReferenceLine y={0} stroke="#2a4d25" strokeOpacity={0.3} strokeWidth={1} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#2a4d25", opacity: 0.6 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#697268ff", fontWeight: "600" }}
                  domain={[-weekdayBound, weekdayBound]}
                  width={44}
                />
                <ChartTooltip
                  cursor={{ fill: "rgba(42, 77, 37, 0.04)" }}
                  content={
                    <ChartTooltipContent
                      className="min-w-[11rem] border-[var(--color-lime-green,#ddffb7)] bg-[var(--color-lime-green,#ddffb7)] [&_*]:!text-dark-green"
                      labelClassName="font-semibold"
                      formatter={(value) => pnlTooltipRow(value)}
                    />
                  }
                />
                <Bar dataKey="pnl" radius={[4, 4, 0, 0]} maxBarSize={50}>
                  {weekdayChartData.map((entry, index) => (
                    <Cell
                      key={`avg-pnl-cell-${index}`}
                      fill={
                        entry.pnl >= 0
                          ? "var(--color-neon-green, #b9ff99)"
                          : "var(--color-dark-green, #25440c)"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
        </div>
      </div>
    </div>
  );
});
