"use client";

import React, { useState, useMemo, useCallback } from "react";
import { BookOpen, Layers, Eye, EyeOff, Lock, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRithmic, useMarketData, useActivateInstrument } from "@/hooks/rithmic/useRithmic";
import { useMarketDataCheckout } from "@/hooks/checkout/useCheckout";
import type { MarketDataExchange } from "@/types/rithmic";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";

import {
  SectionQueryError,
  getQueryErrorMessage,
} from "@/components/data-feeds/error";
import { Footer } from "@/components/shared/footer";

import { formatCents } from "@/lib/utils";
import { DATA_FEEDS_CONSTANTS } from "@/constants";
import { CopyButton } from "@/components/data-feeds/copy-button";
import { ExchangeCard } from "@/components/data-feeds/exchange-card";
import { PurchaseModal } from "@/components/data-feeds/purchase-modal";
import { RithmicInfoSkeleton, ExchangeCardSkeleton } from "@/components/data-feeds/skeletons";

export default function DataFeedsPage() {
  const {
    data: rithmicData,
    isLoading: rithmicLoading,
    isError: rithmicError,
    error: rithmicErr,
    refetch: refetchRithmic,
    isFetching: rithmicFetching,
  } = useRithmic();
  const {
    data: marketData,
    isLoading: marketLoading,
    isError: marketError,
    error: marketErr,
    refetch: refetchMarket,
    isFetching: marketFetching,
  } = useMarketData();
  const activateInstrument = useActivateInstrument();
  const marketDataCheckout = useMarketDataCheckout();

  const [showPass, setShowPass] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [lvl2State, setLvl2State] = useState<Record<string, boolean>>({});

  const exchanges = useMemo(() => marketData?.exchanges ?? [], [marketData]);

  const activateTob = useCallback(
    (exchange: string) => {
      activateInstrument.mutate({ exchanges: [exchange] });
    },
    [activateInstrument]
  );

  const toggleLvl2 = useCallback((exchange: string) => {
    setLvl2State((prev) => ({ ...prev, [exchange]: !prev[exchange] }));
  }, []);

  const selectedLvl2Exchanges = useMemo<MarketDataExchange[]>(() => {
    return exchanges.filter((e) => !e.level2Active && lvl2State[e.exchange]);
  }, [exchanges, lvl2State]);

  const exchangesWithoutActiveLvl2 = useMemo(
    () => exchanges.filter((e) => !e.level2Active),
    [exchanges]
  );

  const fullPackLvl2Selected =
    exchangesWithoutActiveLvl2.length > 0 &&
    selectedLvl2Exchanges.length === exchangesWithoutActiveLvl2.length;

  const lvl2Count = selectedLvl2Exchanges.length;

  const handleConfirmPurchase = useCallback(() => {
    const exchangesList = selectedLvl2Exchanges.map((e) => e.exchange);
    if (exchangesList.length === 0) return;

    marketDataCheckout.mutate({ exchanges: exchangesList });
  }, [selectedLvl2Exchanges, marketDataCheckout]);

  const isPurchasePending = marketDataCheckout.isPending;

  const lvl2DefaultPrice = exchanges[0]?.pricePerPeriodCents;

  return (
    <div className="space-y-10">
      <PurchaseModal
        open={showModal && lvl2Count > 0}
        onOpenChange={(v) => {
          if (isPurchasePending) return;
          setShowModal(v);
        }}
        selectedExchanges={selectedLvl2Exchanges}
        fullPackDiscountApplied={fullPackLvl2Selected}
        onConfirm={handleConfirmPurchase}
        isPending={isPurchasePending}
      />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-dark-green">RITHMIC</h1>
          <p className="mt-1 text-sm font-medium text-dark-green/70">
            Informations sur vos comptes Rithmic
          </p>
        </div>
        <Image
          src="/assets/logos/market_data_by_rithmic-black.png"
          alt="Tickwise"
          width={200}
          height={50}
          draggable={false}
          className="h-auto w-auto max-lg:hidden object-contain"
        />
      </div>

      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Lock className="h-6 w-6 text-dark-green" />
          <h2 className="text-lg font-black text-dark-green">Informations Rithmic</h2>
        </div>

        {rithmicLoading ? (
          <RithmicInfoSkeleton />
        ) : rithmicError ? (
          <SectionQueryError
            title="Impossible de charger les informations Rithmic"
            message={getQueryErrorMessage(rithmicErr)}
            onRetry={() => void refetchRithmic()}
            isRetrying={rithmicFetching}
          />
        ) : rithmicData ? (
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_4px_24px_rgb(0,0,0,0.05)] sm:p-8">
            <div className="grid grid-cols-1 gap-8 divide-y divide-dark-green/8 sm:grid-cols-2 sm:gap-12 sm:divide-x sm:divide-y-0">
              <div className="space-y-2 pb-8 sm:pb-0 sm:pr-10">
                <p className="text-sm font-bold text-dark-green">Nom d&apos;utilisateur</p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-dark-green">{rithmicData.rithmicUsername}</span>
                  <CopyButton text={rithmicData.rithmicUsername} toastMessage="Nom d'utilisateur copié" />
                </div>
              </div>
              <div className="space-y-2 pt-8 sm:pt-0 sm:pl-10">
                <p className="text-sm font-bold text-dark-green">Mot de passe</p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold tracking-widest text-dark-green">
                    {showPass ? rithmicData.password : "••••••••"}
                  </span>
                  <div className="flex items-center gap-2">
                    <CopyButton text={rithmicData.password} toastMessage="Mot de passe copié" />
                    <button
                      onClick={() => setShowPass((v) => !v)}
                      title={showPass ? "Masquer" : "Afficher"}
                      className="flex h-8 w-8 items-center justify-center cursor-pointer rounded-lg text-deep-violet/60 transition-all duration-200 hover:bg-deep-violet/8 hover:text-deep-violet active:scale-95"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Wifi className="h-6 w-6 text-dark-green" />
          <h2 className="text-lg font-black text-dark-green">Flux de données</h2>
        </div>

        <div className="flex shadow-[0_4px_24px_rgb(0,0,0,0.05)] flex-wrap items-center justify-between gap-4 rounded-3xl bg-white px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-dark-green/10 bg-water-green px-3 py-1">
              <BookOpen className="h-3.5 w-3.5 text-dark-green/60 " />
              <span className="text-xs max-sm:text-[10px] font-semibold text-dark-green/80">
                Top of Book — <span className="font-black text-dark-green">inclus</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-dark-green/10 bg-white px-3 py-1">
              <Layers className="h-3.5 w-3.5 text-dark-green/40" />
              <span className="text-xs max-sm:text-[10px]  font-semibold text-dark-green/50">
                LVL2 — <span className="font-black text-dark-green/80">payant</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 ml-auto">
            {fullPackLvl2Selected && (
              <span className="rounded-xl bg-soft-yellow px-3 py-2 text-[11px] font-bold leading-tight text-bronze shadow-sm sm:max-w-[220px] sm:text-xs">
                Pack complet — {formatCents(DATA_FEEDS_CONSTANTS.LVL2_FULL_PACK_DISCOUNT_CENTS)}
              </span>
            )}
            <button
              type="button"
              onClick={() => lvl2Count > 0 && setShowModal(true)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold tracking-wide transition-all",
                lvl2Count > 0
                  ? "cursor-pointer bg-dark-green text-neon-green shadow-md hover:shadow-lg hover:bg-neon-green hover:text-dark-green"
                  : "cursor-not-allowed bg-dark-green/30 text-neon-green/50"
              )}
            >
              ACHETER ({lvl2Count})
            </button>
          </div>
        </div>

        {marketLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ExchangeCardSkeleton key={i} />
            ))}
          </div>
        ) : marketError ? (
          <SectionQueryError
            title="Impossible de charger les données marché"
            message={getQueryErrorMessage(marketErr)}
            onRetry={() => void refetchMarket()}
            isRetrying={marketFetching}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {exchanges.map((ex) => {
              const isActivatingTob =
                activateInstrument.isPending &&
                activateInstrument.variables?.exchanges.includes(ex.exchange);
              return (
                <ExchangeCard
                  key={ex.exchange}
                  exchangeData={ex}
                  topOfBookActive={ex.topOfBookActive}
                  lvl2Selected={!!lvl2State[ex.exchange]}
                  onActivateTob={() => activateTob(ex.exchange)}
                  onToggleLvl2={() => toggleLvl2(ex.exchange)}
                  isActivatingTob={!!isActivatingTob}
                />
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-neon-green/30 bg-lime-green/40 p-5">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="h-4 w-4 text-dark-green" />
              <p className="text-xs font-black text-dark-green">
                Top of Book (TOB) — inclus
              </p>
            </div>
            <p className="text-xs font-medium leading-relaxed text-dark-green">
              Affiche la meilleure offre et la meilleure demande (bid/ask) en temps réel. Suffisant pour passer des ordres au marché. Activez le TOB sur chaque exchange dont vous tradez les instruments.
            </p>
          </div>

          <div className="rounded-2xl border border-neon-green/30 bg-lime-green/40 p-5">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="h-4 w-4 text-dark-green" />
              <span className="text-[13px] font-black text-dark-green">
                LVL2 (Depth of Market)
                {marketLoading ? (
                  <Skeleton className="inline-block ml-1 h-3 w-16 align-middle" />
                ) : marketError ? (
                  <span className="font-medium text-dark-green/50"> — indisponible</span>
                ) : lvl2DefaultPrice !== undefined ? (
                  <span> — {formatCents(lvl2DefaultPrice)} / 30 jours</span>
                ) : null}
              </span>
            </div>
            <p className="text-xs font-medium leading-relaxed text-dark-green">
              Donne accès à tous les niveaux du carnet d&apos;ordres. Indispensable pour lire la liquidité et trader avec le DOM. Le TOB doit être activé au préalable.
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs font-black uppercase tracking-widest text-dark-green mb-4">
            Mode d&apos;emploi
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { n: 1, text: "Activez le Top of Book sur l'exchange de votre choix en actionnant l'interrupteur TOB (la désactivation n'est pas disponible depuis le tableau de bord)." },
              { n: 2, text: "Si vous souhaitez le carnet d'ordres complet, activez ensuite le LVL2 sur cet exchange." },
              { n: 3, text: "Cliquez sur « Acheter » et confirmez. Vos flux sont activés en quelques instants sur votre compte Rithmic." },
            ].map(({ n, text }) => (
              <div key={n} className="flex items-start gap-3 rounded-2xl border shadow-sm border-gray-200 p-4">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-dark-green text-[11px]  font-black text-neon-green">
                  {n}
                </span>
                <p className="text-xs font-medium leading-relaxed text-dark-green">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
