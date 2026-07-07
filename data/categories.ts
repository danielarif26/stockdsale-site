export type Category = {
  slug: string;
  name: string;
  emoji: string;
  description: string;
  metaTitle: string;
  metaDesc: string;
};

export const categories: Category[] = [
  {
    slug: "ai-prompts",
    name: "AI Prompts & Agents",
    emoji: "🧠",
    description: "Prompt packs, GPT systems, and agentic workflows that ship results.",
    metaTitle: "AI Prompts & Agent Workflows",
    metaDesc:
      "Curated AI prompt packs, GPT systems, and agentic workflows from creators. Free buyer protection on Stockd.",
  },
  {
    slug: "notion-templates",
    name: "Notion Templates",
    emoji: "📓",
    description: "Dashboards, second brains, OS templates, CRMs — all Notion-native.",
    metaTitle: "Notion Templates",
    metaDesc:
      "Notion templates for founders, students, and teams — dashboards, second brains, CRMs. Instant download, free buyer protection on Stockd.",
  },
  {
    slug: "design-kits",
    name: "Design Kits & Figma",
    emoji: "🎨",
    description: "UI kits, design systems, icon sets, illustration packs, mockups.",
    metaTitle: "Figma Kits & Design Systems",
    metaDesc:
      "Figma UI kits, design systems, and icon packs from independent designers. Stockd.",
  },
  {
    slug: "code-packs",
    name: "Code Packs & Snippets",
    emoji: "🧩",
    description: "Starters, boilerplates, snippets, and component libraries.",
    metaTitle: "Code Boilerplates & Snippets",
    metaDesc:
      "Production-ready Next.js, React, and TypeScript boilerplates and snippet libraries. Stockd.",
  },
  {
    slug: "courses",
    name: "Courses & Ebooks",
    emoji: "📘",
    description: "Self-paced courses, ebooks, and skill bundles from indie creators.",
    metaTitle: "Online Courses & Ebooks",
    metaDesc:
      "Indie-creator courses and ebooks across design, marketing, AI, and engineering. Stockd.",
  },
  {
    slug: "automations",
    name: "Automations & Workflows",
    emoji: "⚙️",
    description: "Zapier, Make, n8n, and automation packs you can plug in today.",
    metaTitle: "Automation & No-Code Workflow Packs",
    metaDesc:
      "Zapier, Make, n8n, and AI automation workflow packs that work out of the box. Stockd.",
  },
  {
    slug: "saas-deals",
    name: "SaaS Lifetime Deals",
    emoji: "💎",
    description: "Vendor-authorized lifetime and time-limited SaaS offers.",
    metaTitle: "Vendor-Authorized SaaS Lifetime Deals",
    metaDesc:
      "Hand-picked SaaS lifetime deals — only when the vendor authorizes resale. No grey market. Stockd.",
  },
  {
    slug: "services",
    name: "Digital Services",
    emoji: "🛠️",
    description: "Custom work from vetted creators — design, copy, dev, AI builds.",
    metaTitle: "Digital Services & Custom Work",
    metaDesc:
      "Hire vetted creators for design, copywriting, development, and AI builds. Stockd.",
  },
];

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}
