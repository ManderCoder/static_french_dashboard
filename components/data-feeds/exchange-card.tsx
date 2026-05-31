"use client";

import { BookOpen, Layers, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MarketDataExchange } from "@/types/rithmic";
import { formatCents } from "@/lib/utils";

function TobToggle({
  checked,
  onChange,
  disabled,
  pending,
}: {
  checked: boolean;
  onChange?: () => void;
  disabled?: boolean;
  pending?: boolean;
}) {
  const isLocked = disabled || pending;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-busy={pending}
      onClick={isLocked ? undefined : onChange}
      disabled={isLocked}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border-2 transition-colors duration-200 focus:outline-none",
        checked ? "bg-neon-green border-neon-green" : "bg-gray-200 border-gray-200",
        isLocked ? "cursor-not-allowed opacity-90" : "cursor-pointer"
      )}
    >
      {pending ? (
        <span className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-2.5 w-2.5 animate-spin text-dark-green/70" aria-hidden />
        </span>
      ) : (
        <span className={cn(
          "inline-block h-3 w-3 rounded-full shadow-sm transition-transform duration-200",
          checked ? "translate-x-[17px] bg-dark-green" : "translate-x-[2px] bg-white"
        )} />
      )}
    </button>
  );
}

function ActiveDot({ active }: { active: boolean }) {
  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      {active && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-green opacity-60" />}
      <span className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", active ? "bg-neon-green" : "bg-gray-300")} />
    </span>
  );
}

export function ExchangeCard({
  exchangeData,
  topOfBookActive,
  lvl2Selected,
  onActivateTob,
  onToggleLvl2,
  isActivatingTob,
}: {
  exchangeData: MarketDataExchange;
  topOfBookActive: boolean;
  lvl2Selected: boolean;
  onActivateTob: () => void;
  onToggleLvl2: () => void;
  isActivatingTob: boolean;
}) {
  const priceLabel = formatCents(exchangeData.pricePerPeriodCents);
  const lvl2AlreadyActive = exchangeData.level2Active;
  const lvl2Selectable =
    topOfBookActive && exchangeData.canActivateLevel2 && !lvl2AlreadyActive;

  return (
    <div className={cn(
      "relative flex flex-col rounded-2xl border bg-white transition-all duration-200 overflow-hidden",
      topOfBookActive ? "border-dark-green/15 shadow-[0_2px_12px_rgba(37,68,12,0.08)]" : "border-gray-200"
    )}>
      <div className="flex items-start justify-between px-5 pt-5 pb-3">
        <div>
          <p className={cn(
            "text-2xl font-black tracking-tight leading-none",
            topOfBookActive ? "text-dark-green" : "text-dark-green/40"
          )}>
            {exchangeData.exchange}
          </p>
          <p className={cn(
            "mt-1 text-xs font-medium",
            topOfBookActive ? "text-dark-green/55" : "text-dark-green/30"
          )}>
            {exchangeData.name}
          </p>
        </div>
        <ActiveDot active={topOfBookActive} />
      </div>

      <div className="mx-4 border-t border-gray-100" />

      <div className={cn(
        "flex items-center justify-between px-4 py-3 mx-1 mt-2 mb-1 rounded-xl transition-colors duration-200",
        topOfBookActive ? "bg-dark-green" : "bg-gray-50"
      )}
      >
        <div className="flex items-center gap-2">
          <BookOpen className={cn(
            "h-3.5 w-3.5 shrink-0",
            topOfBookActive ? "text-neon-green" : "text-dark-green/50"
          )} />
          <span className={cn(
            "text-xs font-bold",
            topOfBookActive ? "text-neon-green" : "text-dark-green/60"
          )}>
            Top of Book
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn(
            "text-[11px] font-semibold",
            topOfBookActive ? "text-neon-green/70" : "text-dark-green/40"
          )}>
            {topOfBookActive ? "Actif" : "Inclus"}
          </span>
          <TobToggle
            checked={topOfBookActive}
            onChange={topOfBookActive ? undefined : onActivateTob}
            disabled={topOfBookActive}
            pending={!topOfBookActive && isActivatingTob}
          />
        </div>
      </div>

      {lvl2AlreadyActive ? (
        <div className="flex items-center justify-between px-4 py-3 mx-1 mb-2 rounded-xl bg-lime-green cursor-default">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 shrink-0 text-dark-green" />
            <span className="text-xs font-bold text-dark-green">LVL2</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-soft-dark-green" strokeWidth={2.5} />
            <span className="text-[11px] font-bold text-dark-green">Actif</span>
          </div>
        </div>
      ) : (
        <div
          onClick={lvl2Selectable ? onToggleLvl2 : undefined}
          className={cn(
            "flex items-center justify-between px-4 py-3 mx-1 mb-2 rounded-xl transition-colors duration-200",
            !lvl2Selectable && "cursor-not-allowed",
            lvl2Selectable && !lvl2Selected && "cursor-pointer hover:bg-gray-50",
            lvl2Selectable && lvl2Selected && "cursor-pointer bg-lime-green"
          )}
        >
          <div className="flex items-center gap-2">
            <Layers className={cn(
              "h-3.5 w-3.5 shrink-0",
              lvl2Selected ? "text-dark-green" : lvl2Selectable ? "text-dark-green/50" : "text-dark-green/25"
            )} />
            <span className={cn(
              "text-xs font-bold",
              lvl2Selected ? "text-dark-green" : lvl2Selectable ? "text-dark-green/60" : "text-dark-green/30"
            )}>
              LVL2
            </span>
          </div>
          <div className="flex items-center gap-2">
            {lvl2Selected && (
              <Check className="h-3.5 w-3.5 text-soft-dark-green" strokeWidth={2.5} />
            )}
            <span className={cn(
              "text-[11px] font-bold",
              lvl2Selected ? "text-dark-green" : lvl2Selectable ? "text-dark-green/50" : "text-dark-green/25"
            )}>
              {lvl2Selected ? priceLabel : `Sélectionner ${priceLabel}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
