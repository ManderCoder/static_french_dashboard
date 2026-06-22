"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ChevronDown,
  Wallet,
  TrendingUp,
  Calendar,
  Check,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { fmt } from "./data";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAccounts } from "@/hooks/payout/useGetAccount";
import { useGetPerformance } from "@/hooks/payout/useGetPerformance";
import { usePayoutRequest } from "@/hooks/payout/usePayoutRequest";
import { PerformanceChart } from "@/components/payment/performance-chart";
import type { PayoutPerfUiRange } from "@/components/payment/data";
import type { Account, PayoutPerformancePeriod } from "@/types/payout";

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

function formatLastPayout(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Digits and at most one decimal separator (. or , → .). Strips all other characters. */
function sanitizeDecimalAmountInput(raw: string): string {
  const normalized = raw.replace(/,/g, ".");
  let out = "";
  let hasDot = false;
  for (const ch of normalized) {
    if (ch >= "0" && ch <= "9") {
      out += ch;
    } else if (ch === ".") {
      if (!hasDot) {
        hasDot = true;
        out += ch;
      }
    }
  }
  return out;
}

function PayoutBlocSkeleton() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_2px_16px_rgb(0,0,0,0.05)]">
        <div className="flex items-start gap-3 border-[#2a4d25]/8 pb-6">
          <Skeleton className="h-6 w-48 rounded-md bg-[#2a4d25]/8" />
        </div>
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-24 rounded-md bg-" />
              <Skeleton className="h-12 w-full rounded-xl bg-[#2a4d25]/8" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-32 rounded-md bg-" />
              <Skeleton className="h-12 w-full rounded-xl bg-[#2a4d25]/8" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-3xl bg-[#2a4d25]/8" />
            ))}
            <Skeleton className="col-span-2 h-14 w-full rounded-xl bg-" />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_2px_16px_rgb(0,0,0,0.05)] sm:p-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-7 w-56 rounded-md bg-[#2a4d25]/12" />
            <Skeleton className="h-4 w-72 max-w-full rounded-md bg-[#2a4d25]/8" />
          </div>
          <Skeleton className="h-10 w-40 shrink-0 rounded-xl bg-[#2a4d25]/10" />
        </div>
        <div className="flex h-[min(22rem,55vw)] flex-col justify-end gap-3 px-2 pb-4">
          <div className="flex flex-1 items-end justify-between gap-2 px-6">
            {[40, 65, 45, 80, 55].map((h, i) => (
              <Skeleton
                key={i}
                className="w-full rounded-md bg-[#2a4d25]/12"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between px-4 pt-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-3 w-10 rounded-md bg-[#2a4d25]/10" />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function PayoutBlocError({
  message,
  onRetry,
  isRetrying,
}: {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  return (
    <section
      className="flex flex-col items-center justify-center gap-4 rounded-3xl bg-pale-violet/50 px-6 py-10 text-center shadow-[0_2px_16px_rgb(0,0,0,0.05)]"
      role="alert"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-deep-violet text-white">
        <AlertCircle className="h-6 w-6" aria-hidden />
      </div>
      <div className="max-w-md space-y-1">
        <p className="text-sm font-black tracking-tight text-deep-violet">
          Impossible de charger les comptes
        </p>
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
    </section>
  );
}

const SpinnerIcon = (
  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
  </svg>
);



function perfUiToApiPeriod(ui: PayoutPerfUiRange): PayoutPerformancePeriod {
  return ui === "1an" ? "1Y" : ui;
}

/** Platform fee on payout requests (shown in confirmation modal). */
const PAYOUT_FEE_RATE = 0.1;

function formatUsdFr(
  value: number,
  opts?: { minFractionDigits?: number; maxFractionDigits?: number }
): string {
  const min = opts?.minFractionDigits ?? 0;
  const max = opts?.maxFractionDigits ?? 2;
  return `${value.toLocaleString("en-US", { minimumFractionDigits: min, maximumFractionDigits: max })} $`;
}

function ConfirmRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
      <span className="text-[11px] font-black uppercase tracking-wide text-dark-green sm:text-xs">
        {label}
      </span>
      <span className="text-right text-sm font-bold tabular-nums text-dark-green sm:text-base">{value}</span>
    </div>
  );
}

export function PayoutBloc() {
  const {
    mutate: submitPayoutRequest,
    isPending: isPayoutSubmitting,
    isSuccess: isPayoutSuccess,
    reset: resetPayoutMutation,
  } = usePayoutRequest();
  const { data: accounts, isPending, isError, error, refetch, isFetching } = useGetAccounts();
  const [perfUiRange, setPerfUiRange] = useState<PayoutPerfUiRange>("3M");
  const perfApiPeriod = perfUiToApiPeriod(perfUiRange);
  const {
    data: perfData,
    isPending: perfPending,
    isError: perfIsError,
    error: perfError,
    refetch: refetchPerf,
    isFetching: perfFetching,
  } = useGetPerformance(perfApiPeriod);

  const perfChartRows = useMemo(
    () => perfData?.map((p) => ({ month: p.label, actuel: p.withdrawableUsd })) ?? [],
    [perfData]
  );

  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [amount, setAmount] = useState("0.00");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!accounts?.length) return;
    setSelectedAccountId((prev) => {
      if (prev && accounts.some((a) => a.tradingAccountId === prev)) return prev;
      return accounts[0].tradingAccountId;
    });
  }, [accounts]);

  useEffect(() => {
    if (!isPayoutSuccess) return;
    const id = window.setTimeout(() => resetPayoutMutation(), 2500);
    return () => window.clearTimeout(id);
  }, [isPayoutSuccess, resetPayoutMutation]);

  const selected = accounts?.find((a) => a.tradingAccountId === selectedAccountId) ?? null;
  const pnlRetirable = selected?.pnlRetirableUsd ?? 0;
  const amountValue = parseFloat(amount);
  const amountNum = Number.isFinite(amountValue) ? amountValue : 0;
  const exceedsPnlRetirable = amountNum > pnlRetirable;

  const toggleDropdown = useCallback(() => setDropdownOpen((v) => !v), []);

  const selectAccount = useCallback((id: string) => {
    setSelectedAccountId(id);
    setDropdownOpen(false);
  }, []);

  

  const openConfirmModal = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!selected || amountNum <= 0 || exceedsPnlRetirable) return;
      setConfirmOpen(true);
    },
    [selected, amountNum, exceedsPnlRetirable]
  );

  const finalizePayoutRequest = useCallback(() => {
    if (!selected || amountNum <= 0 || exceedsPnlRetirable) return;
    submitPayoutRequest(
      {
        amountUsd: amountNum,
        tradingAccountId: selected.tradingAccountId,
      },
      {
        onSuccess: () => setConfirmOpen(false),
      },
    );
  }, [selected, amountNum, exceedsPnlRetirable, submitPayoutRequest]);

  const errorMessage = isError ? getErrorMessage(error) : "";

  if (isPending) {
    return <PayoutBlocSkeleton />;
  }

  if (isError) {
    const perfErrAccounts = perfIsError ? getErrorMessage(perfError) : "";
    return (
      <div className="space-y-6">
        <PayoutBlocError
          message={errorMessage}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
        <PerformanceChart
          uiRange={perfUiRange}
          onUiRangeChange={setPerfUiRange}
          chartRows={perfChartRows}
          isPending={perfPending}
          isError={perfIsError}
          errorMessage={perfErrAccounts}
          onRetry={() => void refetchPerf()}
          isRetrying={perfFetching}
        />
      </div>
    );
  }

  if (!accounts?.length || !selected) {
    const perfErrEmpty = perfIsError ? getErrorMessage(perfError) : "";
    return (
      <div className="space-y-6">
        <section className="rounded-3xl border border-gray-100 bg-white p-10 text-center shadow-[0_2px_16px_rgb(0,0,0,0.05)]">
          <p className="text-sm font-medium text-dark-green/80">Aucun compte disponible pour un versement.</p>
        </section>

        <PerformanceChart
          uiRange={perfUiRange}
          onUiRangeChange={setPerfUiRange}
          chartRows={perfChartRows}
          isPending={perfPending}
          isError={perfIsError}
          errorMessage={perfErrEmpty}
          onRetry={() => void refetchPerf()}
          isRetrying={perfFetching}
        />
      </div>
    );
  }

  const pnlRetirableFormatted = `${pnlRetirable.toLocaleString("en-US")} $`;
  const showSoldeApresOperationBadge = pnlRetirable > 0 && amountNum > 0;
  const perfErrorMessage = perfIsError ? getErrorMessage(perfError) : "";
  const feePercentLabel = Math.round(PAYOUT_FEE_RATE * 100);
  const feeUsd = Math.round(amountNum * PAYOUT_FEE_RATE * 100) / 100;
  const netUsd = Math.round((amountNum - feeUsd) * 100) / 100;
  const soldeApresOperationUsd = selected.capitalUsd - amountNum;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_2px_16px_rgb(0,0,0,0.05)]">
        <div className="flex items-start gap-3 border-[#2a4d25]/8 pb-6">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-dark-green" />
              <h2 className="text-xl font-bold text-dark-green">Bloc de demande de versement</h2>
            </div>
            <p className="mt-1 text-sm font-medium text-dark-green/80">
              Vérifiez vos montants et soumettez une demande de versement.
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={openConfirmModal} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-bold text-dark-green">Compte</label>
            <div className="relative">
              <button
                type="button"
                onClick={toggleDropdown}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-dark-green",
                  "transition-all duration-200 hover:border-dark-green/30 focus:outline-none focus:ring-2 focus:ring-dark-green/30"
                )}
              >
                <span>{selected.label}</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-dark-green/50 transition-transform duration-200",
                    dropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {dropdownOpen ? (
                <ul className="absolute left-0 top-full z-50 mt-1 w-full overflow-hidden rounded-xl  bg-white shadow-lg">
                  {accounts.map((acc: Account) => (
                    <li key={acc.tradingAccountId}>
                      <button
                        type="button"
                        onClick={() => selectAccount(acc.tradingAccountId)}
                        className={cn(
                          "w-full px-4 py-3 text-left text-sm font-medium transition-colors",
                          "hover:bg-water-green hover:text-dark-green",
                          selectedAccountId === acc.tradingAccountId
                            ? "bg-lime-green font-bold text-dark-green"
                            : "text-dark-green/80"
                        )}
                      >
                        {acc.label}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <label
                htmlFor="payout-amount"
                className="text-[13px] font-bold text-dark-green"
              >
                Montant demandé
              </label>
              {showSoldeApresOperationBadge ? (
                <span
                  className="inline-flex max-w-full items-center rounded-full border border-[#e0e6ed] bg-white px-3 py-1.5 text-[11px] font-bold leading-tight text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:text-xs"
                >
                  <span className="text-neutral-950">Solde après opération&nbsp;:&nbsp;</span>
                  <span className="whitespace-nowrap text-dark-green">
                    {soldeApresOperationUsd.toLocaleString("en-US", {
                      maximumFractionDigits: 2,
                    })}{" "}
                    $
                  </span>
                </span>
              ) : null}
            </div>
            <div
              className={cn(
                "flex items-center rounded-xl border bg-white px-4 transition-all duration-200 hover:border-dark-green/30 focus-within:ring-2 focus-within:ring-dark-green/30",
                exceedsPnlRetirable ? "border-red-300" : "border-gray-200"
              )}
            >
              <input
                id="payout-amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={amount}
                onChange={(e) => setAmount(sanitizeDecimalAmountInput(e.target.value))}
                className="flex-1 bg-transparent py-3 text-sm font-medium text-dark-green placeholder:text-dark-green/40 focus:outline-none"
                aria-invalid={exceedsPnlRetirable}
              />
              <span className="ml-2 text-sm font-bold text-dark-green/50">$</span>
             
            </div>
            {exceedsPnlRetirable ? (
              <p className="text-xs font-semibold text-dark-green" role="alert">
                Le montant ne peut pas dépasser le PnL retirable ({pnlRetirableFormatted})
              </p>
            ) : null}
          </div>
        </form>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center justify-center rounded-3xl bg-lime-green py-5 px-4 text-center">
              <div className="flex max-sm:flex-col  items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-dark-green/80">
                <Wallet className="h-3.5 w-3.5" />
                CAPITAL DU COMPTE
              </div>
              <div className="mt-2 text-2xl font-black tracking-tighter text-dark-green">
                {fmt(selected.capitalUsd)}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-3xl border border-gray-200 bg-white py-5 px-4 text-center shadow-[0_2px_8px_rgb(0,0,0,0.02)]">
              <div className="flex max-sm:flex-col  items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-dark-green/80">
                <TrendingUp className="h-3.5 w-3.5" />
                PNL RETIRABLE
              </div>
              <div className="mt-2 text-2xl font-black tracking-tighter text-dark-green">
                {fmt(selected.pnlRetirableUsd)}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-3xl border border-gray-200 bg-white py-5 px-4 text-center shadow-[0_2px_8px_rgb(0,0,0,0.02)]">
              <div className="flex max-sm:flex-col  items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-dark-green/80">
                <Calendar className="h-3.5 w-3.5" />
                DERNIER VERSEMENT
              </div>
              <div className="mt-2 text-xl font-black tracking-tighter text-dark-green">
                {formatLastPayout(selected.lastPayoutAtUtc)}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-3xl border border-gray-200 bg-white py-5 px-4 text-center shadow-[0_2px_8px_rgb(0,0,0,0.02)]">
              <div className="flex  items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-dark-green/80">
                % PARTAGE DES PROFITS
              </div>
              <div className="mt-2 text-2xl font-black tracking-tighter text-dark-green">
                {selected.profitSplitLabel || `${selected.profitSplitPercent} %`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openConfirmModal()}
            disabled={isPayoutSubmitting || amountNum <= 0 || exceedsPnlRetirable}
            className={cn(
              "mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-dark-green py-4 text-xs font-black uppercase tracking-widest text-neon-green transition-all cursor-pointer hover:shadow-lg",
              "disabled:cursor-not-allowed disabled:opacity-50"
            )}
          >
            {isPayoutSubmitting ? (
              <span className="flex items-center gap-2">
                {SpinnerIcon}
                Envoi en cours...
              </span>
            ) : isPayoutSuccess ? (
              <span className="flex items-center gap-2">
                <Check className="h-4 w-4" />
                Demande envoyée
              </span>
            ) : (
              <>
                ENVOYER LA DEMANDE
                <div className="h-1.5 w-1.5 rounded-full bg-[#b9ff99]" />
              </>
            )}
          </button>
        </div>
      </div>
      </section>

      <Dialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!isPayoutSubmitting) setConfirmOpen(open);
        }}
      >
        <DialogContent className="max-w-lg gap-0 overflow-hidden rounded-3xl border border-gray-100 p-0 shadow-[0_24px_64px_rgba(0,0,0,0.18)] sm:rounded-[32px]">
          <div className="px-8 pb-2 pt-12 text-center sm:px-10">
            <div
              className="mx-auto mb-5 flex h-[3.75rem] w-[3.75rem] items-center justify-center rounded-2xl"
              aria-hidden
            >
              <div className="flex h-[2.85rem] w-[2.85rem] items-center justify-center rounded-full  bg-lime-green ">
                <Check className="h-6 w-6 text-dark-green " strokeWidth={2.75} />
              </div>
            </div>
            <DialogHeader className="items-center gap-2 space-y-0 p-0 text-center">
              <DialogTitle className="text-xl font-black tracking-tight text-dark-green">
                Confirmer la demande
              </DialogTitle>
              <DialogDescription className="text-sm font-medium text-dark-green/75">
                Vérifiez les détails avant de confirmer.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="mx-6 mb-6 divide-y divide-gray-200 mt-4 overflow-hidden rounded-2xl border border-gray-200 sm:mx-8">
            <ConfirmRow label="Compte" value={selected.label} />
            <ConfirmRow label="Montant demandé" value={formatUsdFr(amountNum)} />
            <ConfirmRow
              label={`Frais (${feePercentLabel} %)`}
              value={
                <>
                  -&nbsp;
                  {feeUsd.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  $
                </>
              }
            />
            <ConfirmRow label="Montant net reçu" value={formatUsdFr(netUsd, { minFractionDigits: 2, maxFractionDigits: 2 })} />
            <ConfirmRow
              label="Capital après opération"
              value={formatUsdFr(soldeApresOperationUsd)}
            />
          </div>

          <DialogFooter className="flex flex-row gap-3 border-t border-gray-100 bg-white px-6 py-5 sm:px-8 sm:py-6">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPayoutSubmitting}
              className="h-12 flex-1 rounded-xl border-gray-200 bg-white font-black  tracking-wider text-dark-green hover:bg-dark-green/[0.04]"
              onClick={() => setConfirmOpen(false)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              disabled={isPayoutSubmitting}
              className="h-12 flex-1 rounded-xl border-0 bg-dark-green font-black  tracking-wider text-neon-green hover:bg-dark-green/90"
              onClick={finalizePayoutRequest}
              size="sm"
            >
              {isPayoutSubmitting ? (
                <span className="flex items-center gap-2">
                  {SpinnerIcon}
                  Envoi en cours...
                </span>
              ) : (
                "Confirmer"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PerformanceChart
        uiRange={perfUiRange}
        onUiRangeChange={setPerfUiRange}
        chartRows={perfChartRows}
        isPending={perfPending}
        isError={perfIsError}
        errorMessage={perfErrorMessage}
        onRetry={() => void refetchPerf()}
        isRetrying={perfFetching}
      />
    </div>
  );
}
