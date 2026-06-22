"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePaymentHistory } from "@/hooks/profile/usePaymentHistory";
import type { PaymentHistoryItem } from "@/types/profile";
import { safeExternalUrl } from "@/lib/safe-url";
import {
  filterFieldBase,
  parseOptionalFloat,
  getErrorMessage,
  HistoriqueDateRangePicker,
  HistoriqueTableLoadError,
} from "./historique-payout-table-shared";

const PAGE_SIZE = 10;

/** Values match API `status` filter (query param). */
const PAYMENT_HISTORY_STATUS_FILTER_OPTIONS = [
  { value: "", label: "— Tous" },
  { value: "Pending", label: "En attente" },
  { value: "CheckoutSent", label: "Paiement envoyé" },
  { value: "CheckoutSuccess", label: "Paiement réussi" },
  { value: "Paid", label: "Payé" },
  { value: "Provisioning", label: "Provisionnement" },
  { value: "Completed", label: "Terminé" },
  { value: "Failed", label: "Échoué" },
] as const;

/** Values match API `kind` filter (payment type). */
const PAYMENT_HISTORY_KIND_FILTER_OPTIONS = [
  { value: "", label: "— Tous" },
  { value: "Plan", label: "Plan" },
  { value: "Lvl2", label: "Lvl2" },
  { value: "Other", label: "Autre" },
] as const;

function formatPaymentDate(iso: string | null | undefined): string {
  if (!iso) return "—";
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

function formatAmountEur(units: number): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(units);
  } catch {
    return `${units.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} €`;
  }
}

const badgeBase =
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold";

function PaymentStatusBadge({ status }: { status: string }) {
  const n = status.trim().toLowerCase();

  /** Pending + checkout sent → single “pending” bucket for users */
  if (n === "pending" || n === "checkoutsent") {
    return (
      <span
        className={`${badgeBase} bg-transparent text-dark-green ring-1 ring-dark-green/15`}
      >
        En attente
      </span>
    );
  }

  /** Successful payment pipeline → single “completed” bucket */
  if (
    n === "checkoutsuccess" ||
    n === "paid" ||
    n === "provisioning" ||
    n === "completed"
  ) {
    return (
      <span className={`${badgeBase} bg-neon-green text-dark-green`}>
        Terminé
      </span>
    );
  }

  if (n === "failed") {
    return (
      <span className={`${badgeBase} bg-[#fff3b0] text-[#825800]`}>
        Échoué
      </span>
    );
  }

  // Legacy / transitional API values
  if (n === "approved") {
    return (
      <span className={`${badgeBase} bg-pale-violet text-deep-violet`}>
        Approuvé
      </span>
    );
  }
  if (n === "rejected") {
    return (
      <span className={`${badgeBase} bg-[#fff3b0] text-[#825800]`}>
        Rejeté
      </span>
    );
  }
  if (n === "cancelled" || n === "canceled") {
    return (
      <span className={`${badgeBase} bg-gray-100 text-dark-green/70`}>
        Annulé
      </span>
    );
  }

  return (
    <span className={`${badgeBase} bg-pale-violet text-deep-violet`}>
      {status.trim() || "—"}
    </span>
  );
}

function PaymentHistoryTableSkeleton() {
  const colCount = 7;
  return (
    <div className="w-full overflow-x-auto px-6 pb-6">
      <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
        <thead>
          <tr className="bg-pale-violet">
            {Array.from({ length: colCount }).map((_, i) => (
              <th key={i} className="px-6 py-3">
                <Skeleton className="h-3 w-24 rounded-md bg-deep-violet/15" />
              </th>
            ))}
          </tr>
          <tr className="border-b border-gray-100 bg-white">
            {Array.from({ length: colCount }).map((_, i) => (
              <td key={i} className="px-6 py-3 align-top">
                <Skeleton className="h-8 w-full rounded-md bg-dark-green/10" />
              </td>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 5 }).map((_, r) => (
            <tr key={r} className="border-b border-gray-100/80">
              {Array.from({ length: colCount }).map((__, c) => (
                <td key={c} className="px-6 py-4">
                  <Skeleton className="h-4 w-full max-w-[160px] rounded-md bg-dark-green/10" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PaymentRow({ row }: { row: PaymentHistoryItem }) {
  const accountLabel =
    row.rithmicAccountId?.trim() ||
    row.tradingAccountId?.trim() ||
    "—";

  const invoiceHref = safeExternalUrl(row.invoiceUrl);

  return (
    <tr className="border-b border-gray-100/80 transition-all duration-200 last:border-0 hover:bg-[#F9FAF8] hover:shadow-sm">
      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-dark-green">
        {formatPaymentDate(row.paidAtUtc ?? row.createdAtUtc)}
      </td>
      <td className="min-w-[200px] px-6 py-4">
        <div className="text-sm font-semibold leading-snug text-dark-green">{row.label}</div>
        
      </td>
      <td className="px-6 py-4 text-sm font-semibold text-dark-green">{row.kind}</td>
      <td className="px-6 py-4 font-bold tabular-nums text-sm text-dark-green">
        {formatAmountEur(row.amountUnits)}
      </td>
      <td className="px-6 py-4 font-mono text-xs font-semibold tracking-tight text-dark-green">
        {accountLabel}
      </td>
      <td className="px-6 py-4">
        <PaymentStatusBadge status={row.status} />
      </td>
      <td className="px-6 py-4">
        {invoiceHref ? (
          <Button
            variant="outline"
            size="xs"
            className="border-dark-green/20 font-semibold text-dark-green"
            asChild
          >
            <a
              href={invoiceHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex"
            >
              Voir la facture
            </a>
          </Button>
        ) : (
          <span className="text-xs font-medium text-dark-green/35">—</span>
        )}
      </td>
    </tr>
  );
}

export function HistoriquePaiements() {
  const [page, setPage] = useState(1);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [planCode, setPlanCode] = useState("");
  const [kind, setKind] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [status, setStatus] = useState("");

  const queryParams = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      ...(planCode.trim() ? { planCode: planCode.trim() } : {}),
      ...(kind.trim() ? { kind: kind.trim() } : {}),
      ...(status.trim() ? { status: status.trim() } : {}),
      ...(fromDate.trim() ? { fromDate: fromDate.trim() } : {}),
      ...(toDate.trim() ? { toDate: toDate.trim() } : {}),
      ...(() => {
        const amount = parseOptionalFloat(amountInput);
        return amount !== undefined ? { amount } : {};
      })(),
    }),
    [page, planCode, kind, status, fromDate, toDate, amountInput],
  );

  const { data, isPending, isError, error, refetch, isFetching } =
    usePaymentHistory(queryParams);

  const errorMessage = isError ? getErrorMessage(error) : "";
  const totalCount = data?.totalCount ?? 0;
  const apiTotalPages = data?.totalPages ?? 0;
  const totalPagesForNav = apiTotalPages < 1 ? 1 : apiTotalPages;
  const currentPage = data?.page ?? page;
  const items = data?.items ?? [];

  const resetPage = () => setPage(1);

  const showSkeleton = isPending && !data;
  const showPagination = apiTotalPages > 1;

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 ">
      <header className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
        <h3 className="text-lg font-black tracking-tight text-dark-green">
          Historique des paiements
        </h3>
        <span className="rounded-full bg-lavender px-3 py-1 text-xs font-bold text-deep-violet">
          {showSkeleton ? "…" : `${items.length}/${totalCount}`}
        </span>
      </header>

      {isError ? (
        <div className="px-6 pb-6">
          <HistoriqueTableLoadError
            title="Impossible de charger l'historique des paiements"
            message={errorMessage}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        </div>
      ) : showSkeleton ? (
        <PaymentHistoryTableSkeleton />
      ) : (
        <>
          <div
            className={cn(
              "w-full overflow-x-auto transition-opacity",
              isFetching && "opacity-70",
            )}
          >
            <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-pale-violet">
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Date
                  </th>
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Plan
                  </th>
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Type
                  </th>
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Montant
                  </th>
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Compte
                  </th>
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Facture
                  </th>
                </tr>

                <tr className="border-b border-gray-100 bg-white">
                  <td className="px-6 py-3 align-top">
                    <HistoriqueDateRangePicker
                      fromDate={fromDate}
                      toDate={toDate}
                      onApply={(from, to) => {
                        resetPage();
                        setFromDate(from);
                        setToDate(to);
                      }}
                      onClear={() => {
                        resetPage();
                        setFromDate("");
                        setToDate("");
                      }}
                    />
                  </td>
                  <td className="px-6 py-3 align-top">
                    <input
                      type="text"
                      value={planCode}
                      onChange={(e) => {
                        resetPage();
                        setPlanCode(e.target.value);
                      }}
                      className={cn(filterFieldBase, "min-w-[120px]")}
                      placeholder="Code du plan"
                      aria-label="Filtrer par code de plan"
                    />
                  </td>
                  <td className="px-6 py-3 align-top">
                    <div className="relative min-w-[120px]">
                      <select
                        value={kind}
                        onChange={(e) => {
                          resetPage();
                          setKind(e.target.value);
                        }}
                        className={cn(filterFieldBase, "appearance-none pr-7")}
                        aria-label="Filtrer par type"
                      >
                        {PAYMENT_HISTORY_KIND_FILTER_OPTIONS.map((opt) => (
                          <option key={opt.value || "all"} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-dark-green/60" />
                    </div>
                  </td>
                  <td className="px-6 py-3 align-top">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={amountInput}
                      onChange={(e) => {
                        resetPage();
                        setAmountInput(e.target.value);
                      }}
                      className={cn(filterFieldBase, "min-w-[100px]")}
                      aria-label="Filtrer par montant"
                    />
                  </td>
                  <td className="px-6 py-3 align-top">
                    <span className="flex min-h-8 items-center text-xs font-medium text-dark-green/35">
                      —
                    </span>
                  </td>
                  <td className="px-6 py-3 align-top">
                    {/* <div className="relative min-w-[130px]">
                      <select
                        value={status}
                        onChange={(e) => {
                          resetPage();
                          setStatus(e.target.value);
                        }}
                        className={cn(filterFieldBase, "appearance-none pr-7")}
                        aria-label="Filtrer par statut"
                      >
                        {PAYMENT_HISTORY_STATUS_FILTER_OPTIONS.map((opt) => (
                          <option key={opt.value || "all"} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-dark-green/60" />
                    </div> */}
                  </td>
                  <td className="px-6 py-3 align-top">
                    <span className="flex min-h-8 items-center text-xs font-medium text-dark-green/35">
                      —
                    </span>
                  </td>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-sm font-medium text-dark-green/80"
                    >
                      Aucun paiement pour le moment.
                    </td>
                  </tr>
                ) : (
                  items.map((row) => <PaymentRow key={row.id} row={row} />)
                )}
              </tbody>
            </table>
          </div>

          {showPagination ? (
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-4">
              <p className="text-xs font-semibold text-dark-green/60">
                Page {currentPage} sur {totalPagesForNav}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  className="border-dark-green/20 font-semibold text-dark-green"
                  disabled={currentPage <= 1 || isFetching}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" aria-hidden />
                  Précédent
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  className="border-dark-green/20 font-semibold text-dark-green"
                  disabled={currentPage >= totalPagesForNav || isFetching}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Suivant
                  <ChevronRight className="ml-1 h-4 w-4" aria-hidden />
                </Button>
              </div>
            </footer>
          ) : null}
        </>
      )}
    </section>
  );
}
