import type { Metadata } from "next";
import PaymentSuccessContent from "./payment-success-content";

export const metadata: Metadata = {
  title: "Payment success",
};

export default function Page() {
  return <PaymentSuccessContent />;
}
