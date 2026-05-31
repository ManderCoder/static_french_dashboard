"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn, copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";

export function CopyButton({ text, toastMessage = "Copié dans le presse-papiers" }: { text: string; toastMessage?: string }) {
  const [copied, setCopied] = useState(false);
  
  const handleCopy = async () => {
    const ok = await copyToClipboard(text);
    if (!ok) {
      toast.error("Échec de la copie");
      return;
    }
    setCopied(true);
    toast.success(toastMessage, {
      className: "sonner-toast-title-semibold",
    });
    window.setTimeout(() => setCopied(false), 2000);
  };
  
  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? "Copié" : "Copier"}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-200 cursor-pointer",
        copied ? "text-dark-green" : "text-dark-green/40 hover:text-dark-green hover:bg-dark-green/6"
      )}
    >
      {copied ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}
