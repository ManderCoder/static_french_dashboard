import type { Metadata } from "next";
import SettingsContent from "./settings-content";

export const metadata: Metadata = {
  title: "Paramètres",
};

export default function Page() {
  return <SettingsContent />;
}
