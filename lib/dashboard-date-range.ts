import {
  startOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  format,
} from "date-fns";

const ISO_DAY = "yyyy-MM-dd";

/** Mirrors `DateRange` in `@/components/ui/date-filter` (kept here to avoid client-only imports). */
export type DashboardDateRangeMode = "" | "day" | "week" | "month" | "year" | "custom";

/** Monday as first day — aligned with ISO / common EU calendars. */
const WEEK_OPTS = { weekStartsOn: 1 as const };

export function formatDashboardApiDate(d: Date): string {
  return format(d, ISO_DAY);
}

export function presetRange(
  preset: Exclude<DashboardDateRangeMode, "custom">,
  anchor: Date,
): { fromDate?: string; toDate?: string } {
  const day = startOfDay(anchor);
  if (preset === "") {
    return {};
  }
  if (preset === "day") {
    const s = formatDashboardApiDate(day);
    return { fromDate: s, toDate: s };
  }
  if (preset === "week") {
    const from = startOfWeek(day, WEEK_OPTS);
    const to = endOfWeek(day, WEEK_OPTS);
    return { fromDate: formatDashboardApiDate(from), toDate: formatDashboardApiDate(to) };
  }
  if (preset === "year") {
    const from = startOfYear(day);
    const to = endOfYear(day);
    return { fromDate: formatDashboardApiDate(from), toDate: formatDashboardApiDate(to) };
  }
  const from = startOfMonth(day);
  const to = endOfMonth(day);
  return { fromDate: formatDashboardApiDate(from), toDate: formatDashboardApiDate(to) };
}

const ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function normalizeOrderedRange(from: string, to: string): { fromDate?: string; toDate?: string } {
  if (from <= to) return { fromDate: from, toDate: to };
  return { fromDate: to, toDate: from };
}

/**
 * Builds `fromDate` / `toDate` for `/api/dashboard/:accountId`.
 * Presets use the calendar period containing **today** (no picker).
 * Returns `null` when custom mode is selected but dates are not both valid ISO days.
 */
export function resolveDashboardQueryRange(input: {
  dateRange: DashboardDateRangeMode;
  customStartDate?: string;
  customEndDate?: string;
  /** Jour de référence des presets (défaut: aujourd'hui). En mode mock on passe
   *  la dernière date de trade pour que day/week/month tombent sur des périodes
   *  réellement peuplées. */
  anchorDate?: Date;
}): { fromDate?: string; toDate?: string } | null {
  const { dateRange, customStartDate = "", customEndDate = "", anchorDate } = input;

  if (dateRange === "custom") {
    const from = customStartDate.trim();
    const to = customEndDate.trim();
    if (!ISO_DAY_RE.test(from) || !ISO_DAY_RE.test(to)) return null;
    return normalizeOrderedRange(from, to);
  }

  return presetRange(dateRange, startOfDay(anchorDate ?? new Date()));
}
