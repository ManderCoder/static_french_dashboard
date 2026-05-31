import type { Metadata } from "next";
import ResetPasswordContent from "./reset-password-content";

export const metadata: Metadata = {
  title: "Reset password",
};

export default function Page() {
  return <ResetPasswordContent />;
}
