import type { Metadata } from "next";
import ResetPasswordContent from "./reset-password-content";

export const metadata: Metadata = {
  title: "Réinitialiser le mot de passe",
};

export default function Page() {
  return <ResetPasswordContent />;
}
