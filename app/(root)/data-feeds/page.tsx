import type { Metadata } from "next";
import DataFeedsContent from "./data-feeds-content";

export const metadata: Metadata = {
  title: "Flux de données",
};

export default function Page() {
  return <DataFeedsContent />;
}
