"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  ArrowLeft,
  AlertCircle,
  LayoutDashboard,
  Receipt,
  Calendar,
  CreditCard,
  Hash,
  Wallet,
  BadgeCheck,
  Clock,
  ShieldCheck,
  XCircle,
  Cog,
} from "lucide-react";
import { usePayment } from "@/hooks/rithmic/usePayment";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

type OrderStatus =
  | "Pending"
  | "CheckoutSent"
  | "CheckoutSuccess"
  | "Paid"
  | "Provisioning"
  | "Completed"
  | "Failed";

const STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string;
    icon: React.ElementType;
    pill: string;
    ring: string;
    glow: string;
  }
> = {
  Pending: {
    label: "En attente de paiement",
    icon: Clock,
    pill: "bg-soft-yellow text-bronze",
    ring: "bg-soft-yellow shadow-soft-yellow/40",
    glow: "radial-gradient(circle, #fffc9c 0%, transparent 70%)",
  },
  CheckoutSent: {
    label: "Redirigé vers la page de paiement",
    icon: CreditCard,
    pill: "bg-lavender text-deep-violet",
    ring: "bg-lavender shadow-lavender/40",
    glow: "radial-gradient(circle, #fbcfff 0%, transparent 70%)",
  },
  CheckoutSuccess: {
    label: "Paiement reçu, confirmation bancaire en cours",
    icon: CheckCircle2,
    pill: "bg-soft-yellow text-bronze",
    ring: "bg-soft-yellow shadow-soft-yellow/40",
    glow: "radial-gradient(circle, #fffc9c 0%, transparent 70%)",
  },
  Paid: {
    label: "Paiement définitivement confirmé",
    icon: CheckCircle2,
    pill: "bg-neon-green text-dark-green",
    ring: "bg-neon-green shadow-neon-green/40",
    glow: "radial-gradient(circle, #b9ff99 0%, transparent 70%)",
  },
  Provisioning: {
    label: "Création de votre compte Rithmic...",
    icon: Cog,
    pill: "bg-lime-green text-dark-green",
    ring: "bg-lime-green shadow-lime-green/40",
    glow: "radial-gradient(circle, #ddffb7 0%, transparent 70%)",
  },
  Completed: {
    label: "Compte actif",
    icon: ShieldCheck,
    pill: "bg-neon-green text-dark-green",
    ring: "bg-neon-green shadow-neon-green/40",
    glow: "radial-gradient(circle, #b9ff99 0%, transparent 70%)",
  },
  Failed: {
    label: "Échec du paiement",
    icon: XCircle,
    pill: "bg-red-100 text-red-700",
    ring: "bg-red-100 shadow-red-200/60",
    glow: "radial-gradient(circle, #fecaca 0%, transparent 70%)",
  },
};

const FALLBACK_STATUS: (typeof STATUS_CONFIG)[OrderStatus] = {
  label: "Statut inconnu",
  icon: BadgeCheck,
  pill: "bg-dark-green/10 text-dark-green",
  ring: "bg-dark-green/10 shadow-transparent",
  glow: "radial-gradient(circle, #efffe7 0%, transparent 70%)",
};

function formatAmount(cents: number, currency: string) {
  const amount = cents / 100;
  try {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function BackgroundOrbs({ glow }: { glow: string }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute -top-32 -right-32 h-96 w-96 rounded-full opacity-30 transition-all duration-700"
        style={{ background: glow, filter: "blur(60px)" }}
      />
      <div
        className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full opacity-20"
        style={{
          background: "radial-gradient(circle, #fbcfff 0%, transparent 70%)",
          filter: "blur(50px)",
        }}
      />
    </div>
  );
}

function StatusRing({ status }: { status: string }) {
  const config =
    STATUS_CONFIG[status as OrderStatus] ?? FALLBACK_STATUS;
  const Icon = config.icon;

  return (
    <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
      <span
        className="absolute inset-0 rounded-full transition-all duration-700"
        style={{
          background: config.glow,
          animation: "statusPing 2.4s cubic-bezier(0, 0, 0.2, 1) infinite",
          opacity: 0.55,
        }}
      />

      <span
        className={cn(
          "relative flex h-20 w-20 items-center justify-center rounded-full shadow-lg transition-all duration-700",
          config.ring,
        )}
      >
        <Icon className="h-8 w-8" strokeWidth={2.5} />
      </span>
      <style>{`
        @keyframes statusPing {
          75%, 100% { transform: scale(1.6); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const config =
    STATUS_CONFIG[status as OrderStatus] ?? FALLBACK_STATUS;
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5",
        "text-xs font-bold  shadow-sm",
        config.pill,
      )}
    >
      {config.label}
    </span>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
  mono = false,
  highlight = false,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <div className="flex items-center gap-3">

        <span className="text-sm font-medium text-dark-green/80">{label}</span>
      </div>
      <span
        className={cn(
          "max-w-[55%] text-right text-sm font-black text-dark-green",
          mono && "truncate font-mono text-xs font-semibold tracking-tight",
          highlight &&
          "rounded-full bg-neon-green px-3 py-0.5 text-xs font-black uppercase tracking-widest text-dark-green",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-8 rounded-xl bg-dark-green/8" />
        <Skeleton className="h-4 w-24 rounded-lg bg-dark-green/8" />
      </div>
      <Skeleton className="h-4 w-32 rounded-lg bg-dark-green/8" />
    </div>
  );
}

function DashedDivider() {
  return (
    <div className="relative my-2">
      <div className="h-px w-full border-t border-dashed border-dark-green/10" />
      <div className="absolute inset-y-0 -left-8 flex items-center">
        <div className="h-4 w-4 rounded-full bg-gray-100" />
      </div>
      <div className="absolute inset-y-0 -right-8 flex items-center">
        <div className="h-4 w-4 rounded-full bg-gray-100" />
      </div>
    </div>
  );
}

function MissingOrderState() {
  return (
    <div
      className={cn(
        "mx-auto max-w-md overflow-hidden rounded-3xl border border-amber-200",
        "bg-gradient-to-br from-amber-50 to-orange-50 p-8 text-center shadow-xl",
      )}
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100">
        <AlertCircle className="h-8 w-8 text-amber-600" />
      </div>
      <h1 className="mt-5 text-xl font-black tracking-tight text-dark-green">
        Référence manquante
      </h1>
      <p className="mt-2 text-sm font-medium leading-relaxed text-dark-green/60">
        Ouvrez cette page depuis la confirmation de paiement ou revenez aux
        offres pour créer une commande.
      </p>
      <Link
        href="/offers"
        className={cn(
          "mt-6 inline-flex items-center gap-2 rounded-2xl bg-dark-green px-6 py-3",
          "text-sm font-black text-neon-green transition-all duration-200",
          "hover:bg-dark-green/90 hover:shadow-lg hover:shadow-dark-green/20",
        )}
      >
        <ArrowLeft className="h-4 w-4" />
        Retour aux offres
      </Link>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="space-y-4 py-6 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
        <AlertCircle className="h-7 w-7 text-red-500" />
      </div>
      <p className="text-sm font-semibold text-red-600">{message}</p>
      <Link
        href="/offers"
        className="inline-flex items-center gap-2 text-sm font-bold text-dark-green underline-offset-4 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour aux offres
      </Link>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-4">
        <Skeleton className="h-28 w-28 rounded-full bg-dark-green/8" />
        <Skeleton className="h-7 w-48 rounded-xl bg-dark-green/8" />
        <Skeleton className="h-4 w-64 rounded-lg bg-dark-green/8" />
        <Skeleton className="h-7 w-32 rounded-full bg-dark-green/8" />
      </div>
      <DashedDivider />
      <div className="space-y-0 divide-y divide-dark-green/6">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
      <DashedDivider />
      <div className="flex flex-col gap-3 pt-1">
        <Skeleton className="h-12 w-full rounded-2xl bg-dark-green/12" />
        <Skeleton className="h-11 w-full rounded-2xl bg-dark-green/8" />
      </div>
    </div>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = useMemo(
    () => searchParams.get("orderId")?.trim() || undefined,
    [searchParams],
  );

  const { data, isLoading, isError, error, isSuccess } = usePayment(orderId);

  if (!orderId) return <MissingOrderState />;

  const statusConfig =
    STATUS_CONFIG[(data?.status ?? "") as OrderStatus] ?? FALLBACK_STATUS;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-3">
      <BackgroundOrbs glow={isSuccess && data ? statusConfig.glow : STATUS_CONFIG.Paid.glow} />

      <div
        className={cn(
          "overflow-hidden rounded-[2rem] border border-dark-green/8",
          "bg-white shadow-[0_8px_40px_rgba(37,68,12,0.10)]",
        )}
      >
        <div className="p-8">
          {isLoading && <LoadingSkeleton />}

          {isError && (
            <ErrorState
              message={error?.message ?? "Impossible de charger la commande."}
            />
          )}

          {isSuccess && data && (
            <div className="space-y-6">
              <div className="flex flex-col items-center gap-4 text-center">
                <StatusRing status={data.status} />

                <div className="space-y-1">
                  <h1 className="text-2xl font-black tracking-tight text-dark-green">
                    {data.status === "Failed"
                      ? "Échec du paiement"
                      : data.status === "Completed"
                        ? "Compte actif"
                        : data.status === "Provisioning"
                          ? "Création en cours..."
                          : "Paiement confirmé !"}
                  </h1>
                  <p className="text-sm font-medium text-dark-green/80">
                    {data.status === "Failed"
                      ? "Une erreur s'est produite lors du traitement."
                      : data.status === "Completed"
                        ? "Votre compte Rithmic est prêt à être utilisé."
                        : data.status === "Provisioning"
                          ? "Votre compte Rithmic est en cours de création."
                          : data.status === "CheckoutSuccess"
                            ? "Confirmation bancaire en cours, veuillez patienter."
                            : "Votre commande a été traitée avec succès."}
                  </p>
                </div>

                <StatusPill status={data.status} />
              </div>

              <DashedDivider />

              <div className="space-y-0 divide-y divide-dark-green/6">
                <DetailRow icon={Hash} label="N° commande" value={data.orderId} mono />
                <DetailRow
                  icon={CreditCard}
                  label="Plan"
                  value={data.planCode}
                  highlight
                />
                <DetailRow
                  icon={Wallet}
                  label="Montant payé"
                  value={
                    <span className="text-base font-black text-dark-green">
                      {formatAmount(data.amountInCents, data.currency)}
                    </span>
                  }
                />
                <DetailRow
                  icon={Calendar}
                  label="Créée le"
                  value={formatDate(data.createdAtUtc)}
                />
                {data.paidAtUtc && (
                  <DetailRow
                    icon={Receipt}
                    label="Payée le"
                    value={formatDate(data.paidAtUtc)}
                  />
                )}
                {data.tradingAccountId && (
                  <DetailRow
                    icon={LayoutDashboard}
                    label="Compte trading"
                    value={data.tradingAccountId}
                    mono
                  />
                )}
              </div>

              <DashedDivider />

              <div className="flex flex-col gap-3 pt-1">
                {data.status !== "Failed" && (
                  <Link
                    href="/dashboard"
                    className={cn(
                      "flex w-full items-center justify-center gap-2.5 rounded-2xl",
                      "bg-dark-green py-3.5 text-sm font-black text-neon-green",
                      "transition-all duration-200 hover:bg-dark-green/90",
                      "hover:shadow-lg hover:shadow-dark-green/25",
                    )}
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Accéder au tableau de bord
                  </Link>
                )}

                <Link
                  href="/offers"
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-2xl",
                    "border border-dark-green/15 bg-white py-3 text-sm font-bold text-dark-green",
                    "transition-all duration-200 hover:border-dark-green/30 hover:bg-water-green",
                  )}
                >
                  <ArrowLeft className="h-4 w-4" />
                  {data.status === "Failed" ? "Réessayer" : "Retour aux offres"}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PaymentSuccessFallback() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center gap-4 py-20">
      <div className="relative">
        <div className="h-14 w-14 rounded-full border-2 border-neon-green/30" />
        <Loader2 className="absolute inset-0 m-auto h-8 w-8 animate-spin text-dark-green" />
      </div>
      <p className="text-sm font-semibold text-dark-green/60">Chargement…</p>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="relative flex min-h-[80vh] flex-col items-center justify-center px-4 py-12">
      <Suspense fallback={<PaymentSuccessFallback />}>
        <PaymentSuccessContent />
      </Suspense>
    </div>
  );
}
