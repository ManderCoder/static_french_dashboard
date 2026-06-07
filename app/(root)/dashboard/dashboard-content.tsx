"use client";

import { useEffect, useMemo, useState } from "react";
import { startOfDay, parseISO } from "date-fns";
import { USE_MOCK_DATA, MOCK_LATEST_TRADE_DATE } from "@/lib/mock/dashboard-mock";
import { DateFilter, type DateRange } from "@/components/ui/date-filter";
import { Skeleton } from "@/components/ui/skeleton";
import { PhaseDropdown } from "@/components/dashboard/phase-dropdown";
import { DetailedPerformanceRow } from "@/components/dashboard/detailed-performance-row";
import { TradesTable } from "@/components/dashboard/trades-table";
import {
  MetricCardsSection,
  PerformanceOverviewSection,
  DailyAnalysisSection,
} from "@/components/dashboard/overview-sections";
import { useAccounts } from "@/hooks/auth/useAccount";
import { useDashboard } from "@/hooks/dashboard/useDash";
import { useMultiTrades } from "@/hooks/dashboard/useTrade";
import { EmptyDashboardState } from "@/components/dashboard/empty-dashboard";
import { DeleteAccountHeaderButton } from "@/components/dashboard/delete-account-header-button";
import { presetRange, resolveDashboardQueryRange } from "@/lib/dashboard-date-range";
import { DASHBOARD_STORAGE_KEYS } from "@/constants";
import { Footer } from "@/components/shared/footer";

export default function DashboardContent() {
  const [selectedAccount, setSelectedAccount] = useState<string>("");
  const [dateRange, setDateRange] = useState<DateRange>("");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  useEffect(() => {
    const savedRange = localStorage.getItem(DASHBOARD_STORAGE_KEYS.DATE_RANGE) as DateRange;
    if (savedRange) setDateRange(savedRange);
    
    const savedStart = localStorage.getItem(DASHBOARD_STORAGE_KEYS.CUSTOM_START);
    if (savedStart) setCustomStart(savedStart);
    
    const savedEnd = localStorage.getItem(DASHBOARD_STORAGE_KEYS.CUSTOM_END);
    if (savedEnd) setCustomEnd(savedEnd);
  }, []);

  useEffect(() => {
    localStorage.setItem(DASHBOARD_STORAGE_KEYS.DATE_RANGE, dateRange);
    localStorage.setItem(DASHBOARD_STORAGE_KEYS.CUSTOM_START, customStart);
    localStorage.setItem(DASHBOARD_STORAGE_KEYS.CUSTOM_END, customEnd);
  }, [dateRange, customStart, customEnd]);

  const { uploadedAccounts, isLoading: accountsLoading } = useAccounts();

  const currentAccount = uploadedAccounts.find((a) => a.id === selectedAccount);
  const rithmicAccountId = currentAccount?.rithmicAccountId ?? "";

  // In the broker phase (funded account), there is no longer a challenge: we hide
  // the "Challenge Information" section (objective gauges).
  const isBrokerAccount = (currentAccount?.stage ?? "").toLowerCase().includes("broker");

  // En mode mock, les trades sont historiques : on ancre les presets day/week/month
  // sur la dernière date de trade pour que les périodes contiennent des données.
  const presetAnchor = USE_MOCK_DATA ? parseISO(MOCK_LATEST_TRADE_DATE) : undefined;

  const dashboardDateQuery = resolveDashboardQueryRange({
    dateRange,
    customStartDate: customStart,
    customEndDate: customEnd,
    anchorDate: presetAnchor,
  });

  const dashboardQueryIncomplete = Boolean(rithmicAccountId) && dashboardDateQuery === null;

  const {
    data: dashboard,
    isLoading: dashboardQueryLoading,
    isFetching: dashboardFetching,
  } = useDashboard(rithmicAccountId, dashboardDateQuery);

  const handleDateRangeChange = (range: DateRange) => {
    if (range === "custom" && dateRange !== "custom") {
      const seed = presetRange(dateRange, startOfDay(presetAnchor ?? new Date()));
      setCustomStart(seed.fromDate ?? "");
      setCustomEnd(seed.toDate ?? "");
    }
    setDateRange(range);
  };

  const dashboardLoading = dashboardQueryLoading || dashboardFetching || dashboardQueryIncomplete;

  const allRithmicIds = useMemo(
    () => uploadedAccounts.map((a) => a.rithmicAccountId),
    [uploadedAccounts]
  );
  const { tradesByAccount, isLoading: multiTradesLoading } = useMultiTrades(allRithmicIds, dashboardDateQuery);

  const allTrades = useMemo(() => {
    const seen = new Set<string>();
    const trades: import("@/types/dashboard").RecentTrade[] = [];
    tradesByAccount.forEach((payload) => {
      for (const trade of payload.trades) {
        const key = `${trade.accountId}|${trade.symbol}|${trade.entryTimeUtc}|${trade.side}|${trade.entryPrice}|${trade.exitPrice}`;
        if (!seen.has(key)) {
          seen.add(key);
          trades.push(trade);
        }
      }
    });
    return trades;
  }, [tradesByAccount]);

  const allAccountLabels = useMemo(
    () => uploadedAccounts.map((a) => ({ id: a.rithmicAccountId, label: a.displayLabel || a.rithmicAccountId })),
    [uploadedAccounts]
  );

  const isLoading = accountsLoading || dashboardLoading;
  const hasNoAccounts = !accountsLoading && uploadedAccounts.length === 0;

  useEffect(() => {
    if (uploadedAccounts.length === 0) {
      setSelectedAccount("");
      return;
    }
    const selectionStillValid = uploadedAccounts.some((a) => a.id === selectedAccount);
    if (!selectionStillValid) {
      setSelectedAccount(uploadedAccounts[0].id);
    }
  }, [uploadedAccounts, selectedAccount]);

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8 xl:space-y-10">
      {!hasNoAccounts && (
      <header className="flex flex-col gap-3 rounded-2xl border border-[#fce9fc]/40 shadow-[0_4px_24px_rgba(81,0,62,0.08)] bg-white p-3 sm:gap-4 sm:rounded-3xl sm:p-4 xl:flex-row xl:items-center xl:justify-between xl:gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-3">
          <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:max-w-none sm:gap-3">
            <div className="min-w-0 flex-1 sm:max-w-md">
              <PhaseDropdown
                selectedAccount={selectedAccount}
                onSelect={setSelectedAccount}
                accounts={uploadedAccounts}
                isLoading={accountsLoading}
              />
            </div>
            <DeleteAccountHeaderButton
              accountId={selectedAccount}
              displayLabel={currentAccount?.displayLabel}
              disabled={accountsLoading || !selectedAccount}
              className="h-11 w-11 shrink-0 rounded-xl sm:h-9 sm:w-9 sm:rounded-lg [&_svg]:size-4 sm:[&_svg]:size-3.5"
            />
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-x-3 gap-y-2 sm:flex sm:flex-wrap sm:items-start sm:gap-x-5 sm:gap-y-2">
            <div className="flex min-w-0 flex-row items-center gap-1.5 sm:gap-2">
              <span className="shrink-0 whitespace-nowrap text-xs font-medium tracking-tight text-dark-green/80 sm:text-sm">
                Phase&nbsp;:
              </span>
              {isLoading ? (
                <div className="flex min-w-0 flex-none w-fit items-center rounded-full border border-[#fce9fc]/60 bg-white px-2 py-0.5 shadow-[0_2px_10px_rgba(27,59,26,0.06)] sm:px-2.5 sm:py-1">
                  <Skeleton className="h-4 w-14 shrink-0 rounded-full bg-[#2a4d25]/8" />
                </div>
              ) : (
                <span className="min-w-0 flex-none w-fit truncate rounded-full border border-[#fce9fc]/60 bg-white px-2 py-1 text-xs font-bold text-dark-green shadow-[0_2px_10px_rgba(27,59,26,0.06)] sm:max-w-none sm:px-2.5 sm:text-sm">
                  {currentAccount?.stage || "—"}
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-row items-center gap-1.5 sm:gap-2">
              <span className="shrink-0 whitespace-nowrap text-xs font-medium tracking-tight text-dark-green/80 sm:text-sm">
                Status&nbsp;:
              </span>
              {isLoading ? (
                <div className="flex min-w-0 flex-none w-fit items-center gap-1.5 rounded-full border border-[#fce9fc]/60 bg-white px-2 py-0.5 shadow-[0_2px_10px_rgba(27,59,26,0.06)] sm:px-2.5 sm:py-1">
                  <Skeleton className="h-2 w-2 shrink-0 rounded-full bg-[#2a4d25]/12" />
                  <Skeleton className="h-4 w-10 shrink-0 rounded-full bg-[#2a4d25]/8" />
                </div>
              ) : (
                <span className="flex min-w-0 flex-none w-fit items-center gap-1.5 overflow-hidden text-ellipsis whitespace-nowrap rounded-full border border-[#fce9fc]/60 bg-white px-2 py-1 text-xs font-bold text-dark-green shadow-[0_2px_10px_rgba(27,59,26,0.06)] sm:max-w-none sm:px-2.5 sm:text-sm">
                  {currentAccount?.isActive ? (
                    <>
                      <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-neon-green" aria-hidden />
                      <span className="min-w-0 truncate">Active</span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-soft-yellow" aria-hidden />
                      <span className="min-w-0 truncate">Inactive</span>
                    </>
                  )}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 border-t border-[#fce9fc]/40 pt-2.5 sm:flex-row sm:items-center sm:border-t-0 sm:pt-0 xl:w-auto xl:justify-end">
          <DateFilter
            selectedRange={dateRange}
            onRangeChange={handleDateRangeChange}
            customStartDate={customStart}
            customEndDate={customEnd}
            onCustomDateChange={(start, end) => {
              setCustomStart(start);
              setCustomEnd(end);
            }}
          />
        </div>
      </header>
      )}

      {hasNoAccounts ? (
        <EmptyDashboardState />
      ) : (
        <>
          {!isBrokerAccount && (
            <MetricCardsSection
              gauges={dashboard?.gauges}
              tier={dashboard?.tier}
              contractLimit={dashboard?.planRules.contractLimit}
              isLoading={isLoading}
            />
          )}
          <PerformanceOverviewSection
            summary={dashboard?.summary}
            tradesReport={dashboard?.tradesReport}
            winLoss={dashboard?.winLoss}
            accounts={uploadedAccounts}
            greenDay={dashboard?.greenDay}
            primaryAccountId={selectedAccount}
            isLoading={isLoading}
            performanceDateRange={dashboardDateQuery}
          />

          <div className="flex flex-col gap-3">
            <DailyAnalysisSection
              dailyPnl={dashboard?.dailyAnalysis.dailyPnl}
              drawdownRemaining={dashboard?.dailyAnalysis.drawdownRemaining}
              trailingDrawdown={dashboard?.planRules.trailingDrawdown}
              riskAnalysis={dashboard?.riskAnalysis}
              isLoading={isLoading}
            />
          </div>

          <DetailedPerformanceRow
            winLoss={dashboard?.winLoss}
            pnlBySymbol={dashboard?.dailyAnalysis.pnlBySymbol}
            pnlByWeekday={dashboard?.dailyAnalysis.pnlByWeekday}
            isLoading={isLoading}
          />
          <TradesTable
            trades={allTrades}
            accounts={allAccountLabels}
            isLoading={isLoading || multiTradesLoading}
          />
        </>
      )}
      <Footer />
    </div>
  );
}
