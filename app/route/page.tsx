import type { Metadata } from "next";
import { RouteMap } from "@/components/RouteMap";
import { plan, summaries } from "@/lib/plan";

export const metadata: Metadata = { title: "Route" };

export default function RoutePage() {
  return <main className="wrap"><h1>Your route to 1 job</h1><RouteMap days={summaries} phases={plan.phases} /></main>;
}
