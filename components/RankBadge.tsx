import type { Rank } from "@/lib/plan";

export const RANKS: Record<Rank, { label: string; about: string }> = {
  must: { label: "Must do", about: "Very important. Explain it and code it without notes." },
  medium: { label: "Medium", about: "Often asked. Explain it with one example from your project." },
  low: { label: "Low chance", about: "Rarely asked. Know what it is and when to use it." },
};

export const RankBadge = ({ rank }: { rank: Rank }) => <span className="rank" data-rank={rank}>{RANKS[rank].label}</span>;
