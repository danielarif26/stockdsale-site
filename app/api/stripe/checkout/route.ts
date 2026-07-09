import { NextResponse } from "next/server";
import { z } from "zod";
import { getStripe, assertTestMode } from "@/lib/stripe";
import { recordPendingOrder } from "@/lib/stripe-demo-store";
import { getProductBySlug } from "@/lib/products-source";
import { SITE_NAME } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({ slug: z.string().trim().min(1).max(120) });

/**
 * Creates a Stripe Checkout Session for one product and returns the hosted
 * checkout URL. Price and name come from the server-side catalog — the
 * client only ever sends a slug.
 */
export async function POST(req: Request) {
  let stripe;
  try {
    assertTestMode();
    stripe = getStripe();
  } catch (err) {
    console.error("[stripe/checkout] config error:", err);
    return NextResponse.json({ error: "Card payments are not configured yet" }, { status: 503 });
  }

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const product = await getProductBySlug(parsed.data.slug);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const origin = req.headers.get("origin") ?? new URL(req.url).origin;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            // Catalog prices are listed in USD
            currency: "usd",
            unit_amount: product.priceCents,
            product_data: {
              name: product.title,
              description: product.subtitle || undefined,
              metadata: { slug: product.slug },
            },
          },
        },
      ],
      metadata: { slug: product.slug, site: SITE_NAME },
      success_url: `${origin}/order/delivered/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=cancelled`,
    });

    await recordPendingOrder({
      sessionId: session.id,
      slug: product.slug,
      title: product.title,
      amountTotal: session.amount_total,
      currency: session.currency,
      email: null,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[stripe/checkout] session error:", err);
    return NextResponse.json({ error: "Could not start checkout" }, { status: 502 });
  }
}
