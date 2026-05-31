import type { Metadata } from "next";
import OffersContent from "./offers-content";

export const metadata: Metadata = {
  title: "Offers",
};

export default function Page() {
  return <OffersContent />;
}
