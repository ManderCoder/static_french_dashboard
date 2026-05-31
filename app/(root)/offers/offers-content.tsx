"use client";

import React, { useState } from "react";
import { Check, Sparkles, ArrowRight, Loader2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { usePlans } from "@/hooks/offers/usePlan";
import type { PlanData } from "@/types/plan";
import { Skeleton } from "@/components/ui/skeleton";
import { useCheckout } from "@/hooks/checkout/useCheckout";
import {
  SectionQueryError,
  getQueryErrorMessage,
} from "@/components/data-feeds/error";
import { safeExternalUrl } from "@/lib/safe-url";

import { toast } from "sonner";

type TierKey = "Starter" | "Pro" | "Expert";

const TIER_PRICES: Record<TierKey, number> = {
  Starter: 190,
  Pro: 290,
  Expert: 490,
};

const PLAN_CODES: Record<TierKey, string> = {
  Starter: "STARTER_EVALUATION",
  Pro: "PRO_EVALUATION",
  Expert: "EXPERT_EVALUATION",
};

interface StageRow {
  label: string;
  value: string;
  highlight?: boolean;
  tooltip?: string;
}

interface StagePlan {
  tag: string;
  title: string;
  subtitle: string;
  rows: StageRow[];
  dark?: boolean;
}

function mapApiPlanToStageCard(apiPlan: PlanData, stepNumber: number): StagePlan {
  const isBroker = apiPlan.stage === "Broker";

  const formatCurrency = (val: number | null) => (val === 0 ? "$0" : val ? `$${val.toLocaleString()}` : "aucun");

  return {
    tag: `ÉTAPE ${stepNumber}`,
    title: apiPlan.stage.toUpperCase(),
    subtitle: isBroker
      ? "Compte pro financé avec conditions optimales"
      : apiPlan.stage === "Preparation"
        ? "Validation finale avant le compte financé"
        : "Phase d'évaluation pour traders expérimentés",
    dark: isBroker,
    rows: [
      { 
        label: "Solde initial", 
        value: formatCurrency(apiPlan.startingBalance),
        tooltip: apiPlan.stage === "Evaluation" 
          ? "Votre compte d'évaluation démarre à 0$. Il s'agit d'un environnement de simulation : ce qui est évalué, c'est uniquement votre capacité à générer des profits, sans solde artificiel." 
          : undefined
      },
      { label: "Contrats", value: apiPlan.contractLimit.toString() },
      {
        label: isBroker ? "Solde minimum" : "Solde final",
        value: isBroker ? formatCurrency(apiPlan.minimumBalance) : formatCurrency(apiPlan.finalBalance)
      },
      {
        label: "Drawdown traînant",
        value: formatCurrency(apiPlan.trailingDrawdown),
        highlight: isBroker
      },
      {
        label: "Perte quotidienne",
        value: formatCurrency(apiPlan.dailyLossLimit),
        highlight: isBroker
      },
      {
        label: isBroker ? "Objectif de profit" : "Jours de trading minimum",
        value: isBroker ? "aucun" : (apiPlan.requiredProfitableTradingDays?.toString() || "aucun"),
        highlight: isBroker
      },
      {
        label: "Données",
        value: isBroker ? "Acheté par le trader" : "Incluses"
      },
    ]
  };
}

function StageCard({ stage }: { stage: StagePlan }) {
  return (
    <div
      className={cn(
        "relative flex flex-col rounded-3xl p-6 transition-all duration-300",
        "bg-white border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.06)]"
      )}
    >
      <div className="flex items-center justify-between mb-5">
        <span
          className="inline-flex items-center rounded-full px-3 py-1 text-[10px] font-black tracking-widest uppercase bg-lime-green/60 text-dark-green"
        >
          {stage.tag}
        </span>
      </div>

      <h3 className="text-2xl font-black tracking-tight mb-1 text-dark-green">
        {stage.title}
      </h3>
      <p className="text-xs font-medium mb-5 leading-snug text-dark-green/60">
        {stage.subtitle}
      </p>

      <div
        className={cn(
          "w-full h-px mb-5",
          stage.dark ? "bg-white/10" : "bg-gray-100"
        )}
      />

      <div className="flex flex-col gap-3">
        {stage.rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Check
                className="h-3.5 w-3.5 flex-shrink-0 text-dark-green/50"
                strokeWidth={2.5}
              />
              <span className="text-xs font-medium truncate text-dark-green/70">
                {row.label}
              </span>
              {row.tooltip && (
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-dark-green/50 hover:text-dark-green cursor-pointer transition-colors" />
                    </TooltipTrigger>
                    <TooltipContent 
                      className="w-[280px] rounded-2xl p-3 text-xs z-50 leading-relaxed font-medium text-center shadow-[0_4px_20px_rgba(0,0,0,0.08)] bg-white text-dark-green border border-gray-100"
                      arrowClassName="fill-white"
                    >
                      {row.tooltip}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
            <span className="text-xs font-black flex-shrink-0 text-dark-green">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StageCardSkeleton() {
  return (
    <div className="relative flex flex-col rounded-3xl p-6 transition-all duration-300 bg-white border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-between mb-5">
        <Skeleton className="h-6 w-16 rounded-full bg-gray-100" />
      </div>

      <Skeleton className="h-8 w-3/4 mb-1 rounded-lg bg-gray-100" />
      <Skeleton className="h-4 w-full mb-5 rounded-lg bg-gray-100" />

      <div className="w-full h-px mb-5 bg-gray-100" />

      <div className="flex flex-col gap-3">
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Skeleton className="h-3.5 w-3.5 rounded-full flex-shrink-0 bg-gray-100" />
              <Skeleton className="h-3 w-32 rounded-lg bg-gray-100" />
            </div>
            <Skeleton className="h-3 w-12 rounded-lg bg-gray-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OffersPage() {
  const [activeTier, setActiveTier] = useState<TierKey>("Starter");
  const {
    data: allPlans,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = usePlans();

  const checkout = useCheckout();
  const isPending = checkout.isPending;



  const handleChoosePlan = () => {
    checkout.mutate(
      { planCode: PLAN_CODES[activeTier] },
      {
        onSuccess: (data) => {
          const safeUrl = safeExternalUrl(data.purchaseUrl);
          if (!safeUrl) {
            toast.error("Erreur lors de la création du lien de paiement", {
              description:
                "Le lien de paiement n'a pas pu être généré. Veuillez réessayer ou contacter le support.",
            });
            return;
          }

          toast.success("Commande créée avec succès");

          window.location.href = safeUrl;
        },
        onError: (err) => {
          toast.error("Échec de la création de commande", {
            description: err.message,
          });
        },
      }
    );
  };

  const tierPlans = allPlans ? allPlans.filter((p) => p.tier === activeTier && !p.code.includes("DEV_TEST")) : [];

  const stageOrder: Record<string, number> = { Evaluation: 1, Preparation: 2, Broker: 3 };
  tierPlans.sort((a, b) => (stageOrder[a.stage] || 99) - (stageOrder[b.stage] || 99));

  const displayStages = tierPlans.map((plan, index) => mapApiPlanToStageCard(plan, index + 1));
  const currentPrice = TIER_PRICES[activeTier];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl max-lg:text-center font-black tracking-tight text-dark-green">
          Offres
        </h1>
        <p className="mt-1 text-sm font-medium text-dark-green/70 max-lg:text-center">
          Sélectionnez votre plan et démarrez votre parcours de trader financé.
        </p>
      </div>

      <div className="flex flex-col items-center text-center gap-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-dark-green/15 bg-white px-4 py-2 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-dark-green" />
          <span className="text-xs font-bold text-dark-green tracking-wide">
            Offres exclusives pour traders ambitieux
          </span>
        </div>

        <div>
          <h2 className="text-3xl font-black tracking-tight text-dark-green">
            Choisissez votre parcours
          </h2>
          <p className="mt-3 text-sm font-medium text-dark-green/70 max-w-sm mx-auto leading-relaxed">
            Trois étapes pour devenir un trader financé. Sélectionnez
            le plan adapté à votre niveau.
          </p>
        </div>

        <div className="inline-flex items-center rounded-full border border-gray-200 bg-white p-1 shadow-sm gap-1">
          {(["Starter", "Pro", "Expert"] as TierKey[]).map((tierName) => (
            <button
              key={tierName}
              onClick={() => setActiveTier(tierName)}
              className={cn(
                "rounded-full cursor-pointer px-6 py-2 text-sm font-bold transition-all duration-200",
                activeTier === tierName
                  ? "bg-dark-green text-neon-green shadow-md"
                  : "text-dark-green/60 hover:text-dark-green"
              )}
            >
              {tierName === "Starter" ? "Débutant" : tierName}
            </button>
          ))}
        </div>

        <div className="flex flex-col items-center gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black tracking-tight text-dark-green">
              ${currentPrice}
            </span>
            <span className="font-medium text-dark-green/50">
              / unique
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-soft-yellow px-4 py-1.5">
            <span className="text-xs font-bold text-bronze">
              Paiement unique • 3 étapes incluses
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {isError ? (
          <div className="md:col-span-3">
            <SectionQueryError
              title="Impossible de charger les offres"
              message={getQueryErrorMessage(error)}
              onRetry={() => void refetch()}
              isRetrying={isFetching}
            />
          </div>
        ) : isLoading ? (
          <>
            <StageCardSkeleton />
            <StageCardSkeleton />
            <StageCardSkeleton />
          </>
        ) : (
          displayStages.map((stage) => (
            <StageCard key={stage.tag} stage={stage} />
          ))
        )}
      </div>

      {!isError && (
        <div className="flex flex-col items-center gap-3 pb-6">
          <button
            onClick={handleChoosePlan}
            disabled={isPending || isLoading}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-2xl bg-dark-green px-10 py-4 text-sm font-black tracking-wide text-neon-green shadow-lg transition-all duration-200",
              isPending || isLoading
                ? "opacity-70 cursor-not-allowed"
                : "hover:text-dark-green hover:bg-lime-green hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
            )}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Création de la commande…
              </>
            ) : (
              <>
                Choisir mon plan
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
