import type { Metadata } from "next";
import PaymentContent from "./payment-content";

export const metadata: Metadata = {
  title: "Paiement",
};

export default function Page() {
  return <PaymentContent />;
}
