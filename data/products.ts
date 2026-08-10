export type Product = {
  slug: string;
  title: string;
  subtitle: string;
  metaDescription?: string;
  category: string;
  priceCents: number;
  compareAtCents?: number;
  seller: { name: string; handle: string };
  emoji: string;
  bg: string;
  features: string[];
  description: string;
  faq: { q: string; a: string }[];
};

export const products: Product[] = [
  {
    slug: "founder-os-notion",
    title: "Founder OS — Notion Template",
    subtitle: "An entire startup operating system in one Notion workspace.",
    metaDescription:
      "Run your startup from one Notion workspace with roadmaps, OKRs, sprint boards, hiring tools, an investor CRM, and a weekly review.",
    category: "notion-templates",
    priceCents: 2900,
    seller: { name: "Indie Tools Co.", handle: "indietools" },
    emoji: "📓",
    bg: "from-emerald-100 to-emerald-50",
    features: [
      "Roadmap, OKRs, sprint board, retros",
      "Hiring tracker + interview rubric",
      "Investor CRM with reminder logic",
      "Weekly review template",
    ],
    description:
      "Founder OS is the complete Notion operating system for early-stage founders. It pulls together everything you'd otherwise stitch from 10 different docs: roadmap, OKRs, sprint board, retros, hiring tracker, investor CRM, weekly review, and a daily focus dashboard. Built by founders who got tired of Notion-template bloat and wanted one workspace that just works.",
    faq: [
      { q: "Is this for solo founders or teams?", a: "Both. The workspace scales from solo to ~15 people without restructuring." },
      { q: "Do I need a paid Notion plan?", a: "No. The free Notion plan works for solo use. Teams need Notion Plus." },
      { q: "Can I customize it?", a: "Yes. You receive a duplicate-able template — full edit access on your side." },
    ],
  },
  {
    slug: "prompt-pack-gpt-marketers",
    title: "100 GPT Prompts for Marketers",
    subtitle: "Battle-tested prompt pack for ads, SEO, and content workflows.",
    metaDescription:
      "Create ads, SEO briefs, emails, and content faster with 100 vetted prompts, reusable variables, before-and-after examples, and lifetime updates.",
    category: "ai-prompts",
    priceCents: 1900,
    seller: { name: "Promptsmith", handle: "promptsmith" },
    emoji: "🧠",
    bg: "from-violet-100 to-violet-50",
    features: [
      "100 vetted prompts across 8 marketing functions",
      "Variables for one-click reuse",
      "Examples + before/after outputs",
      "Lifetime updates",
    ],
    description:
      "100 GPT prompts marketers actually run. Each is parameterized so you swap in your brand, audience, and offer in seconds. Covers ad copy, landing pages, SEO briefs, email sequences, social hooks, and customer research. Tested on GPT-4, Claude, and Gemini. Includes a quick-reference cheat sheet.",
    faq: [
      { q: "Which models do these work on?", a: "GPT-4-class and above. Tested on GPT-4, Claude 3.5 Sonnet, and Gemini 1.5 Pro." },
      { q: "Is there a refund policy?", a: "Yes — Stockd's free buyer protection covers every order. 14-day window." },
    ],
  },
  {
    slug: "saas-figma-kit",
    title: "SaaS Landing Page Kit (Figma)",
    subtitle: "60 sections, 12 full pages, dark + light variants.",
    metaDescription:
      "Design SaaS landing pages faster with 60 responsive Figma sections, 12 example pages, typed design tokens, and automatic dark and light variants.",
    category: "design-kits",
    priceCents: 4900,
    seller: { name: "Pixel Brigade", handle: "pixelbrigade" },
    emoji: "🎨",
    bg: "from-pink-100 to-pink-50",
    features: ["60 fully responsive sections", "12 example pages", "Dark + light auto-variant", "Typed design tokens"],
    description:
      "A complete SaaS landing page kit in Figma — 60 modular sections, 12 example pages, full design tokens, and auto-variant dark/light support. Built on Auto Layout and ready to drop into your design system.",
    faq: [
      { q: "Is this a Figma file?", a: "Yes — single .fig file with library setup instructions." },
      { q: "Can I use it on client work?", a: "Yes. Standard royalty-free license, unlimited end products." },
    ],
  },
  {
    slug: "next15-saas-boilerplate",
    title: "Next.js 15 SaaS Boilerplate",
    subtitle: "Auth, billing, teams, and an email pipeline shipped.",
    metaDescription:
      "Launch a SaaS faster with a Next.js 15 and TypeScript boilerplate covering BetterAuth, 2FA, Stripe billing, teams, and React Email.",
    category: "code-packs",
    priceCents: 7900,
    seller: { name: "Shipfast Devs", handle: "shipfastdevs" },
    emoji: "🧩",
    bg: "from-sky-100 to-sky-50",
    features: ["Next.js 15 + TS + Tailwind", "BetterAuth + 2FA", "Stripe billing + teams", "React Email + Resend"],
    description:
      "Skip 4 weeks of plumbing. Next.js 15 SaaS boilerplate with auth, 2FA, Stripe billing (subscriptions + one-off), team invites, role permissions, and a React Email pipeline. Drizzle ORM, Postgres-first, deploy to Vercel in one click.",
    faq: [
      { q: "Do I get the full source?", a: "Yes. GitHub repo invite delivered after purchase, lifetime updates." },
      { q: "Can I resell apps built with it?", a: "Yes — your end product, your business. No royalties." },
    ],
  },
  {
    slug: "ai-side-hustle-course",
    title: "Build an AI Side Hustle in 30 Days",
    subtitle: "Self-paced course, 28 lessons, real revenue case studies.",
    metaDescription:
      "Build an AI side project in 30 days with 28 self-paced video lessons, five real revenue case studies, exercises, and lifetime access.",
    category: "courses",
    priceCents: 4900,
    seller: { name: "Kavi Reddy", handle: "kavireddy" },
    emoji: "📘",
    bg: "from-amber-100 to-amber-50",
    features: ["28 video lessons", "5 real revenue case studies", "Community access", "Lifetime updates"],
    description:
      "A 30-day program for shipping your first profitable AI side project. Pick an idea, validate it in a weekend, ship a v1 with no-code tools, market it, and get paying users. Five real case studies showing $1k-$30k MRR builds.",
    faq: [
      { q: "How long is the course?", a: "About 7 hours of video plus exercises. Self-paced, lifetime access." },
      { q: "Refund policy?", a: "Stockd's free buyer protection — 14-day refund window." },
    ],
  },
  {
    slug: "make-automation-pack",
    title: "Make.com Automation Pack — 25 Scenarios",
    subtitle: "Plug-and-play scenarios for sales, content, and ops.",
    metaDescription:
      "Automate sales, content, and operations with 25 importable Make.com scenarios, setup videos, and guides for common errors.",
    category: "automations",
    priceCents: 3900,
    seller: { name: "OpsCanvas", handle: "opscanvas" },
    emoji: "⚙️",
    bg: "from-teal-100 to-teal-50",
    features: ["25 importable Make scenarios", "Setup videos", "Common-error troubleshooting", "Lifetime updates"],
    description:
      "25 production-ready Make.com scenarios you can import in one click. Covers lead enrichment, social cross-posting, AI content rewriting, Slack ops alerts, and customer-data sync. Each scenario ships with a setup video and a common-error guide.",
    faq: [{ q: "Which Make plan is needed?", a: "Free plan handles 8 of 25 scenarios; Pro recommended for full set." }],
  },
  {
    slug: "saas-lifetime-helpchat",
    title: "HelpChat — Lifetime Deal",
    subtitle: "All-in-one customer chat. Vendor-authorized resale.",
    metaDescription:
      "Manage customer conversations with HelpChat lifetime access for three seats, unlimited conversations, AI auto-replies, and vendor-authorized terms.",
    category: "saas-deals",
    priceCents: 9900,
    seller: { name: "Stockd Verified", handle: "stockd" },
    emoji: "💎",
    bg: "from-fuchsia-100 to-fuchsia-50",
    features: ["Lifetime access — 3 seats", "Unlimited conversations", "AI auto-reply included", "Vendor-authorized"],
    description:
      "HelpChat is the all-in-one chat + helpdesk used by 4,000 indie SaaS teams. This lifetime deal is direct from the vendor — fully authorized resale, transparent terms, future updates included.",
    faq: [
      { q: "Is this a real lifetime deal?", a: "Yes — vendor-issued license keys with lifetime access. Authorization papers on file." },
      { q: "Can I upgrade seats later?", a: "Yes. Discounted seat upgrades available directly from the vendor portal." },
    ],
  },
  {
    slug: "service-landing-page-design",
    title: "Landing Page Design — 5 Day Delivery",
    subtitle: "Custom Figma + responsive HTML build by a vetted designer.",
    metaDescription:
      "Get a custom landing page with high-fidelity Figma design, responsive HTML and CSS, one revision round, and delivery in five business days.",
    category: "services",
    priceCents: 49900,
    seller: { name: "Studio Marqui", handle: "marqui" },
    emoji: "🛠️",
    bg: "from-indigo-100 to-indigo-50",
    features: ["High-fidelity Figma design", "Responsive HTML/CSS handoff", "1 round of revisions", "5-day delivery"],
    description:
      "A landing page that converts, designed and delivered by Studio Marqui in 5 business days. You get a Figma file plus a responsive HTML/CSS build ready to drop into your stack. One revision round included.",
    faq: [{ q: "What about copywriting?", a: "Add-on available — message the seller before purchase to scope." }],
  },
  {
    slug: "icon-set-essentials-1000",
    title: "Essentials — 1000 Icon Set",
    subtitle: "Two weights, SVG + Figma, MIT license.",
    metaDescription:
      "Design faster with 1,000 hand-crafted icons in line and duotone weights, supplied as clean SVG files and a Figma library under the MIT license.",
    category: "design-kits",
    priceCents: 1900,
    seller: { name: "Pixel Brigade", handle: "pixelbrigade" },
    emoji: "🎨",
    bg: "from-rose-100 to-rose-50",
    features: ["1000 hand-crafted icons", "Two weights (line + duotone)", "SVG + Figma library", "MIT license"],
    description:
      "1000 pixel-perfect icons across two weights — line and duotone. Ships as both Figma library and clean SVG files. MIT license: use anywhere, no attribution needed.",
    faq: [{ q: "Can I use these in client work?", a: "Yes. MIT license — use anywhere, no attribution required." }],
  },
  {
    slug: "ai-resume-prompt-bundle",
    title: "AI Resume + Cover Letter Prompts",
    subtitle: "Tailor your resume to any job in 60 seconds.",
    metaDescription:
      "Tailor each application faster with 12 modular prompts for ATS-friendly resumes, cover letters, and interview prep across multiple industries.",
    category: "ai-prompts",
    priceCents: 900,
    seller: { name: "Career Forge", handle: "careerforge" },
    emoji: "🧠",
    bg: "from-lime-100 to-lime-50",
    features: ["12 modular prompts", "Resume + cover letter + interview prep", "ATS-friendly outputs", "Lifetime updates"],
    description:
      "Twelve modular prompts that turn any base resume into a tailored, ATS-friendly application. Includes resume rewriting, cover letter drafting, and interview prep from real recruiters' rubrics.",
    faq: [{ q: "Is this only for tech jobs?", a: "No. Prompts work across industries — examples for tech, design, marketing, ops." }],
  },
  {
    slug: "second-brain-notion",
    title: "Second Brain — Notion Template",
    subtitle: "PARA-method second brain, optimized for AI capture.",
    metaDescription:
      "Organize projects and knowledge in a PARA-based Notion second brain with an AI-friendly capture inbox, weekly reviews, and cross-device sync.",
    category: "notion-templates",
    priceCents: 2400,
    seller: { name: "Indie Tools Co.", handle: "indietools" },
    emoji: "📓",
    bg: "from-cyan-100 to-cyan-50",
    features: ["PARA method built-in", "AI-friendly capture inbox", "Weekly review template", "Cross-device sync"],
    description:
      "A PARA-method second brain in Notion, redesigned for the AI era. Inbox capture is structured for Claude/GPT processing. Weekly review template builds the habit. Works equally well as solo Notion or shared team Notion.",
    faq: [{ q: "Is this beginner-friendly?", a: "Yes — included setup video walks through everything in 12 minutes." }],
  },
  {
    slug: "stripe-payments-snippets",
    title: "Stripe Payments — TS Snippets",
    subtitle: "20 production snippets for Checkout, subs, refunds, webhooks.",
    metaDescription:
      "Ship Stripe payments faster with 20 production-grade TypeScript snippets for Checkout, subscriptions, refunds, webhooks, idempotency, and retries.",
    category: "code-packs",
    priceCents: 2900,
    seller: { name: "Shipfast Devs", handle: "shipfastdevs" },
    emoji: "🧩",
    bg: "from-orange-100 to-orange-50",
    features: ["20 TypeScript snippets", "Checkout, subs, refunds, webhooks", "Idempotency + retry patterns", "MIT-licensed"],
    description:
      "Twenty production-grade TypeScript snippets for Stripe — Checkout sessions, subscription management, refunds, webhook signature verification, idempotency keys, and retry patterns. Copy, paste, ship.",
    faq: [{ q: "Compatibility?", a: "Stripe Node SDK v17+. TypeScript strict mode safe. Node 20+." }],
  },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(slug: string) {
  return products.filter((p) => p.category === slug);
}
