"use client";

import { memo, useMemo } from "react";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity } from "lucide-react";
import { top20PnlChartPercent } from "@/services/api/dashboard";
import type { WinLoss, DailyPnlEntry } from "@/types/dashboard";

function formatCurrency(value: number): string {
  return value
    .toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    .replace(/\u202f/g, " ");
}

export const ACCOUNT_PALETTE = [
  { stroke: "var(--color-dark-green, #25440c)", gradientStart: "var(--color-water-green, #efffe7)" },
  { stroke: "var(--color-deep-violet, #51003e)", gradientStart: "var(--color-pale-violet, #ffe9ff)" },
  { stroke: "var(--color-neon-green, #b9ff99)", gradientStart: "var(--color-dark-green, #25440c)" },
  { stroke: "var(--color-bronze, #3d3900)", gradientStart: "var(--color-soft-yellow, #fffc9c)" },
  // Compte E5 (5e position) : étiquette fond vert lime, écriture vert foncé.
  { stroke: "var(--color-dark-green, #25440c)", gradientStart: "var(--color-lime-green, #ddffb7)" },
  { stroke: "#0d9488", gradientStart: "#ccfbf1" },
  { stroke: "#a21caf", gradientStart: "#fae8ff" },
  { stroke: "#1d4ed8", gradientStart: "#dbeafe" },
] as const;

export type PerformanceChartSeries = {
  accountId: string;
  label: string;
  points: Array<{ tradeIndex: number; pnlUsd: number; tradeTimeUtc?: string }>;
  colorIndex: number;
};

// Avoid axis tick text / labels being selected while interacting; SVG needs explicit rules.
const chartNoSelectClass =
  "select-none [user-select:none] [-webkit-user-select:none] [&_svg]:select-none [&_svg_text]:select-none [&_svg_tspan]:select-none [&_.recharts-layer]:select-none";

type PerfTooltipItem = {
  value?: number;
  color?: string;
  name?: string;
  dataKey?: string | number;
  payload?: { __time?: string } & Record<string, unknown>;
};

function PerformanceTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: PerfTooltipItem[];
}) {
  if (!active || !payload?.length) return null;
  const time = payload[0]?.payload?.__time;
  let header = "";
  if (time) {
    try {
      header = format(parseISO(time), "yyyy-MM-dd HH:mm");
    } catch {
      header = "";
    }
  }
  const isMultiSeries = payload.length > 1;
  return (
    <div className="rounded-lg bg-[var(--color-lime-green,#ddffb7)] px-3 py-2 shadow-xl">
      {header && (
        <div className="mb-1 text-[11px] font-semibold text-dark-green/90">{header}</div>
      )}
      {payload.map((item, i) => {
        const v = typeof item.value === "number" ? item.value : 0;
        return (
          <div key={i} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
              style={{ backgroundColor: item.color ?? "#25440c" }}
            />
            <span className="text-[11px] font-medium text-dark-green/70">
              {isMultiSeries ? item.name : "PnL"}
            </span>
            <span className="ml-auto pl-3 text-[11px] font-bold tabular-nums text-dark-green">
              {`${v < 0 ? "-" : ""}$${Math.abs(v).toLocaleString()}`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export const GlobalPerformanceChart = memo(function GlobalPerformanceChart({
  series,
}: {
  series: PerformanceChartSeries[];
}) {
  const { chartData, allPnlValues, config } = useMemo(() => {
    if (series.length === 0)
      return {
        chartData: [] as Record<string, unknown>[],
        allPnlValues: [] as number[],
        config: {} as ChartConfig,
      };

    const maxT = Math.max(...series.map((s) => s.points.length));
    const data: Record<string, unknown>[] = [];
    const pnlVals: number[] = [];
    const chartConfig: ChartConfig = {};

    for (const s of series) {
      const palette = ACCOUNT_PALETTE[s.colorIndex % ACCOUNT_PALETTE.length];
      chartConfig[s.accountId] = { label: s.label, color: palette.stroke };
    }

    for (let i = 0; i < maxT; i++) {
      const point: Record<string, unknown> = { name: `${i + 1}` };
      for (const s of series) {
        if (i < s.points.length) {
          const val = Math.round(s.points[i].pnlUsd * 100) / 100;
          point[s.accountId] = val;
          pnlVals.push(val);
          // Heure du trade (1er compte présent à cet index) pour l'en-tête du tooltip.
          if (point.__time == null && s.points[i].tradeTimeUtc) {
            point.__time = s.points[i].tradeTimeUtc;
          }
        }
      }
      data.push(point);
    }

    return { chartData: data, allPnlValues: pnlVals, config: chartConfig };
  }, [series]);

  const bound = useMemo(() => {
    if (allPnlValues.length === 0) return 100;
    const maxAbs = Math.max(
      Math.abs(Math.min(...allPnlValues, 0)),
      Math.abs(Math.max(...allPnlValues, 0)),
      100,
    );
    return Math.ceil(maxAbs / 100) * 100;
  }, [allPnlValues]);

  const isMulti = series.length > 1;

  // Fixed numeric interval => X-axis labels are evenly (homogeneously) spaced,
  // instead of letting Recharts drop ticks at irregular indices.
  const xTickInterval = Math.max(0, Math.ceil(chartData.length / 8) - 1);

  if (chartData.length === 0) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-3xl bg-water-green p-6 text-center">
        <p className="text-sm font-black text-dark-green">Aucune donnée de performance</p>
        <p className="text-xs text-dark-green/80 mt-1 max-w-[200px]">Aucun trade enregistré pour la période sélectionnée.</p>
      </div>
    );
  }

  const pnlXAxis = (
    <XAxis
      dataKey="name"
      axisLine={false}
      tickLine={false}
      dy={10}
      height={48}
      interval={xTickInterval}
      padding={{ left: 2, right: 6 }}
      label={{
        value: "Nombre de trades",
        position: "insideBottom",
        offset: 2,
        fill: "#25440c",
        fontSize: 11,
        fontWeight: 700,
      }}
      tick={({ x, y, payload }) => {
        if (payload?.value == null) {
          return <g />;
        }
        const v = String(payload.value);
        return (
          <g transform={`translate( ${x},${y})`}>
            <text
              x={0}
              y={0}
              dy={10}
              textAnchor="middle"
              fill="#25440c"
              fontSize={10}
              fontWeight={600}
              style={{ userSelect: "none" } as const}
            >
              {v}
            </text>
          </g>
        );
      }}
    />
  );

  const pnlGrid = (
    <>
      <CartesianGrid
        strokeDasharray="3 3"
        vertical={false}
        stroke="#25440c"
        strokeOpacity={0.1}
      />
      <ReferenceLine y={0} stroke="#25440c" strokeOpacity={0.25} strokeWidth={1} />
    </>
  );

  // Décision globale : si UNE seule courbe dépasse 100 points, toutes les courbes
  // passent en style lissé (sans points). Sinon, chaque trade est matérialisé.
  const showDots = series.every((s) => s.points.length <= 100);

  const buildPnlLines = () =>
    series.map((s) => {
      const palette = ACCOUNT_PALETTE[s.colorIndex % ACCOUNT_PALETTE.length];
      return (
        <Line
          key={s.accountId}
          type="monotone"
          dataKey={s.accountId}
          stroke={palette.stroke}
          strokeWidth={isMulti ? 2.5 : 3}
          dot={
            showDots
              ? { r: 2, fill: "#ffffff", stroke: palette.stroke, strokeWidth: 1.2 }
              : false
          }
          activeDot={{ r: 4.5, fill: palette.stroke, stroke: "#ffffff", strokeWidth: 1.5 }}
          isAnimationActive={false}
          connectNulls={false}
        />
      );
    });

  return (
    <ChartContainer
      config={config}
      className={cn("aspect-auto h-full min-h-0 w-full", chartNoSelectClass)}
    >
      <LineChart data={chartData} margin={{ top: 12, right: 12, left: 8, bottom: 4 }}>
        {pnlGrid}
        {pnlXAxis}
        <YAxis
          yAxisId={0}
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#25440c", fontSize: 10, fontWeight: 600, opacity: 0.8 }}
          domain={[-bound, bound]}
          tickFormatter={(v) => `${v < 0 ? "-" : ""}$${Math.abs(v)}`}
          width={64}
          tickMargin={6}
        />
        <ChartTooltip
          cursor={{ stroke: "#25440c", strokeOpacity: 0.25, strokeWidth: 1 }}
          content={<PerformanceTooltip />}
        />
        {buildPnlLines()}
      </LineChart>
    </ChartContainer>
  );
});

export const ReportPieChart = memo(function ReportPieChart({
  percent,
  label,
  color,
  restColor = "#f4f4f5",
}: {
  percent: number;
  label: string;
  color: string;
  restColor?: string;
}) {
  const data = [
    { name: "Value", value: percent },
    { name: "Remaining", value: Math.max(0, 100 - percent) },
  ];
  const colors = [color, restColor];

  return (
    <div className="relative flex h-40 w-40 items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            innerRadius={55}
            outerRadius={67}
            startAngle={90}
            endAngle={-270}
            dataKey="value"
            stroke="none"
            cornerRadius={40}
            paddingAngle={5}
          >
            {data.map((_, index) => (
              <Cell key={`report-pie-cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
        <span className="mb-1 text-[26px] font-black leading-none tracking-tighter text-dark-green">
          {percent > 0 ? "+" : ""}{percent}%
        </span>
        <span className="max-w-[6rem] text-center text-[11px] font-bold leading-tight text-balance hyphens-auto text-dark-green/50">{label}</span>
      </div>
    </div>
  );
});

function ChartsRowSkeleton() {
  return (
    <div className="grid gap-3 lg:grid-cols-3 lg:items-stretch">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-gray-100 p-6 lg:p-8">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="mx-auto mt-8 h-40 w-40 rounded-full" />
          <div className="my-6 h-px w-full bg-gradient-to-r from-transparent via-[#2a4d25]/10 to-transparent" />
          <div className="flex flex-col gap-2">
            {Array.from({ length: 3 }).map((_, j) => (
              <div key={j} className="flex items-center justify-between">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-12" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function GlobalAnalysisChartsRow({
  winLoss,
  isLoading,
}: {
  winLoss?: WinLoss;
  isLoading: boolean;
}) {
  if (isLoading || !winLoss) return <ChartsRowSkeleton />;

  const cardOuterClass =
    "group flex flex-col rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] lg:p-8";
  const titleClass = " font-bold text-dark-green";
  const rowContainerClass = "group flex items-center justify-between";
  const labelClass = "text-xs font-semibold text-[#1b3b1a]/70 transition-colors";
  const valueClass = "text-xs font-black text-dark-green";
  const dividerClass =
    "my-6 h-px w-full bg-gradient-to-r from-transparent via-[#2a4d25]/10 to-transparent";

  const lossRate = winLoss.totalTrades > 0 ? ((winLoss.lossTrades / winLoss.totalTrades) * 100).toFixed(1) : "0.0";
  const winRateFormatted = winLoss.winRate.toFixed(1);
  const top20RingPercent = top20PnlChartPercent(winLoss);
  const bottom80Pnl =
    winLoss.bottom80Pnl ?? (winLoss.totalPnl - winLoss.top20Pnl);
  const bestUsd = winLoss.bestTradeUsd;
  const worstUsd = winLoss.worstTradeUsd;

  return (
    <div className="grid gap-3 lg:grid-cols-3 lg:items-stretch">
      <div className={cardOuterClass}>
        <h3 className={titleClass}>Taux de réussite</h3>
        <div className="mt-8 flex flex-1 justify-center drop-shadow-sm">
          <ReportPieChart percent={Math.round(winLoss.winRate)} label="Taux de réussite" color="var(--color-lime-green)" />
        </div>
        <div className={dividerClass} />
        <div className="flex flex-col gap-1">
          <div className={rowContainerClass}>
            <span className={labelClass}>Nombre de trades</span>
            <span className={valueClass}>{winLoss.totalTrades}</span>
          </div>
          <div className={rowContainerClass}>
            <span className={labelClass}>Trades gagnants</span>
            <span className={valueClass}>{winLoss.winTrades} ({winRateFormatted}%)</span>
          </div>
          <div className={rowContainerClass}>
            <span className={labelClass}>Trades perdants</span>
            <span className={valueClass}>{winLoss.lossTrades} ({lossRate}%)</span>
          </div>
        </div>
      </div>

      <div className={cardOuterClass}>
        <h3 className={titleClass}>PnL Top 20%</h3>
        <div className="mt-8 flex flex-col flex-1 items-center gap-3">
          <ReportPieChart percent={top20RingPercent} label="TOP 20%" color="var(--color-lime-green)" />
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-dark-green" />
              <span className="text-[10px] font-semibold text-dark-green/60">Trades Top 20%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#d4e4a0]" />
              <span className="text-[10px] font-semibold text-dark-green/60">80% restants</span>
            </div>
          </div>
        </div>
        <div className={dividerClass} />
        <div className="flex flex-col gap-1.5">
          <div className={rowContainerClass}>
            <span className={labelClass}>Trades Top 20%</span>
            <span className={valueClass}>
              {winLoss.top20Pnl >= 0 ? "+" : ""} {formatCurrency(winLoss.top20Pnl)} $
            </span>
          </div>
          <div className={rowContainerClass}>
            <span className={labelClass}>80% restants</span>
            <span className={valueClass}>
              {bottom80Pnl >= 0 ? "+" : ""} {formatCurrency(bottom80Pnl)} $
            </span>
          </div>
          <div className={rowContainerClass}>
            <span className={labelClass}>Meilleur trade</span>
            <span className={valueClass}>
              {bestUsd == null
                ? "—"
                : `${bestUsd >= 0 ? "+" : "−"} ${formatCurrency(Math.abs(bestUsd))} $`}
            </span>
          </div>
          <div className={rowContainerClass}>
            <span className={labelClass}>Pire trade</span>
            {worstUsd == null ? (
              <span className={valueClass}>—</span>
            ) : (
              <span
                className={cn(
                  "text-xs font-black text-dark-green",
                )}
              >
                {formatCurrency(worstUsd)} $
              </span>
            )}
          </div>
        </div>
      </div>

      <div className={cardOuterClass}>
        <h3 className={titleClass}>Gain/Perte</h3>
        <div className="mt-8 flex flex-1 justify-center drop-shadow-sm">
          <ReportPieChart
            percent={winLoss.gainLossPercent}
            label="Gain/Perte"
            color="var(--color-lime-green)"
          />
        </div>
        <div className={dividerClass} />
        <div className="flex flex-col gap-1">
          <div className={rowContainerClass}>
            <span className={labelClass}>Gain moyen</span>
            <span className={valueClass}>{winLoss.avgGain}</span>
          </div>
          <div className={rowContainerClass}>
            <span className={labelClass}>Perte moyenne</span>
            <span className={valueClass}>{winLoss.avgLoss > 0 ? `-${winLoss.avgLoss}` : winLoss.avgLoss}</span>
          </div>
          <div className={rowContainerClass}>
            <span className={labelClass}>PnL moyen par trade</span>
            <span className={valueClass}>{winLoss.avgPnlPerTrade}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const combinedDailyChartConfig = {
  pnl: { label: "PnL", color: "var(--color-dark-green, #25440c)" },
} satisfies ChartConfig;

export const DailyPnlBarChart = memo(function DailyPnlBarChart({
  dailyPnl,
}: {
  dailyPnl: DailyPnlEntry[];
}) {
  const chartData = useMemo(() => {
    return dailyPnl.map((entry) => ({
      name: format(parseISO(entry.date), "d MMM", { locale: fr }),
      pnl: entry.realizedPnlUsd,
      trades: entry.tradeCount,
    }));
  }, [dailyPnl]);

  // Evenly thin out labels so dates don't overlap when there are many days.
  const xTickInterval = Math.max(0, Math.ceil(chartData.length / 8) - 1);

  const pnlValues = chartData.map((d) => d.pnl);
  const maxAbs =
    pnlValues.length === 0
      ? 100
      : Math.max(
          Math.abs(Math.min(...pnlValues, 0)),
          Math.abs(Math.max(...pnlValues, 0)),
          100
        );
  const pnlBound = Math.ceil(maxAbs / 100) * 100;

  if (chartData.length === 0) {
    return (
      <div className="flex h-full min-h-[200px] w-full flex-col items-center justify-center rounded-3xl bg-water-green p-6 text-center">
        <p className="text-sm font-black text-dark-green">Aucune donnée</p>
        <p className="text-xs text-dark-green/80 mt-1 max-w-[200px]">Aucune activité de trading enregistrée pour cette période.</p>
      </div>
    );
  }

  return (
    <ChartContainer config={combinedDailyChartConfig} className="h-full w-full">
      <BarChart data={chartData} margin={{ top: 20, right: 8, left: -20, bottom: 0 }} barGap={4}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#2a4d25"
          strokeOpacity={0.1}
        />
        <ReferenceLine y={0} stroke="#2a4d25" strokeOpacity={0.25} strokeWidth={1} />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#2a4d25", fontSize: 9, fontWeight: 600, opacity: 0.7 }}
          dy={10}
          interval={xTickInterval}
          minTickGap={4}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#2a4d25", fontSize: 10, fontWeight: 600, opacity: 0.7 }}
          domain={[-pnlBound, pnlBound]}
          tickFormatter={(v) => (typeof v === "number" ? v.toLocaleString() : String(v))}
        />
        <ChartTooltip
          cursor={{ fill: "rgba(42, 77, 37, 0.04)" }}
          content={
            <ChartTooltipContent
              className="border-[var(--color-lime-green,#ddffb7)] bg-[var(--color-lime-green,#ddffb7)] [&_*]:!text-dark-green"
              labelClassName="font-semibold"
              formatter={(value, _name, item) => {
                const trades = (item?.payload as { trades?: number })?.trades ?? 0;
                const pnl = typeof value === "number" ? value : Number(value);
                return (
                  <div className="flex w-full min-w-[7rem] flex-col gap-1">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-muted-foreground">PnL</span>
                      <span className="font-mono font-bold tabular-nums text-foreground">
                        {`${pnl < 0 ? "-" : ""}$${Math.abs(pnl).toLocaleString()}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-muted-foreground">Trades</span>
                      <span className="font-mono font-bold tabular-nums text-foreground">
                        {trades}
                      </span>
                    </div>
                  </div>
                );
              }}
            />
          }
        />
        <Bar
          dataKey="pnl"
          radius={[3, 3, 0, 0]}
          maxBarSize={26}
        >
          {chartData.map((entry, index) => (
            <Cell
              key={`pnl-${index}`}
              fill={
                entry.pnl < 0
                  ? "var(--color-neon-green, #b9ff99)"
                  : "var(--color-dark-green, #25440c)"
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
});

export const AnalysisGauge = memo(function AnalysisGauge({
  label,
  sublabel,
  value,
  percent,
  colorClass = "text-dark-green",
  fillVar = "var(--color-neon-green, #b9ff99)",
  trackColor = "var(--color-dark-green, rgba(42, 77, 37, 0.06))",
}: {
  label: string;
  sublabel: string;
  value: string;
  percent: number;
  colorClass?: string;
  fillVar?: string;
  trackColor?: string;
}) {
  const angle = (percent / 100) * 180 - 90;
  const totalTicks = 30;
  const activeTicks = Math.round((percent / 100) * totalTicks);

  const ticks = [];
  for (let i = 0; i <= totalTicks; i++) {
    const tickAngle = -90 + (i * 180) / totalTicks;
    const isActive = i <= activeTicks;

    ticks.push(
      <line
        key={`tick-${i}`}
        x1="60"
        y1="16"
        x2="60"
        y2="28"
        stroke={isActive ? fillVar : trackColor}
        strokeOpacity={isActive ? 1 : trackColor.includes("rgba") ? 0.08 : 1}
        strokeWidth="3.5"
        strokeLinecap="round"
        transform={`rotate(${tickAngle}, 60, 65)`}
      />
    );
  }

  return (
    <div className="group relative flex w-full flex-col justify-between rounded-3xl bg-[#fcfdfc] p-6 shadow-sm transition-all hover:bg-white hover:shadow-md">
      <div className="mb-6 flex w-full items-start justify-between">
        <div className="flex flex-col text-left">
          <h4 className={`text-[14px] font-bold ${colorClass}`}>{label}</h4>
          <p className={`text-[11px] font-semibold opacity-60 ${colorClass}`}>{sublabel}</p>
        </div>
        <div
          className={`flex items-center justify-center rounded-xl bg-[#2a4d25]/5 px-3 py-1 font-black shadow-inner ${colorClass}`}
        >
          <span className="text-sm">{value}</span>
        </div>
      </div>

      <div className="relative flex w-full justify-center drop-shadow-sm">
        <svg viewBox="0 0 120 70" className="w-full max-w-[170px] overflow-visible">
          {ticks}
          <circle
            cx="60"
            cy="65"
            r="12"
            fill="#fff"
            filter="drop-shadow(0px -1px 3px rgba(0,0,0,0.1))"
          />
          <circle cx="60" cy="65" r="4" fill="#f4f4f5" />

          <g
            style={{ transformOrigin: "60px 65px", transform: `rotate(${angle}deg)` }}
            className="transition-transform duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          >
            <polygon points="60,20 57,65 63,65" fill={fillVar} />
            <circle cx="60" cy="65" r="4" fill={fillVar} />
          </g>
        </svg>
      </div>
    </div>
  );
});
