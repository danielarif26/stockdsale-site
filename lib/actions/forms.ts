"use server";

/**
 * Server actions for marketing-style forms: waitlist, contact, seller application.
 * Persist to DB, dedupe sensibly, notify admins by email.
 */
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/db/client";
import { contactMessages, sellerApplications, waitlistSignups } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notifyAdmins, htmlBlock } from "@/lib/email";

export type FormResult = { ok: true; message?: string } | { ok: false; error: string };

async function getMeta() {
  const h = await headers();
  return {
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    ua: h.get("user-agent") ?? null,
  };
}

const emailSchema = z.string().trim().email().max(320);

// --- Waitlist -------------------------------------------------------------
const waitlistSchema = z.object({
  email: emailSchema,
  source: z.string().trim().max(40).default("waitlist"),
});

export async function submitWaitlist(formData: FormData): Promise<FormResult> {
  const parsed = waitlistSchema.safeParse({
    email: formData.get("email"),
    source: formData.get("source") ?? "waitlist",
  });
  if (!parsed.success) return { ok: false, error: "Please enter a valid email address." };

  try {
    const meta = await getMeta();
    // dedupe by email + source
    const existing = await db
      .select({ id: waitlistSignups.id })
      .from(waitlistSignups)
      .where(eq(waitlistSignups.email, parsed.data.email))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(waitlistSignups).values({
        email: parsed.data.email,
        source: parsed.data.source,
        ip: meta.ip ?? undefined,
        ua: meta.ua,
      });
      await notifyAdmins(
        `New waitlist signup (${parsed.data.source})`,
        htmlBlock({
          heading: "New waitlist signup",
          body: `<p><strong>${parsed.data.email}</strong> joined via <em>${parsed.data.source}</em>.</p>`,
        })
      );
    }
    return { ok: true, message: "You're on the list. We'll be in touch." };
  } catch (err) {
    console.error("[waitlist]", err);
    return { ok: false, error: "We hit an issue saving your signup. Please try again shortly." };
  }
}

// --- Contact --------------------------------------------------------------
const contactSchema = z.object({
  name: z.string().trim().max(120).optional().nullable(),
  email: emailSchema,
  message: z.string().trim().min(5).max(5000),
});

export async function submitContact(formData: FormData): Promise<FormResult> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });
  if (!parsed.success) return { ok: false, error: "Please fill in name, email, and a short message." };

  try {
    const meta = await getMeta();
    await db.insert(contactMessages).values({
      name: parsed.data.name ?? null,
      email: parsed.data.email,
      message: parsed.data.message,
      ip: meta.ip ?? undefined,
      ua: meta.ua,
    });
    await notifyAdmins(
      `Contact: ${(parsed.data.name ?? parsed.data.email).slice(0, 60)}`,
      htmlBlock({
        heading: "New contact message",
        body: `<p><strong>${parsed.data.name ?? "(no name)"}</strong> &lt;${parsed.data.email}&gt;</p><pre style="white-space:pre-wrap;font-family:inherit;background:#fafafa;padding:12px;border-radius:8px">${parsed.data.message}</pre>`,
      })
    );
    return { ok: true, message: "Thanks — we'll reply by email." };
  } catch (err) {
    console.error("[contact]", err);
    return { ok: false, error: "Couldn't send right now. Please email support@stockdsale.com directly." };
  }
}

// --- Seller application ---------------------------------------------------
const sellerAppSchema = z.object({
  name: z.string().trim().max(120).optional().nullable(),
  email: emailSchema,
  pitch: z.string().trim().min(20).max(5000),
});

export async function submitSellerApplication(formData: FormData): Promise<FormResult> {
  const parsed = sellerAppSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    pitch: formData.get("message") ?? formData.get("pitch"),
  });
  if (!parsed.success) {
    return { ok: false, error: "Please share your name, email, and at least a short pitch (20+ chars)." };
  }

  try {
    const meta = await getMeta();
    await db.insert(sellerApplications).values({
      name: parsed.data.name ?? null,
      email: parsed.data.email,
      pitch: parsed.data.pitch,
      ip: meta.ip ?? undefined,
      ua: meta.ua,
    });
    await notifyAdmins(
      `Seller application: ${(parsed.data.name ?? parsed.data.email).slice(0, 60)}`,
      htmlBlock({
        heading: "New seller application",
        body: `<p><strong>${parsed.data.name ?? "(no name)"}</strong> &lt;${parsed.data.email}&gt;</p><pre style="white-space:pre-wrap;font-family:inherit;background:#fafafa;padding:12px;border-radius:8px">${parsed.data.pitch}</pre>`,
      })
    );
    return { ok: true, message: "Application received. We respond within 2 business days." };
  } catch (err) {
    console.error("[seller-application]", err);
    return { ok: false, error: "Couldn't submit — please try again or email support." };
  }
}
