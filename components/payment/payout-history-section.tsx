"use client";

import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { PayoutDistributionResponse, PayoutHistoryBucket } from "@/types/payout";
import { useGetDistributionInfo } from "@/hooks/payout/useGetDistributionInfo";
import { useGetHistory } from "@/hooks/payout/useGetHistory";
import { PAYOUT_ACCOUNTS, type HistoRange } from "./data";

const RANGES: HistoRange[] = ["1an", "2ans", "Tout"];

/** Display labels (the values stay as HistoRange members used in logic). */
const RANGE_LABELS: Record<HistoRange, string> = { "1an": "1A", "2ans": "2A", Tout: "Tout" };

// Palette officielle : vert foncé, vert lime, vert d'eau (dans l'ordre des comptes).
const FALLBACK_BAR_COLORS = [
  "#25440c", // vert foncé
  "#ddffb7", // vert lime
  "#b9ff99", // vert d'eau
];

function resolveBarColor(accountKey: string, index: number): string {
  const known = PAYOUT_ACCOUNTS.find((a) => a.key === accountKey);
  return known?.color ?? FALLBACK_BAR_COLORS[index % FALLBACK_BAR_COLORS.length];
}

/** Hex fills so Recharts <Cell> renders reliably (CSS variables are flaky in SVG). */
function donutSliceColor(sliceName: string, index: number): string {
  const knownIdx = PAYOUT_ACCOUNTS.findIndex((a) => a.key === sliceName);
  const paletteIndex = knownIdx >= 0 ? knownIdx : index;
  return FALLBACK_BAR_COLORS[paletteIndex % FALLBACK_BAR_COLORS.length];
}

/** French decimals + trailing `$` only (no `US$` / `USD` from Intl currency). */
function formatFrDollars(n: number): string {
  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)} $`;
}

function normalizeDistributionSlices(
  payload: PayoutDistributionResponse | undefined,
): { totalUsd: number; rows: { name: string; value: number; percent: number; color: string }[] } {
  if (!payload) {
    return { totalUsd: 0, rows: [] };
  }
  const totalUsd = coerceNumber(payload.totalApprovedUsd);
  const raw = [...(payload.slices ?? [])]
    .map((s, index) => {
      const value = coerceNumber(s.totalApprovedUsd);
      const id = typeof s.rithmicAccountId === "string" ? s.rithmicAccountId.trim() : "";
      const name = id || `Account ${index + 1}`;
      const apiPct = coerceNumber(s.percent);
      return { name, value, apiPct };
    })
    .filter((r) => r.value > 0);

  let rows = raw.map((r, index) => {
    const pctFromApi = Number.isFinite(r.apiPct) ? Math.round(r.apiPct) : NaN;
    const pct =
      pctFromApi >= 0 && pctFromApi <= 100 && Number.isFinite(pctFromApi)
        ? pctFromApi
        : totalUsd > 0
          ? Math.round((r.value / totalUsd) * 100)
          : raw.length === 1
            ? 100
            : 0;
    return {
      name: r.name,
      value: r.value,
      percent: pct,
      color: donutSliceColor(r.name, index),
    };
  });

  const sumPct = rows.reduce((s, r) => s + r.percent, 0);
  if (totalUsd > 0 && rows.length > 0 && sumPct !== 100) {
    const diff = 100 - sumPct;
    const i = rows.reduce((best, row, idx) => (row.value >= rows[best].value ? idx : best), 0);
    rows = rows.map((row, idx) =>
      idx === i ? { ...row, percent: Math.max(0, row.percent + diff) } : row,
    );
  }

  return { totalUsd, rows };
}

function coerceNumber(val: unknown): number {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string") {
    const n = Number.parseFloat(val);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function collectAmountRecord(bucket: PayoutHistoryBucket): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(bucket.byAccount ?? {})) {
    out[k] = coerceNumber(v);
  }
  return out;
}

function bucketMonthLabel(bucket: PayoutHistoryBucket, index: number): string {
  if (bucket.label.trim()) return bucket.label.trim();
  const d = new Date(bucket.date);
  if (!Number.isNaN(d.getTime())) {
    return new Intl.DateTimeFormat("fr-FR", {
      month: "short",
      year: "2-digit",
    })
      .format(d)
      .replace(/\.\s*$/, "");
  }
  return `P${index + 1}`;
}

function formatHistoryPeriodSubtitle(fromIso: string, toIso: string): string {
  const from = new Date(fromIso);
  const to = new Date(toIso);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return "";
  const opts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  };
  return `${from.toLocaleDateString("fr-FR", opts)} — ${to.toLocaleDateString("fr-FR", opts)}`;
}

function buildSeriesFromBuckets(buckets: PayoutHistoryBucket[] | undefined) {
  const list = buckets ?? [];
  const keys = new Set<string>();
  const parsed = list.map((b, i) => {
    const amounts = collectAmountRecord(b);
    Object.keys(amounts).forEach((k) => keys.add(k));
    return { label: bucketMonthLabel(b, i), amounts, totalUsd: coerceNumber(b.totalUsd) };
  });
  const sortedKeys = [...keys].sort();

  const rows = parsed.map(({ label, amounts, totalUsd }) => {
    const row: Record<string, string | number> = { month: label, totalUsd };
    for (const key of sortedKeys) {
      row[key] = amounts[key] ?? 0;
    }
    return row;
  });

  const accountsMeta = sortedKeys.map((key, index) => ({
    key,
    color: resolveBarColor(key, index),
  }));

  return { rows, accountsMeta };
}

function getErrorMessage(err: unknown): string {
  if (
    err &&
    typeof err === "object" &&
    "message" in err &&
    typeof (err as { message: unknown }).message === "string"
  ) {
    return (err as { message: string }).message;
  }
  return "Une erreur est survenue.";
}

type DonutTooltipPayloadItem = {
  name?: string;
  value?: number;
  payload?: { color?: string; percent?: string | number };
};

function DonutTooltipContent({
  active,
  payload,
}: {
  active?: boolean;
  payload?: DonutTooltipPayloadItem[];
}) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-lg">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.payload?.color }} />
        <span className="text-xs font-bold text-dark-green">{entry.name}</span>
      </div>
      <p className="mt-1 text-sm font-black text-dark-green">
        {formatFrDollars(entry.value ?? 0)}
      </p>
      <p className="text-[10px] font-semibold text-dark-green/50">
        {entry.payload?.percent}%
      </p>
    </div>
  );
}

type BarTooltipPayloadItem = {
  dataKey?: string | number;
  value?: number;
  fill?: string;
  payload?: Record<string, unknown>;
};

function BarTooltipContent({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: BarTooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload) return null;
  const rowPayload = payload[0]?.payload;
  const declaredTotal =
    rowPayload && typeof rowPayload === "object" && "totalUsd" in rowPayload
      ? coerceNumber(rowPayload.totalUsd)
      : 0;

  const positiveLines = payload.filter((p) => (p.value ?? 0) > 0);

  return (
    <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-lg">
      <p className="text-[10px] font-bold uppercase tracking-widest text-dark-green/60">
        {label?.replace(/\./g, "").toUpperCase()}
      </p>
      {positiveLines.length === 0 && declaredTotal <= 0 ? (
        <p className="mt-1 text-xs font-semibold text-dark-green">Aucun versement</p>
      ) : (
        <div className="mt-1 flex flex-col gap-0.5">
          {positiveLines.map((p) => (
            <div
              key={String(p.dataKey)}
              className="flex items-center gap-2 text-xs font-semibold text-dark-green"
            >
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: p.fill }} />
              <span className="tabular-nums">{formatFrDollars(p.value ?? 0)}</span>
            </div>
          ))}
          {positiveLines.length === 0 && declaredTotal > 0 ? (
            <span className="text-xs font-bold text-dark-green tabular-nums">
              {formatFrDollars(declaredTotal)}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}

function PayoutHistoryBarSkeleton() {
  const heightsPx = [48, 72, 36, 90, 55, 64, 40, 78];
  return (
    <div className="flex h-[280px] w-full flex-col justify-end gap-3 pb-2 pt-4">
      <div className="flex flex-1 items-end justify-between gap-2 px-1">
        {heightsPx.map((h, i) => (
          <Skeleton
            key={i}
            className="w-full max-w-[2.75rem] rounded-md bg-[#2a4d25]/12"
            style={{ height: h }}
          />
        ))}
      </div>
      <div className="flex justify-between gap-2 px-0">
        {heightsPx.map((_, i) => (
          <Skeleton key={i} className="h-3 max-w-[2.75rem] flex-1 rounded-md bg-[#2a4d25]/10" />
        ))}
      </div>
    </div>
  );
}

function HistoryChartError({
  message,
  onRetry,
  isRetrying,
}: {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  const detail = message.trim() || "Une erreur est survenue lors du chargement des données.";
  return (
    <div
      className="flex min-h-[280px] flex-col items-center justify-center gap-4 rounded-xl bg-pale-violet/50 px-6 py-10 text-center"
      role="alert"
      aria-live="polite"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-deep-violet text-white">
        <AlertCircle className="h-5 w-5" aria-hidden />
      </div>
      <div className="max-w-md space-y-1">
        <p className="text-sm font-black tracking-tight text-deep-violet">
          Impossible de charger l'historique des paiements
        </p>
        <p className="text-xs font-medium text-deep-violet">{detail}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="border-deep-violet font-bold text-deep-violet hover:bg-dark-green/5"
        onClick={onRetry}
        disabled={isRetrying}
      >
        <RefreshCw className={cn("mr-2 h-4 w-4", isRetrying && "animate-spin")} aria-hidden />
        Réessayer
      </Button>
    </div>
  );
}

function DistributionDonutSkeleton() {
  return (
    <div className="flex flex-col gap-6 py-4">
      <div className="flex justify-center">
        <Skeleton className="size-[180px] shrink-0 rounded-full bg-[#2a4d25]/10" />
      </div>
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-2.5 shrink-0 rounded-full bg-[#2a4d25]/12" />
            <Skeleton className="h-3 flex-1 rounded-md bg-[#2a4d25]/10" />
            <Skeleton className="h-4 w-16 shrink-0 rounded-md bg-[#2a4d25]/10" />
            <Skeleton className="h-4 w-9 shrink-0 rounded-md bg-[#2a4d25]/8" />
          </div>
        ))}
      </div>
    </div>
  );
}

function DistributionChartError({
  message,
  onRetry,
  isRetrying,
}: {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  const detail = message.trim() || "Une erreur est survenue lors du chargement des données.";
  return (
    <div
      className="flex min-h-[240px] h-full flex-col items-center justify-center gap-3 rounded-xl bg-pale-violet/50  px-5 py-8 text-center"
      role="alert"
      aria-live="polite"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-deep-violet text-white">
        <AlertCircle className="h-4 w-4" aria-hidden />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-black tracking-tight text-deep-violet">Répartition par compte</p>
        <p className="text-xs font-medium text-deep-violet">{detail}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="border-deep-violet font-bold text-deep-violet hover:bg-dark-green/5"
        onClick={onRetry}
        disabled={isRetrying}
      >
        <RefreshCw className={cn("mr-2 h-4 w-4", isRetrying && "animate-spin")} aria-hidden />
        Réessayer
      </Button>
    </div>
  );
}

export function PayoutHistorySection() {
  const [range, setRange] = useState<HistoRange>("2ans");
  const { data: historyPayload, isPending, isError, error, refetch, isFetching } = useGetHistory(range);
  const {
    data: distributionPayload,
    isPending: distributionPending,
    isError: distributionError,
    error: distributionErr,
    refetch: refetchDistribution,
    isFetching: distributionFetching,
  } = useGetDistributionInfo();

  const { rows: chartRows, accountsMeta } = useMemo(
    () => buildSeriesFromBuckets(historyPayload?.buckets),
    [historyPayload?.buckets],
  );

  const maxVal = useMemo(() => {
    let m = 0;
    for (const row of chartRows) {
      let sum = 0;
      for (const acc of accountsMeta) {
        sum += Number(row[acc.key] ?? 0);
      }
      if (sum > m) m = sum;
    }
    return Math.max(m, 100);
  }, [chartRows, accountsMeta]);

  const yTicks = useMemo(() => {
    const step = Math.ceil(maxVal / 4 / 100) * 100;
    return [0, step, step * 2, step * 3, step * 4];
  }, [maxVal]);

  const yDomain = [0, yTicks[yTicks.length - 1]];

  const yTickFormatter = (v: number) => {
    if (v >= 1000) return `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`;
    return String(v);
  };

  const loadingChart = isPending || (isFetching && chartRows.length === 0);
  const errorMessage = isError ? getErrorMessage(error) : "";
  const { totalUsd: totalDistributionUsd, rows: distributionRows } = useMemo(
    () => normalizeDistributionSlices(distributionPayload),
    [distributionPayload],
  );
  const loadingDistribution =
    distributionPending || (distributionFetching && distributionPayload === undefined);
  const distributionErrorMessage = distributionError ? getErrorMessage(distributionErr) : "";

  return (
    <div className="grid gap-4 lg:grid-cols-3 lg:items-stretch">
      <section className="flex flex-col rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_2px_16px_rgb(0,0,0,0.05)] lg:col-span-2 lg:p-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-dark-green">
              Historique des paiements par date
            </h3>
            
          </div>
          <div
            className="ml-auto flex shrink-0 items-center gap-1 rounded-xl bg-water-green p-1 sm:ml-0"
            role="tablist"
            aria-label="Période de l'historique"
          >
            {RANGES.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={range === key}
                onClick={() => setRange(key)}
                disabled={loadingChart && !isError}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-bold text-dark-green/80 transition-colors",
                  range === key
                    ? "bg-dark-green text-water-green shadow-sm"
                    : "hover:text-dark-green",
                  loadingChart && !isError && "cursor-wait opacity-70",
                )}
              >
                {RANGE_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        {isError ? (
          <HistoryChartError
            message={errorMessage}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        ) : loadingChart ? (
          <PayoutHistoryBarSkeleton />
        ) : chartRows.length === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center gap-2 rounded-xl  bg-water-green px-6 py-12 text-center">
            <p className="text-sm font-black tracking-tight text-dark-green">
              Aucune donnée pour cette période
            </p>
            <p className="max-w-sm text-xs font-medium text-dark-green/80">
              Les montants agrégés apparaîtront ici lorsque des versements auront lieu sur les intervalles sélectionnés.
            </p>
          </div>
        ) : (
          <>
            <div className="min-h-[280px] w-full flex-1">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={chartRows}
                  margin={{ top: 8, right: 8, left: 4, bottom: 0 }}
                  barGap={2}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8e8e8" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#1b3b1a", fontSize: 10, fontWeight: 600 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    domain={yDomain}
                    ticks={yTicks}
                    tick={{ fill: "#1b3b1a", fontSize: 10, fontWeight: 600, opacity: 0.6 }}
                    tickFormatter={yTickFormatter}
                    width={52}
                    tickMargin={6}
                  />
                  <Tooltip
                    content={<BarTooltipContent />}
                    cursor={{ fill: "rgba(42, 77, 37, 0.04)" }}
                  />
                  {accountsMeta.map((acc) => (
                    <Bar
                      key={acc.key}
                      dataKey={acc.key}
                      stackId="payout"
                      fill={acc.color}
                      radius={[3, 3, 0, 0]}
                      maxBarSize={28}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-6">
              {accountsMeta.map((acc) => (
                <div key={acc.key} className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: acc.color }}
                  />
                  <span className="text-xs font-semibold text-dark-green/80">{acc.key}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="flex flex-col rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_2px_16px_rgb(0,0,0,0.05)] lg:p-8">
        <div className="mb-2">
          <h3 className="text-lg font-bold tracking-tight text-dark-green">
            Répartition par compte
          </h3>
          <p className="text-xs font-medium text-dark-green/60">
            Montants approuvés uniquement
          </p>
        </div>

        {distributionError ? (
          <DistributionChartError
            message={distributionErrorMessage}
            onRetry={() => void refetchDistribution()}
            isRetrying={distributionFetching}
          />
        ) : loadingDistribution ? (
          <DistributionDonutSkeleton />
        ) : distributionRows.length === 0 && totalDistributionUsd <= 0 ? (
          <div className="flex min-h-[220px] h-full flex-col items-center justify-center gap-2 rounded-xl bg-water-green px-4 py-10 text-center">
            <p className="text-sm font-black tracking-tight text-dark-green">Aucun montant approuvé</p>
            <p className="max-w-[240px] text-xs font-medium text-dark-green/80">
              Les parts par compte apparaîtront lorsque vous aurez des versements approuvés à répartir.
            </p>
          </div>
        ) : distributionRows.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-xl bg-[#fafafa] px-4 py-10 text-center">
            <p className="text-xl font-black tracking-tight text-dark-green">
              {formatFrDollars(totalDistributionUsd)}
            </p>
            <p className="text-[10px] font-bold uppercase text-dark-green/50">Total approuvé</p>
            <p className="max-w-[240px] text-xs font-medium text-dark-green/80">
              La répartition par compte n'est pas encore disponible pour ce total.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-1 items-center justify-center py-4">
              <div className="relative h-[180px] w-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionRows}
                      innerRadius={58}
                      outerRadius={85}
                      startAngle={90}
                      endAngle={-270}
                      dataKey="value"
                      nameKey="name"
                      stroke="none"
                      paddingAngle={3}
                      cornerRadius={4}
                    >
                      {distributionRows.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<DonutTooltipContent />} wrapperStyle={{ zIndex: 50 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center">
                  <span className="text-center text-xl font-black leading-tight tracking-tighter text-dark-green sm:text-[22px]">
                    {formatFrDollars(totalDistributionUsd)}
                  </span>
                  <span className="text-[10px] font-bold uppercase text-dark-green/50">Total approuvé</span>
                </div>
              </div>
            </div>

            <div className="mt-auto flex flex-col gap-3 pt-4">
              {distributionRows.map((entry) => (
                <div key={entry.name} className="flex items-center gap-3">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="flex-1 text-xs font-semibold text-dark-green/80">{entry.name}</span>
                  <span className="text-sm font-black tracking-tight text-dark-green">
                    {formatFrDollars(entry.value)}
                  </span>
                  <span className="w-9 shrink-0 text-right text-xs font-bold text-dark-green/50">
                    {entry.percent}%
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
