"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useDeleteAccount } from "@/hooks/account/useDeleteAccount";

export function DeleteAccountHeaderButton({
  accountId,
  displayLabel,
  disabled,
  className,
}: {
  accountId: string;
  displayLabel?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useDeleteAccount();

  const labelSnippet = displayLabel?.trim() || "ce compte";

  return (
    <>
      <button
        type="button"
        disabled={disabled || isPending}
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg  text-deep-violet outline-none transition-colors",
          "hover:border-deep-violet/40 bg-pale-violet/50",
          "focus-visible:border-deep-violet/35 focus-visible:ring-[3px] focus-visible:ring-deep-violet/20",
          "disabled:pointer-events-none disabled:border-gray-200 disabled:bg-gray-50 disabled:text-gray-400",
          "[&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
          className
        )}
        title="Supprimer ce compte"
        aria-label={`Supprimer le compte : ${labelSnippet}`}
      >
        <Trash2 aria-hidden />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[440px] gap-0 border border-deep-violet/10  p-0">
          <DialogHeader className="px-7 pt-8 pb-2 text-left">
            <DialogTitle className="text-deep-violet">Supprimer ce compte&nbsp;?</DialogTitle>
            <DialogDescription className="font-medium  text-sm leading-relaxed text-deep-violet/80 mb-10">
              Cette action retire{" "}
              <span className="font-semibold text-deep-violet">{labelSnippet}</span> de votre tableau
              de bord. Elle est définitive.
              
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col-reverse gap-2 border-t border-deep-violet/10 px-5 py-4 sm:flex-row sm:justify-end sm:gap-3 sm:px-7 sm:py-5">
            <button
              type="button"
              disabled={isPending}
              onClick={() => setOpen(false)}
              className={cn(
                "w-full rounded-xl cursor-pointer border border-deep-violet/15 bg-white px-5 py-2.5 text-sm font-bold text-deep-violet sm:w-auto",
                "transition-colors hover:bg-deep-violet/5",
                "disabled:pointer-events-none disabled:opacity-50"
              )}
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={isPending || !accountId}
              onClick={() => {
                if (!accountId) return;
                mutate(accountId, {
                  onSuccess: () => setOpen(false),
                });
              }}
              className={cn(
                "w-full rounded-xl cursor-pointer bg-deep-violet px-6 py-2.5 text-sm font-bold tracking-wide text-white shadow-md transition-colors sm:w-auto",
                "hover:bg-deep-violet/90",
                "disabled:pointer-events-none disabled:bg-deep-violet/50"
              )}
            >
              {isPending ? "Suppression…" : "Supprimer"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
