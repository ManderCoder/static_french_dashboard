"use client";

import {
  memo,
  useMemo,
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
} from "react";
import { createPortal } from "react-dom";
import { format, parse, isValid } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar as RdrCalendar } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronDownIcon,
  SearchIcon,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { RecentTrade } from "@/types/dashboard";

type SortDirection = "asc" | "desc" | null;

interface ColumnDef {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  type: "dropdown" | "input" | "date";
  sortAccessor: (trade: RecentTrade) => string | number;
  filterAccessor: (trade: RecentTrade) => string;
  width?: string;
  widthPx: number;
}

const COLUMNS: ColumnDef[] = [
  { key: "compte", label: "COMPTE", type: "dropdown", sortAccessor: (t) => t.accountId, filterAccessor: (t) => t.accountId, width: "w-[130px]", widthPx: 130 },
  { key: "actif", label: "ACTIF", type: "input", sortAccessor: (t) => t.symbol, filterAccessor: (t) => t.symbol, width: "w-[80px]", widthPx: 80 },
  { key: "date", label: "DATE", type: "date", sortAccessor: (t) => t.entryDateUtc, filterAccessor: (t) => formatDate(t.entryTimeUtc), width: "w-[128px]", widthPx: 128 },
  { key: "heure", label: "HEURE", type: "input", sortAccessor: (t) => t.entryTimeUtc, filterAccessor: (t) => formatTime(t.entryTimeUtc), width: "w-[100px]", widthPx: 100 },
  { key: "qte", label: "QTÉ", align: "center", type: "input", sortAccessor: (t) => t.quantity, filterAccessor: (t) => String(t.quantity), width: "w-[60px]", widthPx: 60 },
  { key: "entry", label: "ENTRY", type: "input", sortAccessor: (t) => t.entryPrice, filterAccessor: (t) => t.entryPrice.toFixed(2), width: "w-[100px]", widthPx: 100 },
  { key: "exit", label: "EXIT", type: "input", sortAccessor: (t) => t.exitPrice, filterAccessor: (t) => t.exitPrice.toFixed(2), width: "w-[100px]", widthPx: 100 },
  { key: "ticks", label: "TICKS", align: "center", type: "input", sortAccessor: (t) => t.realizedPnlPoints, filterAccessor: (t) => String(t.realizedPnlPoints), width: "w-[70px]", widthPx: 70 },
  { key: "side", label: "SIDE", align: "center", type: "input", sortAccessor: (t) => t.side, filterAccessor: (t) => t.side, width: "w-[80px]", widthPx: 80 },
  { key: "pnl", label: "PNL", align: "right", type: "input", sortAccessor: (t) => t.realizedPnlUsd, filterAccessor: (t) => String(t.realizedPnlUsd), width: "w-[90px]", widthPx: 90 },
];

function toFrDateString(d: Date): string {
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatDate(dateStr: string): string {
  return toFrDateString(new Date(dateStr));
}

function parseFilterDateString(s: string): Date | undefined {
  const t = s.trim();
  if (!t) return undefined;
  const p = parse(t, "dd/MM/yyyy", new Date(), { locale: fr });
  return isValid(p) ? p : undefined;
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function SortIcon({ direction }: { direction: SortDirection }) {
  if (direction === "asc") return <ChevronUp className="size-3 text-deep-violet" />;
  if (direction === "desc") return <ChevronDown className="size-3 text-deep-violet" />;
  return <ChevronsUpDown className="size-3 text-deep-violet/30" />;
}

function AccountDropdown({ accounts, selected, onChange }: { accounts: string[]; selected: string; onChange: (val: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isAll = selected === "" || selected === "__all__";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className={cn(
          "flex items-center gap-1.5 rounded-md cursor-pointer border bg-deep-violet/5 border-deep-violet/15 px-2 py-1 text-[10px] font-semibold hover:bg-deep-violet/8 hover:border-deep-violet/30 transition-all w-full min-w-[90px]",
          open && "border-deep-violet/40 bg-deep-violet/8 ring-1 ring-deep-violet/15"
        )}
      >
        <span className="truncate flex-1 text-left text-deep-violet/60 font-bold tracking-wide uppercase">
          {isAll ? "— Tous" : selected}
        </span>
        <ChevronDownIcon className={cn("size-2.5 shrink-0 text-deep-violet/40 transition-transform duration-200", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1.5 w-max min-w-full rounded-xl border border-deep-violet/10 bg-white py-1.5 shadow-[0_8px_24px_rgba(81,0,62,0.10)] overflow-hidden">
          <button
            onClick={() => { onChange("__all__"); setOpen(false); }}
            className={cn(
              "flex items-center cursor-pointer gap-2 w-full px-3 py-1.5 text-left text-[11px] hover:bg-pale-violet transition-colors",
              isAll ? "font-bold text-deep-violet bg-lavender/40" : "text-deep-violet/50"
            )}
          >
            Tous les comptes
          </button>
          {accounts.map((acc) => (
            <button
              key={acc}
              onClick={() => { onChange(acc); setOpen(false); }}
              className={cn(
                "flex items-center cursor-pointer gap-2 w-full px-3 py-1.5 text-left text-[11px] hover:bg-pale-violet transition-colors",
                selected === acc ? "font-bold text-deep-violet bg-lavender/40" : "text-deep-violet/70"
              )}
            >
              {acc}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DateColumnFilter({
  value,
  onChange,
  alignClass,
  active,
}: {
  value: string;
  onChange: (v: string) => void;
  alignClass?: string;
  active: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [fixedPos, setFixedPos] = useState({ top: 0, left: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const parsedDate = useMemo(() => parseFilterDateString(value), [value]);

  const updatePosition = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const margin = 8;
    const popEl = popoverRef.current;
    const popH = popEl?.getBoundingClientRect().height ?? 320;
    const spaceBelow = window.innerHeight - r.bottom - margin;
    const spaceAbove = r.top - margin;
    const openAbove = popH > spaceBelow && spaceAbove > spaceBelow;
    const top = openAbove ? r.top - popH - 4 : r.bottom + 4;
    const width = 300;
    const left = Math.max(margin, Math.min(r.left, window.innerWidth - width - margin));
    const maxTop = window.innerHeight - popH - margin;
    setFixedPos({ top: Math.max(margin, Math.min(top, maxTop)), left });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const id = requestAnimationFrame(() => updatePosition());
    return () => cancelAnimationFrame(id);
  }, [open, value, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const popEl = popoverRef.current;
    const ro = popEl ? new ResizeObserver(() => updatePosition()) : null;
    if (popEl && ro) ro.observe(popEl);
    const onReposition = () => updatePosition();
    window.addEventListener("scroll", onReposition, true);
    window.addEventListener("resize", onReposition);
    return () => {
      if (ro && popEl) ro.unobserve(popEl);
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

  const navigatorRenderer = (
    focusedDate: Date,
    changeShownDate: (
      v: string | number | Date,
      mode?: "set" | "monthOffset" | "setYear" | "setMonth"
    ) => void
  ) => (
    <div className="flex w-full items-center px-3 py-2">
      <button
        type="button"
        aria-label="Mois précédent"
        onClick={(e) => {
          e.stopPropagation();
          changeShownDate(-1, "monthOffset");
        }}
        className="shrink-0 rounded-lg p-1 text-deep-violet transition-colors hover:bg-deep-violet/10"
      >
        <ChevronLeft className="size-4" />
      </button>
      <span className="min-w-0 flex-1 text-center text-xs font-extrabold capitalize text-deep-violet">
        {format(focusedDate, "MMMM yyyy", { locale: fr })}
      </span>
      <button
        type="button"
        aria-label="Mois suivant"
        onClick={(e) => {
          e.stopPropagation();
          changeShownDate(1, "monthOffset");
        }}
        className="shrink-0 rounded-lg p-1 text-deep-violet transition-colors hover:bg-deep-violet/10"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );

  const popover =
    open &&
    typeof document !== "undefined" &&
    createPortal(
      <div
        ref={popoverRef}
        className="fixed z-[9999] w-max max-h-[min(75dvh,calc(100dvh-16px))] overflow-x-hidden overflow-y-auto rounded-xl border border-deep-violet/15 bg-white shadow-[0_8px_24px_rgba(81,0,62,0.12)]"
        style={{ top: fixedPos.top, left: fixedPos.left }}
      >
        <RdrCalendar
          date={parsedDate}
          onChange={(d: Date) => {
            onChange(toFrDateString(d));
            setOpen(false);
          }}
          locale={fr}
          months={1}
          direction="horizontal"
          showDateDisplay={false}
          showMonthAndYearPickers={false}
          navigatorRenderer={navigatorRenderer}
          rangeColors={["var(--color-deep-violet)"]}
          color="var(--color-deep-violet)"
        />
      </div>,
      document.body
    );

  return (
    <>
      <div
        ref={wrapRef}
        className={cn(
          "relative w-full min-w-0 rounded-md border border-deep-violet/12 bg-white transition-all",
          "focus-within:border-deep-violet/30 focus-within:bg-pale-violet/30 focus-within:ring-1 focus-within:ring-deep-violet/10",
          active && "border-deep-violet/30 bg-pale-violet/40",
          open && "border-deep-violet/30 bg-pale-violet/40 ring-1 ring-deep-violet/10"
        )}
      >
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="jj/mm/aaaa"
          className={cn(
            "w-full min-w-0 rounded-md border-0 bg-transparent py-1 pl-1.5 pr-7 text-[10px] font-medium text-deep-violet/70 placeholder:text-deep-violet/25",
            "focus:outline-none focus:ring-0",
            active && "text-deep-violet",
            alignClass
          )}
        />
        <button
          type="button"
          aria-label="Ouvrir le calendrier"
          aria-expanded={open}
          onClick={() => {
            setOpen((o) => !o);
            queueMicrotask(updatePosition);
          }}
          className={cn(
            "absolute right-0.5 top-1/2 z-[1] -translate-y-1/2 flex size-6 cursor-pointer items-center justify-center rounded text-deep-violet/45 transition-colors",
            "hover:bg-deep-violet/8 hover:text-deep-violet",
            open && "text-deep-violet"
          )}
        >
          <CalendarDays className="size-3.5" />
        </button>
      </div>
      {popover}
    </>
  );
}

function SymbolBadge({ symbol }: { symbol: string }) {
  const isNQ = symbol.includes("NQ");
  const isES = symbol.includes("ES");
  const isMNQ = symbol.includes("MNQ");
  return (
    <span className={cn(
      "inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-black tracking-wider",
      isNQ && !isMNQ && "bg-deep-violet/10 text-deep-violet",
      isMNQ && "bg-lavender/50 text-deep-violet",
      isES && "bg-deep-violet/10 text-deep-violet",
      !isNQ && !isES && "bg-deep-violet/6 text-deep-violet/70"
    )}>
      {symbol}
    </span>
  );
}

function SideBadge({ side }: { side: string }) {
  return (
    <span className="text-[11px] font-semibold tracking-wide text-deep-violet/70 uppercase">
      {side}
    </span>
  );
}

function PnlBadge({ value }: { value: number }) {
  const isPositive = value >= 0;
  return (
    <span className={cn(
      "inline-flex items-center justify-end rounded-lg px-2.5 py-0.5 text-[11px] font-black tabular-nums",
      isPositive ? "text-deep-violet bg-lavender" : "bg-deep-violet text-lavender"
    )}>
      {isPositive ? `+${value} $` : `${value} $`}
    </span>
  );
}

function TradesTableSkeleton() {
  return (
    <div className="mt-3 flex flex-col bg-white rounded-3xl p-4 shadow-[0_4px_24px_rgba(81,0,62,0.10)] gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-7 w-40 bg-[#2a4d25]/10" />
          <Skeleton className="h-5 w-16 rounded-full bg-[#2a4d25]/8" />
        </div>
      </div>
      <div className="w-full overflow-hidden rounded-2xl border border-deep-violet/8 shadow-[0_4px_24px_rgba(81,0,62,0.05)]">
        <div className="w-full overflow-x-auto">
          <table className="min-w-[960px] w-full table-fixed border-collapse text-left text-sm">
            <colgroup>
              {COLUMNS.map((col) => (
                <col key={col.key} style={{ width: `${col.widthPx}px` }} />
              ))}
            </colgroup>
            <thead className="bg-white shadow-[0_1px_0_0_rgba(81,0,62,0.08)]">
              <tr className="bg-white border-b border-deep-violet/8">
                {COLUMNS.map((col) => (
                  <th key={col.key} className="border-r border-deep-violet/5 px-3 py-3 last:border-r-0">
                    <div className={cn("flex items-center", col.align === "right" ? "justify-end" : col.align === "center" ? "justify-center" : "justify-start")}>
                      <Skeleton className="h-3 w-16 bg-[#2a4d25]/10" />
                    </div>
                  </th>
                ))}
              </tr>
              <tr className="bg-white border-b border-deep-violet/10">
                {COLUMNS.map((col) => (
                  <th key={`filter-${col.key}`} className="border-r border-deep-violet/5 px-2 py-2 last:border-r-0">
                    <Skeleton className="h-6 w-full rounded-md bg-[#2a4d25]/5" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white">
              {Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className={cn(
                  "border-b border-deep-violet/5 last:border-b-0",
                  i % 2 === 0 ? "bg-white" : "bg-deep-violet/[0.015]"
                )}>
                  {COLUMNS.map((col) => (
                    <td key={col.key} className="border-r border-deep-violet/5 px-3 py-3 last:border-r-0">
                      <div className={cn("flex items-center", col.align === "right" ? "justify-end" : col.align === "center" ? "justify-center" : "justify-start")}>
                        <Skeleton className={cn("bg-[#2a4d25]/8", 
                          col.key === 'compte' ? 'h-3 w-20' :
                          col.key === 'actif' ? 'h-4 w-12 rounded-md bg-[#2a4d25]/10' :
                          col.key === 'qte' ? 'h-6 w-6 rounded-full' :
                          col.key === 'ticks' ? 'h-3 w-8' :
                          col.key === 'side' ? 'h-3 w-10' :
                          col.key === 'pnl' ? 'h-5 w-16 rounded-lg bg-[#2a4d25]/10' : 'h-3 w-14'
                        )} />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export interface AccountOption {
  id: string;
  label: string;
}

export interface TradesTableProps {
  trades?: RecentTrade[];
  accounts?: AccountOption[];
  isLoading: boolean;
}

export const TradesTable = memo(function TradesTable({ trades, accounts, isLoading }: TradesTableProps) {
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [accountFilter, setAccountFilter] = useState("__all__");

  const allTrades = trades ?? [];

  const accountList = useMemo(() => {
    if (accounts && accounts.length > 0) return accounts.map((a) => a.id);
    const ids = new Set(allTrades.map((t) => t.accountId));
    return Array.from(ids).sort();
  }, [accounts, allTrades]);

  const handleSort = useCallback((columnKey: string) => {
    setSortColumn((prev) => {
      if (prev === columnKey) {
        setSortDirection((d) => {
          if (d === null) return "asc";
          if (d === "asc") return "desc";
          return null;
        });
        return columnKey;
      }
      setSortDirection("asc");
      return columnKey;
    });
  }, []);

  const setFilter = useCallback((key: string, value: string) => {
    setColumnFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const filteredAndSortedTrades = useMemo(() => {
    let result = allTrades;

    if (accountFilter && accountFilter !== "__all__") {
      result = result.filter((t) => t.accountId === accountFilter);
    }

    for (const col of COLUMNS) {
      const filterVal = columnFilters[col.key]?.trim().toLowerCase();
      if (filterVal) {
        result = result.filter((t) => col.filterAccessor(t).toLowerCase().includes(filterVal));
      }
    }

    if (sortColumn && sortDirection) {
      const col = COLUMNS.find((c) => c.key === sortColumn);
      if (col) {
        result = [...result].sort((a, b) => {
          const aVal = col.sortAccessor(a);
          const bVal = col.sortAccessor(b);
          const cmp = typeof aVal === "number" && typeof bVal === "number"
            ? aVal - bVal
            : String(aVal).localeCompare(String(bVal));
          return sortDirection === "asc" ? cmp : -cmp;
        });
      }
    }

    return result;
  }, [allTrades, columnFilters, sortColumn, sortDirection, accountFilter]);

  const hasActiveFilters =
    (accountFilter !== "__all__" && accountFilter !== "") ||
    Object.values(columnFilters).some((v) => v.trim() !== "");

  const clearAllFilters = useCallback(() => {
    setColumnFilters({});
    setAccountFilter("__all__");
  }, []);

  if (isLoading) return <TradesTableSkeleton />;

  return (
    <div className="mt-3 flex flex-col bg-white rounded-3xl p-4  shadow-[0_4px_24px_rgba(81,0,62,0.10)] gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h3 className="text-xl font-black tracking-tight text-deep-violet sm:text-[22px]">
            Liste des trades
          </h3>
          <span className="rounded-full px-2.5 py-0.5 text-[11px] text-deep-violet font-bold tabular-nums bg-pale-violet">
            {filteredAndSortedTrades.length}
            <span> / {allTrades.length}</span>
          </span>
        </div>

        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1.5 rounded-lg cursor-pointer border border-deep-violet/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-deep-violet/50 shadow-sm hover:bg-pale-violet hover:text-deep-violet hover:border-deep-violet/25 transition-all"
          >
            <span className="text-[10px]">✕</span>
            Effacer filtres
          </button>
        )}
      </div>

      <div className="w-full max-h-[310px] overflow-auto rounded-2xl border border-deep-violet/8 shadow-[0_4px_24px_rgba(81,0,62,0.05)]">
        <table className="min-w-[960px] w-full table-fixed border-collapse text-left text-sm">
            <colgroup>
              {COLUMNS.map((col) => (
                <col key={col.key} style={{ width: `${col.widthPx}px` }} />
              ))}
            </colgroup>
            <thead className="sticky top-0 z-20 bg-white shadow-[0_1px_0_0_rgba(81,0,62,0.08)]">
              <tr className="bg-white border-b border-deep-violet/8">
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    className={cn("border-r border-deep-violet/5 px-3 pt-3 pb-1.5 last:border-r-0", col.width)}
                  >
                    <button
                      onClick={() => handleSort(col.key)}
                      className={cn(
                        "flex items-center gap-1 group w-full",
                        col.align === "right" && "justify-end",
                        col.align === "center" && "justify-center"
                      )}
                    >
                      <span className="text-[10px] font-black uppercase tracking-widest text-deep-violet transition-colors">
                        {col.label}
                      </span>
                      <SortIcon direction={sortColumn === col.key ? sortDirection : null} />
                    </button>
                  </th>
                ))}
              </tr>

              <tr className="bg-white border-b border-deep-violet/10">
                {COLUMNS.map((col) => (
                  <th
                    key={`filter-${col.key}`}
                    className={cn("border-r border-deep-violet px-2 pt-1 pb-2.5 last:border-r-0", col.width)}
                  >
                    {col.type === "dropdown" ? (
                      <AccountDropdown accounts={accountList} selected={accountFilter} onChange={setAccountFilter} />
                    ) : col.type === "date" ? (
                      <DateColumnFilter
                        value={columnFilters[col.key] ?? ""}
                        onChange={(v) => setFilter(col.key, v)}
                        active={Boolean(columnFilters[col.key]?.trim())}
                        alignClass={cn(col.align === "center" && "text-center", col.align === "right" && "text-right")}
                      />
                    ) : (
                      <input
                        type="text"
                        value={columnFilters[col.key] ?? ""}
                        onChange={(e) => setFilter(col.key, e.target.value)}
                        placeholder="—"
                        className={cn(
                          "w-full rounded-md border border-deep-violet/12 bg-white px-2 py-1 text-[10px] font-medium text-deep-violet/70 placeholder:text-deep-violet/20",
                          "focus:border-deep-violet/30 focus:bg-pale-violet/30 focus:outline-none focus:ring-1 focus:ring-deep-violet/10 transition-all",
                          columnFilters[col.key] && "bg-pale-violet/40 border-deep-violet/30 text-deep-violet",
                          col.align === "center" && "text-center",
                          col.align === "right" && "text-right"
                        )}
                      />
                    )}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {filteredAndSortedTrades.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <SearchIcon className="size-6 text-deep-violet/30" />
                      <p className="text-sm font-semibold text-deep-violet/40">Aucun trade trouvé</p>
                      {hasActiveFilters && (
                        <button
                          onClick={clearAllFilters}
                          className="text-xs font-semibold cursor-pointer text-deep-violet/60 underline underline-offset-2 hover:text-deep-violet transition-colors"
                        >
                          Effacer les filtres
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredAndSortedTrades.map((trade, index) => (
                  <tr
                    key={`${trade.accountId}-${trade.entryTimeUtc}-${index}`}
                    className={cn(
                      "border-b border-deep-violet/5 last:border-b-0 transition-colors duration-100 hover:bg-pale-violet/30",
                      index % 2 === 0 ? "bg-white" : "bg-deep-violet/[0.015]"
                    )}
                  >
                    <td className="border-r border-deep-violet/5 px-3 py-3 last:border-r-0">
                      <span className="text-[11px] font-semibold text-deep-violet/50 tabular-nums truncate max-w-[90px]">
                        {trade.accountId}
                      </span>
                    </td>
                    <td className="border-r border-deep-violet/5 px-3 py-3 last:border-r-0">
                      <SymbolBadge symbol={trade.symbol} />
                    </td>
                    <td className="border-r border-deep-violet/5 px-3 py-3 text-[11px] font-bold text-deep-violet/80 tabular-nums last:border-r-0">
                      {formatDate(trade.entryTimeUtc)}
                    </td>
                    <td className="border-r border-deep-violet/5 px-3 py-3 text-[11px] font-semibold text-deep-violet/70 tabular-nums last:border-r-0">
                      {formatTime(trade.entryTimeUtc)}
                    </td>
                    <td className="border-r border-deep-violet/5 px-3 py-3 text-center last:border-r-0">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-deep-violet/80">
                        {trade.quantity}
                      </span>
                    </td>
                    <td className="border-r border-deep-violet/5 px-3 py-3 text-[11px] font-semibold text-deep-violet/70 tabular-nums last:border-r-0">
                      {trade.entryPrice.toFixed(2)}
                    </td>
                    <td className="border-r border-deep-violet/5 px-3 py-3 text-[11px] font-semibold text-deep-violet/70 tabular-nums last:border-r-0">
                      {trade.exitPrice.toFixed(2)}
                    </td>
                    <td className="border-r border-deep-violet/5 px-3 py-3 text-center last:border-r-0">
                      <span className={cn(
                        "text-[11px] font-bold tabular-nums text-deep-violet/70",
                      )}>
                        {trade.realizedPnlPoints > 0 ? `+${trade.realizedPnlPoints}` : trade.realizedPnlPoints}
                      </span>
                    </td>
                    <td className="border-r border-deep-violet/5 px-3 py-3 text-center last:border-r-0">
                      <SideBadge side={trade.side} />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <PnlBadge value={trade.realizedPnlUsd} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
      </div>
    </div>
  );
});
