import Image from "next/image";

export function Footer() {
  return (
    <footer className="w-full flex flex-col items-center justify-center py-8 px-4 mt-12 sm:mt-16">
      <div className="flex flex-col items-center gap-4 mb-6">
        <Image
          src="/assets/logos/trading-rithmic-logo.png"
          alt="Rithmic Market Data Trading Infrastructure"
          width={400}
          height={60}
          className="object-contain"
          draggable={false}
        />
        <Image
          src="/assets/logos/omne-logo.png"
          alt="Powered by OMNE"
          width={200}
          height={40}
          className="object-contain"
          draggable={false}
        />
      </div>
      
      <div className="text-center  font-medium text-xs text-dark-green/80 leading-relaxed max-w-4xl mx-auto space-y-0.5">
        <p>THE R | API+ SOFTWARE IS COPYRIGHT © 2026 BY RITHMIC, LLC. ALL RIGHTS RESERVED.</p>
        <p>TRADING PLATFORM BY RITHMIC™ IS A TRADEMARK OF RITHMIC, LLC. ALL RIGHTS RESERVED.</p>
        <p>THE OMNE™ SOFTWARE IS COPYRIGHT © 2026 BY OMNESYS, LLC AND OMNESYS TECHNOLOGIES, INC. ALL RIGHTS RESERVED.</p>
        <p>POWERED BY OMNE™ IS A TRADEMARK OF OMNESYS, LLC AND OMNESYS TECHNOLOGIES, INC. ALL RIGHTS RESERVED.</p>
      </div>
    </footer>
  );
}
