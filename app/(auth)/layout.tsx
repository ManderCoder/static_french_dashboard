import Image from "next/image";
import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="h-svh min-h-0 flex flex-col lg:flex-row relative overflow-hidden bg-gradient-to-br from-water-green via-white to-lime-green/30">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-neon-green/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-lime-green/30 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-water-green/40 rounded-full blur-3xl" />
      </div>

      <div className="hidden h-svh shrink-0 overflow-hidden lg:flex lg:w-[45%] relative z-10">
        <div className="w-full h-full relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-dark-green/90 via-transparent to-transparent" />

          <div className="relative z-10 flex items-center justify-center h-full">
            <Image
              src="/assets/images/wave.jpeg"
              alt="image d'arrière-plan"
              width={500}
              height={500}
              className="absolute top-0 right-0 h-full w-full object-cover object-right"
              draggable={false}
            />
            
            <div className="flex flex-col items-center relative text-center mt-20">
              <div className="mb-8">
                <Image
                  src="/assets/logos/Logo_vert_neon.png"
                  alt="Tickwise"
                  width={152}
                  height={44}
                  className="w-auto m-auto mb-14 h-auto"
                  draggable={false}
                />
                <h1 className="text-5xl md:text-6xl font-extrabold mb-4 leading-tight text-water-green tracking-tight">
                  Maîtrisez les
                  <br />
                  <span className="text-water-green">Marchés</span>
                </h1>
                <p className="text-lg font-medium text-water-green max-w-md leading-relaxed">
                Bénéficiez d’outils avancés et d’analyses en temps réel pour faire évoluer votre trading avec discipline.
                </p>
              
              </div>
            </div>
            
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 w-full flex flex-col overflow-y-auto relative z-10">
        <div className="flex min-h-full w-full flex-col items-center bg-water-green sm:px-8 py-8">
          <div className="flex-1" />
          {children}
          <div className="flex-1" />
        </div>
      </div>
    </div>
  );
}
