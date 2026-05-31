import type { Metadata } from "next";
import ForgotPasswordContent from "./forgot-password-content";

export const metadata: Metadata = {
  title: "Forgot password",
};

export default function Page() {
  return <ForgotPasswordContent />;
}
