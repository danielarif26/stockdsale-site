import type { Metadata } from "next";
import Link from "next/link";
import { getOrder, type DemoOrder } from "@/lib/stripe-demo-store";
import { getStripe } from "@/lib/stripe";
import { getProduct } from "@/data/products";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Order status",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Post-checkout landing for Stripe card orders. Reads the demo fulfillment
 * store: "delivered" appears once the webhook has fired.
 */
export default async function OrderDeliveredPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const sessionId = searchParams.session_id;
  let order = sessionId ? await getOrder(sessionId) : null;

  // No local record (e.g. no writable filesystem in production) —
  // fall back to Stripe itself as the source of truth.
  if (!order && sessionId) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      if (session.payment_status === "paid") {
        const slug = session.metadata?.slug ?? "";
        order = {
          sessionId,
          slug,
          title: (slug && getProduct(slug)?.title) || "Your order",
          amountTotal: session.amount_total,
          currency: session.currency,
          email: session.customer_details?.email ?? null,
          status: "delivered",
          createdAt: new Date(session.created * 1000).toISOString(),
        } satisfies DemoOrder;
      }
    } catch {
      // unknown session — fall through to the not-found state
    }
  }

  return (
    <div className="cinema-root scanlines min-h-[70vh]">
      <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
        {!order ? (
          <>
            <h1 className="mega text-3xl text-white sm:text-5xl">Order not found</h1>
            <p className="mt-4 max-w-md text-zinc-400">
              We couldn&rsquo;t find that checkout session. If you were charged, contact support and
              we&rsquo;ll sort it within 24 hours.
            </p>
          </>
        ) : order.status === "delivered" ? (
          <>
            <span className="cinema-eyebrow">Delivered</span>
            <h1 className="mega mt-4 text-3xl text-white sm:text-5xl">
              Your crate is <span className="text-acid">open</span>.
            </h1>
            <p className="mt-4 max-w-md text-zinc-400">
              <strong className="text-white">{order.title}</strong> is ready.
              {order.amountTotal != null && order.currency
                ? ` Payment of ${formatPrice(order.amountTotal, order.currency.toUpperCase())} confirmed.`
                : ""}{" "}
              A receipt was sent{order.email ? ` to ${order.email}` : ""}.
            </p>
            <a href="#" aria-disabled className="btn-acid mt-8">
              Download files (demo)
            </a>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-600">
              Instant-download fulfillment stub — demo mode
            </p>
          </>
        ) : (
          <>
            <span className="cinema-eyebrow">Payment received</span>
            <h1 className="mega mt-4 text-3xl text-white sm:text-5xl">Delivering&hellip;</h1>
            <p className="mt-4 max-w-md text-zinc-400">
              <strong className="text-white">{order.title}</strong> — we&rsquo;re confirming your payment.
              This page updates as soon as the webhook lands; refresh in a few seconds.
            </p>
          </>
        )}
        <Link href="/browse/" className="mt-10 text-sm text-zinc-500 underline-offset-4 hover:text-acid hover:underline">
          ← Back to the shelves
        </Link>
      </div>
    </div>
  );
}
