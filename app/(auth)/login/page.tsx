import type { Metadata } from "next";
import LoginContent from "./login-content";

export const metadata: Metadata = {
  title: "Login",
};

export default function Page() {
  return <LoginContent />;
}
