import type { Metadata } from "next";
import DashboardContent from "./dashboard-content";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

export default function Page() {
  return <DashboardContent />;
}
