'use client';

import type { PayoutSummary } from "@/types/payout";
import { AlertCircle, RefreshCw } from "lucide-react";
import { PayoutBloc } from "@/components/payment/payout-bloc";
import { PayoutHistorySection } from "@/components/payment/payout-history-section";
import { HistoriqueDemandes } from "@/components/payment/historique-demandes";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetSummary } from "@/hooks/payout/useGetSummary";
import { cn } from "@/lib/utils";
import { PAYMENT_CONSTANTS } from "@/constants";

function getErrorMessage(err: unknown): string {
  if (
    err &&
    typeof err === "object" &&
    "message" in err &&
    typeof (err as { message: unknown }).message === "string"
  ) {
    return (err as { message: string }).message;
  }
  return PAYMENT_CONSTANTS.ERRORS.DEFAULT;
}



function formatPnlReturnFraction(pnl: number, initialBalance: number) {
  if (!Number.isFinite(initialBalance) || initialBalance <= 0) return null;
  const pct = (pnl / initialBalance) * 100;
  const sign = pct > 0 ? "+" : pct < 0 ? "-" : "";
  const abs = Math.abs(pct);
  return `${sign}${abs.toFixed(1)}%`;
}

function PayoutSummarySkeleton() {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between rounded-3xl border border-gray-100 bg-white py-6 shadow-[0_2px_16px_rgb(0,0,0,0.05)]">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={cn(
            "flex w-full flex-1 flex-col items-center justify-center px-6",
            i < 3 && "border-b md:border-b-0 md:border-r border-[#2a4d25]/10 pb-6 md:pb-0 py-6 md:py-0",
            i === 3 && "pt-6 md:pt-0"
          )}
        >
          <Skeleton className="h-3 w-40 rounded-md bg-[#2a4d25]/10" />
          <div className="mt-3 flex flex-col items-center gap-2">
            <Skeleton className="h-10 w-36 rounded-lg bg-[#2a4d25]/8" />
          </div>
        </div>
      ))}
    </div>
  );
}

function PayoutSummaryStats({ summary }: { summary: PayoutSummary }) {
  const returnLabel = formatPnlReturnFraction(
    summary.totalPnlAllAccounts,
    summary.totalInitialBalance
  );

  return (
    <div className="flex flex-col md:flex-row items-center justify-between rounded-3xl border border-gray-100 bg-white py-6 shadow-[0_2px_16px_rgb(0,0,0,0.05)]">
      <div className="flex w-full flex-1 flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[#2a4d25]/10 pb-6 md:pb-0 px-6">
        <p className="text-[10px] font-bold uppercase tracking-widest text-dark-green/80">
          {PAYMENT_CONSTANTS.LABELS.TOTAL_PNL}
        </p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-[2.25rem] font-black leading-none tracking-tighter text-dark-green">
            {summary.totalPnlAllAccounts.toFixed(2)} $
          </span>
          {returnLabel ? (
            <span className="text-[11px] font-bold text-dark-green">
              ~{returnLabel}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex w-full flex-1 flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[#2a4d25]/10 py-6 md:py-0 px-6">
        <p className="text-[10px] font-bold uppercase tracking-widest text-dark-green/80">
          {PAYMENT_CONSTANTS.LABELS.PAYOUT_COUNT}
        </p>
        <div className="mt-2 text-[2.25rem] font-black leading-none tracking-tighter text-dark-green">
          {summary.payoutCount} 
        </div>
      </div>

      <div className="flex w-full flex-1 flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[#2a4d25]/10 py-6 md:py-0 px-6">
        <p className="text-[10px] font-bold uppercase tracking-widest text-dark-green/80">
          {PAYMENT_CONSTANTS.LABELS.TOTAL_WITHDRAWN}
        </p>
        <div className="mt-2 text-[2.25rem] font-black leading-none tracking-tighter text-dark-green">
          {summary.totalWithdrawn.toFixed(2)} $
        </div>
      </div>

      <div className="flex w-full flex-1 flex-col items-center justify-center pt-6 md:pt-0 px-6">
        <p className="text-[10px] font-bold uppercase tracking-widest text-dark-green/80">
          {PAYMENT_CONSTANTS.LABELS.ACTIVE_ACCOUNTS}
        </p>
        <div className="mt-2 text-[2.25rem] font-black leading-none tracking-tighter text-dark-green">
          {summary.activeBrokerAccountCount}
        </div>
      </div>
    </div>
  );
}

function PayoutSummaryError({
  message,
  onRetry,
  isRetrying,
}: {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 rounded-3xl  bg-pale-violet/50 px-6 py-10 text-center shadow-[0_2px_16px_rgb(0,0,0,0.05)]"
      role="alert"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-deep-violet text-white">
        <AlertCircle className="h-6 w-6" aria-hidden />
      </div>
      <div className="max-w-md space-y-1">
        <p className="text-sm font-black tracking-tight text-deep-violet">
          {PAYMENT_CONSTANTS.ERRORS.LOAD_SUMMARY}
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
        {PAYMENT_CONSTANTS.LABELS.RETRY}
      </Button>
    </div>
  );
}

export default function PaymentPage() {
  const { data: summary, isPending, isError, error, refetch, isFetching } = useGetSummary();

  const errorMessage = isError ? getErrorMessage(error) : "";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-dark-green">
          {PAYMENT_CONSTANTS.LABELS.PAGE_TITLE}
        </h1>
        <p className="mt-1 text-sm font-medium text-dark-green/70">
          {PAYMENT_CONSTANTS.LABELS.PAGE_SUBTITLE}
        </p>
      </div>

      {isPending ? (
        <PayoutSummarySkeleton />
      ) : isError ? (
        <PayoutSummaryError
          message={errorMessage}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : summary ? (
        <PayoutSummaryStats summary={summary} />
      ) : null}

      <PayoutBloc />
      <PayoutHistorySection />
      <HistoriqueDemandes />
    </div>
  );
}
