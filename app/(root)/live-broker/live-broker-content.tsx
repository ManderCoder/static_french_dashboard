"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const STATIC_BROKER_USERNAME = "TW_51BDA955";
const STATIC_BROKER_PASSWORD = "123456aA@";

async function copyToClipboard(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function CopyBrokerButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    const ok = await copyToClipboard(text);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? "Copié" : "Copier"}
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200 cursor-pointer",
        copied
          ? "text-dark-green"
          : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600"
      )}
    >
      {copied ? (
        <Check className="h-4 w-4" strokeWidth={2.5} />
      ) : (
        <Copy className="h-4 w-4" strokeWidth={2} />
      )}
    </button>
  );
}

export default function LiveBrokerPage() {
  const [showPass, setShowPass] = useState(false);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-black tracking-tight text-dark-green">Broker en direct</h1>
        <p className="mt-1 text-sm font-medium text-dark-green/70">
          Informations sur votre compte broker
        </p>
      </header>

      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Lock className="h-6 w-6 text-dark-green" strokeWidth={2} />
          <h2 className="text-lg font-black text-dark-green">Informations broker</h2>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_4px_24px_rgb(0,0,0,0.05)] sm:p-8">
          <div className="grid grid-cols-1 gap-8 divide-y divide-dark-green/8 sm:grid-cols-2 sm:gap-12 sm:divide-x sm:divide-y-0">
            <div className="space-y-2 pb-8 sm:pb-0 sm:pr-10">
              <p className="text-sm font-bold text-dark-green">Nom d&apos;utilisateur</p>
              <div className="flex min-w-0 items-center justify-between gap-3">
                <span className="truncate text-sm font-medium text-dark-green">
                  {STATIC_BROKER_USERNAME}
                </span>
                <CopyBrokerButton text={STATIC_BROKER_USERNAME} />
              </div>
            </div>
            <div className="space-y-2 pt-8 sm:pt-0 sm:pl-10">
              <p className="text-sm font-bold text-dark-green">Mot de passe</p>
              <div className="flex min-w-0 items-center justify-between gap-3">
                <span
                  className={cn(
                    "truncate text-sm text-dark-green",
                    showPass ? "font-medium tracking-normal" : "font-medium tracking-widest"
                  )}
                >
                  {showPass ? STATIC_BROKER_PASSWORD : "••••••••"}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <CopyBrokerButton text={STATIC_BROKER_PASSWORD} />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    title={showPass ? "Masquer" : "Afficher"}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9B86BD] transition-all duration-200 hover:bg-[#9B86BD]/10 hover:text-[#8a75ad] active:scale-95 cursor-pointer"
                  >
                    {showPass ? (
                      <EyeOff className="h-4 w-4" strokeWidth={2} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={2} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
