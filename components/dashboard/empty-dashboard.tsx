import { LineChart, TrendingUp, ShieldCheck, ShoppingCart, Clock } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function EmptyDashboardState() {
  return (
    <div className="flex min-h-[600px] w-full flex-col items-center justify-center rounded-[2.5rem] border border-[#2a4d25]/5 bg-white p-8 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] sm:p-12 lg:p-16">
      <div className="relative mb-8 flex h-32 w-32 items-center justify-center">
        <div className="absolute inset-0 animate-pulse rounded-full bg-lime-green/20 blur-xl" />
        <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-lime-green to-[#b9ff99] shadow-lg shadow-lime-green/30">
          <LineChart className="h-10 w-10 text-dark-green" strokeWidth={2} />
        </div>
        
        <div className="absolute -left-4 -top-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-md">
          <TrendingUp className="h-6 w-6 text-neon-green" />
        </div>
        <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-[1rem] bg-dark-green shadow-lg">
          <ShieldCheck className="h-5 w-5 text-white" />
        </div>
      </div>

      <h2 className="mb-4 font-franklin-gothic text-3xl font-black tracking-tight text-dark-green sm:text-4xl">
        Bienvenue sur votre tableau de bord
      </h2>

      <p className="mx-auto mb-10 max-w-lg text-sm leading-relaxed text-dark-green/80  font-medium">
        Il semble que vous n'ayez pas encore de compte de trading actif sur votre tableau de bord.
        Vous avez deux options :
      </p>

      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        <div className="flex flex-col items-center rounded-3xl shadow-lg bg-water-green p-6 transition-colors ">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-lime-green/20 shadow-sm">
            <ShoppingCart className="h-6 w-6 text-dark-green" />
          </div>
          <h3 className="mb-2 font-bold text-dark-green">1. Acheter un compte</h3>
          <p className="text-center text-sm text-dark-green/80  ">
            Si vous n'avez pas encore de compte, découvrez nos offres et lancez-vous dès aujourd'hui.
          </p>
        </div>

        <div className="flex flex-col items-center rounded-3xl shadow-lg bg-water-green p-6 transition-colors ">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-lime-green/20 shadow-sm">
            <Clock className="h-6 w-6 text-dark-green" />
          </div>
          <h3 className="mb-2 font-bold text-dark-green">2. Compte en cours de création</h3>
          <p className="text-center text-sm text-dark-green/80  ">
            Vous avez déjà acheté un compte ? Il est en cours de configuration et sera bientôt disponible.
          </p>
        </div>
      </div>

      <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:justify-center">
        <Link 
          href="/offers" 
          className="group transition-all duration-200 relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full bg-dark-green px-8 py-4 font-bold text-neon-green transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-dark-green focus:ring-offset-2"
        >
          <ShoppingCart className="h-5 w-5" />
          <span>Découvrir nos offres</span>
        </Link>
      </div>
    </div>
  );
}
