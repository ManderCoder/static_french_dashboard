"use client";

import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { AlertCircle, RefreshCw } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { PERFORMANCE_CHART_CONFIG } from "./data";
import type { PayoutPerfUiRange } from "./data";

export interface PerformanceChartProps {
  uiRange: PayoutPerfUiRange;
  onUiRangeChange: (range: PayoutPerfUiRange) => void;
  chartRows: Array<{ month: string; actuel: number }>;
  isPending: boolean;
  isError: boolean;
  errorMessage: string;
  onRetry: () => void;
  isRetrying: boolean;
}

const GradientDefs = (
  <defs>
    <linearGradient id="fillActuelPay" x1="0" y1="0" x2="0" y2="1">
      <stop offset="5%" stopColor="var(--color-neon-green, #b9ff99)" stopOpacity={0.45} />
      <stop offset="95%" stopColor="var(--color-neon-green, #b9ff99)" stopOpacity={0.02} />
    </linearGradient>
  </defs>
);

const RANGES: readonly PayoutPerfUiRange[] = ["1M", "3M", "1an"] as const;

/** Display labels (the values stay as union members used in logic). */
const RANGE_LABELS: Record<PayoutPerfUiRange, string> = { "1M": "1M", "3M": "3M", "1an": "1A" };

function getYAxisConfig(maxValue: number) {
  if (!Number.isFinite(maxValue) || maxValue <= 0) {
    return { domainMax: 100, ticks: [0, 25, 50, 75, 100] };
  }
  const padded = maxValue * 1.12;
  const pow10 = 10 ** Math.floor(Math.log10(padded));
  const n = padded / pow10;
  const nice =
    n <= 1 ? pow10 : n <= 2 ? 2 * pow10 : n <= 5 ? 5 * pow10 : 10 * pow10;
  const step = nice / 4;
  return {
    domainMax: nice,
    ticks: [0, step, 2 * step, 3 * step, nice],
  };
}

const yTickFormatter = (v: number) =>
  v >= 1000 ? `${v / 1000}k` : `${Math.round(v)}`;

function PerformanceChartSkeleton() {
  return (
    <div className="flex aspect-auto h-[min(22rem,55vw)] w-full flex-col justify-end gap-3 px-2 pb-8 pt-10">
      <div className="flex flex-1 items-end justify-between gap-2 px-6">
        {[40, 65, 45, 80, 55, 70, 48].slice(0, 5).map((h, i) => (
          <Skeleton key={i} className={cn("w-full rounded-md bg-[#2a4d25]/12")} style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="flex justify-between px-4">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-3 w-10 rounded-md bg-[#2a4d25]/10" />
        ))}
      </div>
    </div>
  );
}

export interface PerformanceErrorUIProps {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
}

/** Inline error state for payout performance fetch failures (retry + message). */
export function PerformanceErrorUI({ message, onRetry, isRetrying }: PerformanceErrorUIProps) {
  const detail = message.trim() || "Une erreur est survenue lors du chargement des données.";
  return (
    <div
      className="flex min-h-[min(22rem,55vw)] flex-col items-center justify-center gap-4 rounded-2xl bg-pale-violet/50 px-6 py-10 text-center"
      role="alert"
      aria-live="polite"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-deep-violet text-white">
        <AlertCircle className="h-5 w-5" aria-hidden />
      </div>
      <div className="max-w-md space-y-1">
        <p className="text-sm font-black tracking-tight text-deep-violet">Impossible de charger la performance</p>
        <p className="text-xs font-medium text-deep-violet">{detail}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="border-deep-violet font-bold text-deep-violet hover:bg-deep-violet/10 focus-visible:bg-deep-violet/10 disabled:cursor-wait disabled:opacity-60"
        onClick={onRetry}
        disabled={isRetrying}
      >
        <RefreshCw className={cn("mr-2 h-4 w-4", isRetrying && "animate-spin")} aria-hidden />
        Réessayer
      </Button>
    </div>
  );
}

export function PerformanceChart({
  uiRange,
  onUiRangeChange,
  chartRows,
  isPending,
  isError,
  errorMessage,
  onRetry,
  isRetrying,
}: PerformanceChartProps) {
  const { domainMax, ticks } = useMemo(() => getYAxisConfig(chartRows.reduce((m, r) => Math.max(m, r.actuel), 0)), [chartRows]);

  return (
    <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_2px_16px_rgb(0,0,0,0.05)] sm:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-dark-green">Performance globale</h2>
          <p className="mt-1 text-sm font-medium text-dark-green/80">Évolution globale du PnL retirable</p>
        </div>

        <div
          className="ml-auto flex shrink-0 items-center gap-1 rounded-xl bg-water-green p-1 sm:ml-0"
          role="tablist"
          aria-label="Période"
        >
          {RANGES.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={uiRange === key}
              onClick={() => onUiRangeChange(key)}
              disabled={isPending && !isError}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-bold text-green/80  cursor-pointer transition-colors",
                uiRange === key ? "bg-dark-green text-water-green shadow-sm" : "hover:text-[#1b3b1a]",
                isPending && !isError && "cursor-wait opacity-60"
              )}
            >
              {RANGE_LABELS[key]}
            </button>
          ))}
        </div>
      </div>

      {isError ? (
        <PerformanceErrorUI message={errorMessage} onRetry={onRetry} isRetrying={isRetrying} />
      ) : isPending ? (
        <PerformanceChartSkeleton />
      ) : (
        <ChartContainer
          config={PERFORMANCE_CHART_CONFIG}
          className="aspect-auto h-[min(22rem,55vw)] w-full [&_.recharts-responsive-container]:!aspect-auto [&_.recharts-cartesian-grid_line]:stroke-[#e5e5e5]/90"
        >
          <AreaChart data={chartRows} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            {GradientDefs}
            <CartesianGrid strokeDasharray="0" vertical horizontal={false} stroke="#e8e8e8" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#1b3b1a", fontSize: 11, fontWeight: 700 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              domain={[0, domainMax]}
              ticks={ticks}
              tick={{ fill: "#1b3b1a", fontSize: 11, fontWeight: 600, opacity: 0.65 }}
              tickFormatter={yTickFormatter}
              width={40}
            />
            <ChartTooltip
              cursor={{ stroke: "rgba(27, 59, 26, 0.08)" }}
              content={
                <ChartTooltipContent
                  className="border-0 shadow-xl"
                  labelValueRowClassName="gap-4"
                  valueClassName="font-bold"
                />
              }
            />
            <Area
              type="monotone"
              dataKey="actuel"
              name="actuel"
              stroke="var(--color-dark-green, #25440c)"
              strokeWidth={3}
              fill="url(#fillActuelPay)"
              fillOpacity={1}
              dot={{
                r: 5,
                fill: "var(--color-dark-green, #25440c)",
                stroke: "var(--color-dark-green, #25440c)",
                strokeWidth: 2,
              }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ChartContainer>
      )}

      {!isError ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-8">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-dark-green" />
            <span className="text-sm font-semibold text-[#1b3b1a]/80">PnL retirable</span>
          </div>
        </div>
      ) : null}
    </section>
  );
}
