"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Home, RefreshCcw } from "lucide-react";
import { Montserrat } from "next/font/google";
import localFont from "next/font/local";

import "./globals.css";
import { Button } from "@/components/ui/button";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const franklinGothic = localFont({
  src: [
    {
      path: "../public/fonts/fonnts.com-Franklin_Gothic_ATF_Lt.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../public/fonts/fonnts.com-Franklin_Gothic_ATF.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/fonnts.com-Franklin_Gothic_ATF_Med.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/fonnts.com-Franklin_Gothic_ATF_Bold.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../public/fonts/fonnts.com-Franklin_Gothic_ATF_Hvy.otf",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-franklin-gothic",
  display: "swap",
});

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
   
    if (process.env.NODE_ENV !== "production") {
      console.error(error);
    } else {
      console.error("[GlobalError] digest:", error.digest ?? "none");
    }
  }, [error]);

  return (
    <html lang="fr">
      <body
        className={`${montserrat.className} ${montserrat.variable} ${franklinGothic.variable} antialiased`}
      >
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-water-green via-white to-lime-green/30 px-6 py-16">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-32 h-80 w-80 animate-pulse rounded-full bg-neon-green/20 blur-3xl" />
            <div
              className="absolute -bottom-44 -left-36 h-[28rem] w-[28rem] rounded-full bg-lime-green/25 blur-3xl"
              style={{ animationDelay: "0.5s" }}
            />
            <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-deep-violet/[0.07] blur-3xl" />
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.4]"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(37, 68, 12, 0.05) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(37, 68, 12, 0.05) 1px, transparent 1px)
                `,
                backgroundSize: "56px 56px",
                maskImage:
                  "radial-gradient(ellipse 80% 70% at 50% 45%, black 20%, transparent 100%)",
              }}
            />
          </div>

          <div className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
            <Link
              href="/"
              className="mb-10 opacity-90 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-green/30 focus-visible:ring-offset-2 focus-visible:ring-offset-water-green rounded-sm"
            >
              <Image
                src="/assets/logos/Logo_vert_neon.png"
                alt="Tickwise"
                width={152}
                height={44}
                className="h-auto w-[140px] sm:w-[152px]"
                draggable={false}
                priority
              />
            </Link>

            <div className="relative w-full">
              <p
                className="text-chapeau mb-3 font-semibold uppercase tracking-[0.28em] text-dark-green/55"
                aria-hidden
              >
                Erreur Critique
              </p>

              <div className="relative isolate min-h-[10rem] sm:min-h-[12rem]">
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-[family-name:var(--font-franklin-gothic)] text-[clamp(4.5rem,18vw,11rem)] font-extrabold leading-none tracking-[-0.06em] text-dark-green/[0.06]"
                >
                  Oups
                </span>

                <h1 className="relative z-[1] text-h1 pb-1 text-dark-green">
                  Une erreur fatale est survenue
                </h1>
              </div>

              <p className="text-body font-medium relative z-[1] mx-auto mt-4 max-w-md text-balance text-dark-green/80">
                Nous sommes désolés, mais une erreur inattendue s'est produite
                au niveau de l'application.
              </p>

              {error.digest && (
                <p className="mt-3 text-xs text-dark-green/35 select-all">
                  Code erreur&nbsp;: {error.digest}
                </p>
              )}
            </div>

            <div className="relative z-[1] mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
              <Button
                onClick={() => reset()}
                size="lg"
                className="h-11 border-0 rounded-3xl bg-dark-green font-semibold text-neon-green shadow-md shadow-dark-green/15 transition hover:bg-dark-green/92"
              >
                <RefreshCcw className="size-4 shrink-0 mr-2" aria-hidden />
                Réessayer
              </Button>
             
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}