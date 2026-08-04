# Sitemap last-modified dates

`lastmod.json` is committed source data for sitemap dates. It is generated locally; the Next.js edge route imports the JSON statically and never reads the filesystem at runtime.

```bash
npm run seo:lastmod          # update hashes/dates after content edits
npm run seo:lastmod:check    # CI-safe stale-manifest check
npm run seo:validate -- path/to/sitemap.xml
npm run seo:validate -- https://stockdsale.com/sitemap.xml
```

Updates preserve dates for unchanged hashes. More than 20% of existing dates changing requires an intentional review and `node scripts/seo/lastmod.mjs --update --allow-mass-update`.

For a new path, the initial date comes from its explicit record date, then the latest Git commit date for its hashed source file, then today only when that file has no history. All categories initially share `data/categories.ts`'s commit date, and all sample products initially share `data/products.ts`'s commit date, because each collection genuinely lives in one file. After seeding, per-record hashes take over, so editing one record advances only that record's date.
