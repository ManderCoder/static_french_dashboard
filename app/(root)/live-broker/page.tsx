import type { Metadata } from "next";
import LiveBrokerContent from "./live-broker-content";

export const metadata: Metadata = {
  title: "Live broker",
};

export default function Page() {
  return <LiveBrokerContent />;
}
