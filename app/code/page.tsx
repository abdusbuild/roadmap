import type { Metadata } from "next";
import { Playground } from "@/components/Playground";
import { plan } from "@/lib/plan";

export const metadata: Metadata = { title: "Code editor" };

export default function CodePage() {
  return <main className="wrap"><h1>Code editor</h1><Playground schema={plan.schema} /></main>;
}
