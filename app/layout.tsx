import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import localFont from "next/font/local";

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

export const metadata: Metadata = {
  title: {
    default: "Tickwise",
    template: "%s | Tickwise",
  },
  description: "Tickwise est une plateforme de trading qui vous permet de trader des actions, des options et des contrats à terme.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${montserrat.className} ${montserrat.variable} ${franklinGothic.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
