"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSaveFailed } from "@/lib/progress";

const TABS = [["/", "Today"], ["/route", "Route"], ["/questions", "Questions"], ["/guide", "Guide"]];

export function TabBar() {
  const path = usePathname();
  const failed = useSaveFailed();
  return (
    <>
      {failed && <p className="wrap bad" role="alert">This browser is not saving your progress. Leave private mode or free some storage.</p>}
      <nav className="tabs" aria-label="Sections">
        {TABS.map(([href, name]) => {
          const on = path === href || (href === "/" && path.startsWith("/day"));
          return <Link key={href} href={href} aria-current={on ? "page" : undefined}>{name}</Link>;
        })}
      </nav>
    </>
  );
}
