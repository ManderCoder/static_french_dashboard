"use client";

import { ShoppingCart, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { MarketDataExchange } from "@/types/rithmic";
import { formatCents } from "@/lib/utils";
import { DATA_FEEDS_CONSTANTS } from "@/constants";

export function PurchaseModal({
  open,
  onOpenChange,
  selectedExchanges,
  fullPackDiscountApplied,
  onConfirm,
  isPending,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedExchanges: MarketDataExchange[];
  fullPackDiscountApplied: boolean;
  onConfirm: () => void;
  isPending: boolean;
}) {
  const subtotalCents = selectedExchanges.reduce((sum, e) => sum + e.pricePerPeriodCents, 0);
  const discountCents = fullPackDiscountApplied ? DATA_FEEDS_CONSTANTS.LVL2_FULL_PACK_DISCOUNT_CENTS : 0;
  const totalCents = Math.max(0, subtotalCents - discountCents);
  const totalLabel = formatCents(totalCents);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 overflow-hidden gap-0">
        <DialogHeader className="pr-10">
          <DialogTitle className="flex items-center gap-2.5">
            <ShoppingCart className="h-5 w-5 text-dark-green shrink-0" />
            Confirmation d&apos;achat — LVL2
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 space-y-2">
          {selectedExchanges.map((ex) => (
            <div
              key={ex.exchange}
              className="flex items-center justify-between rounded-2xl bg-water-green border border-neon-green/30 px-4 py-3.5"
            >
              <div>
                <p className="text-[15px] font-black text-dark-green">{ex.exchange}</p>
                <p className="text-[11px] font-medium text-dark-green/80">{ex.name}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="rounded-md bg-lime-green px-2 py-0.5 text-[10px] font-black tracking-wider text-dark-green">
                  LVL2
                </span>
                <span className="text-[15px] font-black text-dark-green">
                  {formatCents(ex.pricePerPeriodCents)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {fullPackDiscountApplied && (
          <div className="mx-6 mt-3 flex items-center justify-between rounded-2xl border border-neon-green/25 bg-water-green/80 px-4 py-2.5">
            <span className="text-[11px] font-bold text-dark-green/90">
              Réduction pack complet
            </span>
            <span className="text-[12px] font-black tabular-nums text-dark-green">
              − {formatCents(DATA_FEEDS_CONSTANTS.LVL2_FULL_PACK_DISCOUNT_CENTS)}
            </span>
          </div>
        )}

        <div className="mx-6 mt-4 flex items-center justify-between rounded-2xl bg-dark-green px-5 py-4">
          <span className="text-xs font-black uppercase tracking-widest text-neon-green">
            Total
          </span>
          <span className="text-[20px] font-black text-neon-green tabular-nums">
            {totalLabel}
          </span>
        </div>

        <DialogFooter>
          <button
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className={cn(
              "flex-1 rounded-2xl border border-gray-200 bg-white py-3 text-xs font-bold tracking-wide text-dark-green/80 transition-all",
              isPending
                ? "opacity-60 cursor-not-allowed"
                : "hover:bg-gray-50 hover:border-gray-300 cursor-pointer"
            )}
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 rounded-2xl bg-dark-green py-3 text-xs font-bold tracking-wide text-neon-green shadow-md transition-all",
              isPending
                ? "opacity-70 cursor-not-allowed"
                : "hover:bg-dark-green/90 hover:shadow-lg cursor-pointer"
            )}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                TRAITEMENT…
              </>
            ) : (
              <>CONFIRMER L&apos;ACHAT</>
            )}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
