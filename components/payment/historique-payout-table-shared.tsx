"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { format, addMonths } from "date-fns";
import { fr } from "date-fns/locale";
import {
  DateRange as DateRangeCalendar,
  type Range,
  type RangeKeyDict,
} from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";
import type { PayoutRequestItem } from "@/types/payout";

export const PAGE_SIZE = 6;

export const STATUS_FILTER_OPTIONS = [
  { value: "", label: "— Tous" },
  { value: "Approved", label: "Approuvé" },
  { value: "Rejected", label: "Rejeté" },
] as const;

export function parseOptionalFloat(raw: string): number | undefined {
  const t = raw.trim().replace(",", ".");
  if (!t) return undefined;
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : undefined;
}

export function getErrorMessage(err: unknown): string {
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

function statutBadgeClasses(status: string): { label: string; className: string } {
  const n = status.toLowerCase();
  if (n === "pending" || n.includes("pending")) {
    return {
      label: "En attente",
      className: "bg-transparent text-dark-green ring-1 ring-dark-green/15",
    };
  }
  if (n === "rejected" || n.includes("reject") || n.includes("refus")) {
    return { label: "Rejeté", className: "bg-[#fff3b0] text-[#825800]" };
  }
  if (
    n === "approved" ||
    n.includes("approv") ||
    n.includes("complete") ||
    n.includes("paid")
  ) {
    return { label: "Approuvé", className: "bg-pale-violet text-deep-violet" };
  }
  return {
    label: status,
    className: "bg-pale-violet text-deep-violet",
  };
}

function StatutBadge({ status }: { status: string }) {
  const { label, className } = statutBadgeClasses(status);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold",
        className,
      )}
    >
      {label}
    </span>
  );
}

function DonutProgress({ percent }: { percent: number }) {
  const size = 22;
  const stroke = 3;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, percent)) / 100) * c;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="shrink-0"
      aria-hidden
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="#f3d9ec"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="#3d0f5c"
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

export const filterFieldBase =
  "h-8 w-full rounded-md border border-[#f3d9ec] bg-white px-3 text-xs font-semibold text-dark-green outline-none transition-colors focus:border-[#c98bbd] focus:ring-2 focus:ring-[#f3d9ec]";

function parseYmdToLocalDate(ymd: string): Date | undefined {
  const t = ymd.trim();
  if (!t) return undefined;
  const parts = t.split("-").map(Number);
  const y = parts[0];
  const m = parts[1];
  const d = parts[2];
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

export function HistoriqueDateRangePicker({
  fromDate,
  toDate,
  onApply,
  onClear,
}: {
  fromDate: string;
  toDate: string;
  onApply: (from: string, to: string) => void;
  onClear: () => void;
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [fixedPos, setFixedPos] = useState({ top: 0, left: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const rangeFromProps = useMemo((): Range => {
    const s = parseYmdToLocalDate(fromDate);
    const e = parseYmdToLocalDate(toDate);
    const fallback = new Date();
    return {
      startDate: s ?? e ?? fallback,
      endDate: e ?? s ?? fallback,
      key: "selection",
    };
  }, [fromDate, toDate]);

  const [selection, setSelection] = useState<Range>(rangeFromProps);

  useEffect(() => {
    setSelection(rangeFromProps);
  }, [rangeFromProps]);

  const updatePosition = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const margin = 8;
    const popEl = popoverRef.current;
    const popH = popEl?.getBoundingClientRect().height ?? 380;
    const popW = popEl?.getBoundingClientRect().width ?? (isMobile ? 320 : 640);
    const spaceBelow = window.innerHeight - r.bottom - margin;
    const spaceAbove = r.top - margin;
    const openAbove = popH > spaceBelow && spaceAbove > spaceBelow;
    const top = openAbove ? r.top - popH - 4 : r.bottom + 4;
    const left = Math.max(margin, Math.min(r.left, window.innerWidth - popW - margin));
    const maxTop = window.innerHeight - popH - margin;
    setFixedPos({ top: Math.max(margin, Math.min(top, maxTop)), left });
  }, [isMobile]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const id = requestAnimationFrame(() => updatePosition());
    return () => cancelAnimationFrame(id);
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const el = popoverRef.current;
    const ro = el ? new ResizeObserver(() => updatePosition()) : null;
    if (el && ro) ro.observe(el);
    const onReposition = () => updatePosition();
    window.addEventListener("scroll", onReposition, true);
    window.addEventListener("resize", onReposition);
    return () => {
      if (el && ro) ro.unobserve(el);
      ro?.disconnect();
      window.removeEventListener("scroll", onReposition, true);
      window.removeEventListener("resize", onReposition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: MouseEvent) {
      const t = e.target as Node;
      if (wrapRef.current?.contains(t)) return;
      if (popoverRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  const handleSelect = (ranges: RangeKeyDict) => {
    const range = ranges.selection;
    if (range?.startDate && range?.endDate) setSelection(range);
  };

  const label = useMemo(() => {
    if (!fromDate && !toDate) return "Plage de dates";
    const s = parseYmdToLocalDate(fromDate);
    const e = parseYmdToLocalDate(toDate);
    if (s && e) {
      return `${format(s, "dd/MM/yyyy", { locale: fr })} – ${format(e, "dd/MM/yyyy", { locale: fr })}`;
    }
    if (s) return `${format(s, "dd/MM/yyyy", { locale: fr })} – …`;
    return "Plage de dates";
  }, [fromDate, toDate]);

  const navigatorRenderer = (
    focusedDate: Date,
    changeShownDate: (
      v: string | number | Date,
      mode?: "set" | "monthOffset" | "setYear" | "setMonth",
    ) => void,
  ) => {
    const month1 = format(focusedDate, "MMMM yyyy", { locale: fr });
    const month2 = format(addMonths(focusedDate, 1), "MMMM yyyy", { locale: fr });
    return (
      <div className="flex w-full items-center px-3 py-3">
        <button
          type="button"
          aria-label="Mois précédent"
          onClick={(e) => {
            e.stopPropagation();
            changeShownDate(-1, "monthOffset");
          }}
          className="shrink-0 rounded-lg p-1 text-dark-green transition-colors hover:bg-gray-100"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex min-w-0 flex-1">
          <div className="flex flex-1 justify-center">
            <span className="text-sm font-extrabold capitalize text-deep-violet">{month1}</span>
          </div>
          {!isMobile && (
            <div className="flex flex-1 justify-center">
              <span className="text-sm font-extrabold capitalize text-deep-violet">{month2}</span>
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label="Mois suivant"
          onClick={(e) => {
            e.stopPropagation();
            changeShownDate(1, "monthOffset");
          }}
          className="shrink-0 rounded-lg p-1 text-dark-green transition-colors hover:bg-gray-100"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    );
  };

  const apply = () => {
    const s = selection.startDate;
    const e = selection.endDate;
    if (!s || !e) return;
    let start = format(s, "yyyy-MM-dd");
    let end = format(e, "yyyy-MM-dd");
    if (start > end) [start, end] = [end, start];
    onApply(start, end);
    setOpen(false);
  };

  const clear = () => {
    onClear();
    setOpen(false);
  };

  const popover =
    open &&
    typeof document !== "undefined" &&
    createPortal(
      <div
        ref={popoverRef}
        className="fixed z-[9999] max-h-[min(85dvh,calc(100dvh-16px))] overflow-x-hidden overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl"
        style={{ top: fixedPos.top, left: fixedPos.left }}
      >
        <DateRangeCalendar
          ranges={[selection]}
          onChange={handleSelect}
          months={isMobile ? 1 : 2}
          direction="horizontal"
          locale={fr}
          rangeColors={["var(--color-deep-violet)"]}
          showPreview={true}
          navigatorRenderer={navigatorRenderer}
          showMonthAndYearPickers={false}
          showDateDisplay={false}
        />
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 px-3 py-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="font-semibold text-dark-green/70"
            onClick={clear}
          >
            Effacer
          </Button>
          <Button
            type="button"
            size="sm"
            className="bg-deep-violet font-bold text-white hover:bg-deep-violet/90"
            onClick={apply}
          >
            Appliquer
          </Button>
        </div>
      </div>,
      document.body,
    );

  return (
    <>
      <div ref={wrapRef} className="relative min-w-[200px]">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={cn(
            filterFieldBase,
            "inline-flex h-8 min-h-8 w-full cursor-pointer items-center gap-2 text-left",
          )}
          aria-expanded={open}
          aria-haspopup="dialog"
        >
          <Calendar className="h-3.5 w-3.5 shrink-0 text-dark-green/60" aria-hidden />
          <span className="truncate">{label}</span>
        </button>
      </div>
      {popover}
    </>
  );
}

export function HistoriqueTableSkeleton() {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[900px] border-collapse text-left text-sm">
        <thead>
          <tr className="bg-pale-violet">
            {[0, 1, 2, 3, 4].map((i) => (
              <th key={i} className="px-6 py-3">
                <Skeleton className="h-3 w-24 rounded-md bg-deep-violet/15" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }).map((_, r) => (
            <tr key={r} className="border-b border-gray-100/80">
              {Array.from({ length: 5 }).map((__, c) => (
                <td key={c} className="px-6 py-4">
                  <Skeleton className="h-4 w-full max-w-[140px] rounded-md bg-dark-green/10" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function HistoriqueTableLoadError({
  title,
  message,
  onRetry,
  isRetrying,
}: {
  title: string;
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 rounded-xl  bg-pale-violet/50 px-6 py-10 text-center"
      role="alert"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-deep-violet text-white">
        <AlertCircle className="h-5 w-5" aria-hidden />
      </div>
      <div className="max-w-md space-y-1">
        <p className="text-sm font-black tracking-tight text-deep-violet">{title}</p>
        <p className="text-xs font-medium text-deep-violet">{message}</p>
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

function formatRequestedAt(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function RequestRow({ row }: { row: PayoutRequestItem }) {
  const pct = row.retirablePercent;
  const donutPct = Math.min(100, Math.max(0, pct));
  const montantUsd = row.netAmountUsd ?? row.amountUsd;

  return (
    <tr className="border-b border-gray-100/80 transition-all duration-500 last:border-0 hover:bg-[#F9FAF8] hover:shadow-md">
      <td className="px-6 py-4 text-sm font-semibold text-dark-green">
        {formatRequestedAt(row.requestedAtUtc)}
      </td>
      <td className="px-6 py-4 text-sm font-semibold tracking-tight text-dark-green">
        {row.rithmicAccountId}
      </td>
      <td className="px-6 py-4 text-sm font-semibold tracking-tight text-dark-green">
        {montantUsd.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}{" "}
        $
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <DonutProgress percent={donutPct} />
          <span className="text-sm font-black text-dark-green">
            {pct.toLocaleString("en-US", {
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            })}
            %
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        <StatutBadge status={row.status} />
      </td>
    </tr>
  );
}
