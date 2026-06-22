import type { Metadata } from "next";
import ForgotPasswordContent from "./forgot-password-content";

export const metadata: Metadata = {
  title: "Mot de passe oublié",
};

export default function Page() {
  return <ForgotPasswordContent />;
}
