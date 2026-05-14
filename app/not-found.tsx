import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x py-24 text-center">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">We couldn&rsquo;t find that page.</h1>
      <p className="mt-3 text-zinc-600">It may have moved, or the link may be broken.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn-primary">Back home</Link>
        <Link href="/browse/" className="btn-outline">Browse marketplace</Link>
      </div>
    </section>
  );
}
