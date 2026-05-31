"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function getQueryErrorMessage(err: unknown): string {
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

export function SectionQueryError({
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
    <section
      className="flex flex-col items-center justify-center gap-4 rounded-3xl bg-pale-violet/50 px-6 py-10 text-center shadow-[0_2px_16px_rgb(0,0,0,0.05)]"
      role="alert"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-deep-violet text-white">
        <AlertCircle className="h-6 w-6" aria-hidden />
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
    </section>
  );
}
