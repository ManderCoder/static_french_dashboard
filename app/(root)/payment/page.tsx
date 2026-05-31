import type { Metadata } from "next";
import PaymentContent from "./payment-content";

export const metadata: Metadata = {
  title: "Payment",
};

export default function Page() {
  return <PaymentContent />;
}
