import type { Metadata } from "next";
import PaymentSuccessContent from "./payment-success-content";

export const metadata: Metadata = {
  title: "Paiement réussi",
};

export default function Page() {
  return <PaymentSuccessContent />;
}
