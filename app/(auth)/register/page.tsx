import type { Metadata } from "next";
import RegisterContent from "./register-content";

export const metadata: Metadata = {
  title: "Inscription",
};

export default function Page() {
  return <RegisterContent />;
}
