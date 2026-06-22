import type { Metadata } from "next";
import LiveBrokerContent from "./live-broker-content";

export const metadata: Metadata = {
  title: "Broker en direct",
};

export default function Page() {
  return <LiveBrokerContent />;
}
