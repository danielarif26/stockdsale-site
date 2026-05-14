import Link from "next/link";

/**
 * BuyButton — three states:
 *   - sample-only product: link to /waitlist/
 *   - signed-out + live: prompt to sign in
 *   - signed-in + live: link to checkout (crypto / PayPal)
 */
export function BuyButton({
  slug,
  liveInDb,
  signedIn,
  className,
}: {
  slug: string;
  liveInDb: boolean;
  signedIn: boolean;
  className?: string;
}) {
  const cls = className ?? "btn-brand mt-6 w-full sm:w-auto";

  if (!liveInDb) {
    return <Link href="/waitlist/" className={cls}>Buy now — instant delivery</Link>;
  }
  if (!signedIn) {
    return (
      <Link href={`/sign-in/?redirect=${encodeURIComponent(`/p/${slug}/checkout/`)}`} className={cls}>
        Sign in to buy
      </Link>
    );
  }
  return (
    <Link href={`/p/${slug}/checkout/`} className={cls}>
      Buy now — instant delivery
    </Link>
  );
}
