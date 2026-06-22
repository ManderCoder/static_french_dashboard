"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useGetHistoryRequest } from "@/hooks/payout/useGetHistoryRequest";
import {
  PAGE_SIZE,
  STATUS_FILTER_OPTIONS,
  filterFieldBase,
  parseOptionalFloat,
  getErrorMessage,
  HistoriqueDateRangePicker,
  HistoriqueTableSkeleton,
  HistoriqueTableLoadError,
  RequestRow,
} from "./historique-payout-table-shared";

export function HistoriqueDemandes() {
  const [page, setPage] = useState(1);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [accountId, setAccountId] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [retirablePercentInput, setRetirablePercentInput] = useState("");
  const [status, setStatus] = useState("");

  const queryParams = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      ...(accountId.trim() ? { accountId: accountId.trim() } : {}),
      ...(status.trim() ? { status: status.trim() } : {}),
      ...(fromDate.trim() ? { fromDate: fromDate.trim() } : {}),
      ...(toDate.trim() ? { toDate: toDate.trim() } : {}),
      ...(() => {
        const amount = parseOptionalFloat(amountInput);
        return amount !== undefined ? { amount } : {};
      })(),
      ...(() => {
        const retirablePercent = parseOptionalFloat(retirablePercentInput);
        return retirablePercent !== undefined ? { retirablePercent } : {};
      })(),
    }),
    [page, accountId, status, fromDate, toDate, amountInput, retirablePercentInput],
  );

  const { data, isPending, isError, error, refetch, isFetching } =
    useGetHistoryRequest(queryParams);

  const errorMessage = isError ? getErrorMessage(error) : "";

  const totalCount = data?.totalCount ?? 0;
  const apiTotalPages = data?.totalPages ?? 0;
  const totalPagesForNav = apiTotalPages < 1 ? 1 : apiTotalPages;
  const currentPage = data?.page ?? page;
  const items = data?.items ?? [];

  const accountFilterOptions = useMemo(() => {
    const list = data?.items ?? [];
    const seen = new Set<string>();
    const ids: string[] = [];
    for (const row of list) {
      const id = row.rithmicAccountId.trim();
      if (id && !seen.has(id)) {
        seen.add(id);
        ids.push(id);
      }
    }
    return ids.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [data?.items]);

  const resetPage = () => setPage(1);

  const showSkeleton = isPending && !data;

  const showPagination = apiTotalPages > 1;

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_2px_16px_rgb(0,0,0,0.05)]">
      <header className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
        <h3 className="text-lg font-black tracking-tight text-deep-violet">
          Historique des demandes
        </h3>
        <span className="rounded-full bg-lavender px-3 py-1 text-xs font-bold text-deep-violet">
          {showSkeleton ? "…" : `${items.length}/${totalCount}`}
        </span>
      </header>

      {isError ? (
        <div className="px-6 pb-6">
          <HistoriqueTableLoadError
            title="Impossible de charger l'historique des demandes"
            message={errorMessage}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        </div>
      ) : showSkeleton ? (
        <div className="px-0 pb-6">
          <HistoriqueTableSkeleton />
        </div>
      ) : (
        <>
          <div
            className={cn(
              "w-full overflow-x-auto transition-opacity",
              isFetching && "opacity-70",
            )}
          >
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-white">
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Date
                  </th>
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Compte
                  </th>
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Montant
                  </th>
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    % / Retirable
                  </th>
                  <th className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.12em] text-deep-violet">
                    Statut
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
                    <div className="relative min-w-[130px]">
                      <select
                        value={accountId}
                        onChange={(e) => {
                          resetPage();
                          setAccountId(e.target.value);
                        }}
                        className={cn(filterFieldBase, "appearance-none pr-7")}
                        aria-label="Filtrer par compte"
                      >
                        <option value="">— Tous</option>
                        {accountFilterOptions.map((rithmicAccountId) => (
                          <option key={rithmicAccountId} value={rithmicAccountId}>
                            {rithmicAccountId}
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
                    <input
                      type="text"
                      inputMode="decimal"
                      value={retirablePercentInput}
                      onChange={(e) => {
                        resetPage();
                        setRetirablePercentInput(e.target.value);
                      }}
                      className={cn(filterFieldBase, "min-w-[100px]")}
                      aria-label="Filtrer par pourcentage retirable"
                    />
                  </td>
                  <td className="px-6 py-3 align-top">
                    <div className="relative min-w-[130px]">
                      <select
                        value={status}
                        onChange={(e) => {
                          resetPage();
                          setStatus(e.target.value);
                        }}
                        className={cn(filterFieldBase, "appearance-none pr-7")}
                        aria-label="Filtrer par statut"
                      >
                        {STATUS_FILTER_OPTIONS.map((opt) => (
                          <option key={opt.value || "all"} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-dark-green/60" />
                    </div>
                  </td>
                </tr>
              </thead>

              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-sm font-medium text-dark-green/80"
                    >
                      Aucune demande ne correspond à vos filtres.
                    </td>
                  </tr>
                ) : (
                  items.map((row) => <RequestRow key={row.id} row={row} />)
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
