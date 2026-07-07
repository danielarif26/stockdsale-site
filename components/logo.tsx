export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline font-display font-bold tracking-tight ${className}`}>
      <span className="text-xl">stockd</span>
      <span className="ml-0.5 inline-block h-2 w-2 translate-y-[-2px] rounded-full bg-brand" aria-hidden />
      <span className="ml-1 text-xl text-zinc-500">sale</span>
    </span>
  );
}
