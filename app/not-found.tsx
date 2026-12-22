import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap">
      <h1>Page not found</h1>
      <p>The plan has days 1 to 100. <Link href="/">Open today</Link></p>
    </main>
  );
}
