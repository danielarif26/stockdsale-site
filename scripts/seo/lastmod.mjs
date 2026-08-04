#!/usr/bin/env node

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import ts from "typescript";

const HASH_VERSION = 1;
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const MANIFEST_PATH = path.join(ROOT, "scripts/seo/lastmod.json");
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;
const gitDateCache = new Map();

const STATIC_PAGES = new Map([
  ["/", "app/page.tsx"],
  ["/about/", "app/about/page.tsx"],
  ["/blog/", "app/blog/page.tsx"],
  ["/browse/", "app/browse/page.tsx"],
  ["/contact/", "app/contact/page.tsx"],
  ["/dmca/", "app/dmca/page.tsx"],
  ["/privacy/", "app/privacy/page.tsx"],
  ["/refund-policy/", "app/refund-policy/page.tsx"],
  ["/sell/", "app/sell/page.tsx"],
  ["/terms/", "app/terms/page.tsx"],
  ["/waitlist/", "app/waitlist/page.tsx"],
]);

const DATA_SOURCES = [
  { file: "data/blog-posts.ts", exportName: "blogPosts", prefix: "/blog/", explicitDateField: "date" },
  { file: "data/categories.ts", exportName: "categories", prefix: "/c/" },
  { file: "data/products.ts", exportName: "products", prefix: "/p/" },
];

function usage() {
  console.error("Usage: node scripts/seo/lastmod.mjs --update [--allow-mass-update] | --check");
}

function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

function assertDateOnly(value, label) {
  if (!DATE_ONLY_RE.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    throw new Error(`${label} must be a real YYYY-MM-DD date; received ${JSON.stringify(value)}`);
  }
}

function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, stableValue(value[key])]),
    );
  }
  return value;
}

function stableStringify(value) {
  return JSON.stringify(stableValue(value));
}

function hashContent(content) {
  return createHash("sha256").update(content).digest("hex").slice(0, 16);
}

function gitDateForSource(relativeFile) {
  if (gitDateCache.has(relativeFile)) return gitDateCache.get(relativeFile);
  let output;
  try {
    output = execFileSync("git", ["log", "-1", "--format=%cs", "--", relativeFile], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch (error) {
    const detail = error && typeof error === "object" && "stderr" in error ? String(error.stderr).trim() : "";
    throw new Error(`Could not read Git history for ${relativeFile}${detail ? `: ${detail}` : ""}`);
  }
  if (output) assertDateOnly(output, `Git date for ${relativeFile}`);
  const result = output || undefined;
  gitDateCache.set(relativeFile, result);
  return result;
}

function propertyName(node, sourceFile) {
  if (ts.isIdentifier(node) || ts.isStringLiteral(node) || ts.isNumericLiteral(node)) return node.text;
  throw new Error(`Unsupported object key in ${sourceFile.fileName}: ${node.getText(sourceFile)}`);
}

function literalValue(node, sourceFile) {
  if (
    ts.isAsExpression(node) ||
    ts.isTypeAssertionExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isParenthesizedExpression(node) ||
    ts.isNonNullExpression(node)
  ) {
    return literalValue(node.expression, sourceFile);
  }
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) {
    return -Number(literalValue(node.operand, sourceFile));
  }
  if (ts.isArrayLiteralExpression(node)) return node.elements.map((item) => literalValue(item, sourceFile));
  if (ts.isObjectLiteralExpression(node)) {
    const result = {};
    for (const property of node.properties) {
      if (!ts.isPropertyAssignment(property)) {
        throw new Error(`Only literal property assignments are supported in ${sourceFile.fileName}`);
      }
      result[propertyName(property.name, sourceFile)] = literalValue(property.initializer, sourceFile);
    }
    return result;
  }
  throw new Error(`Unsupported data expression in ${sourceFile.fileName}: ${node.getText(sourceFile).slice(0, 120)}`);
}

async function readExportedArray(relativeFile, exportName) {
  const absoluteFile = path.join(ROOT, relativeFile);
  const source = await readFile(absoluteFile, "utf8");
  const sourceFile = ts.createSourceFile(absoluteFile, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name) || declaration.name.text !== exportName || !declaration.initializer) continue;
      const value = literalValue(declaration.initializer, sourceFile);
      if (!Array.isArray(value)) throw new Error(`${relativeFile}:${exportName} is not an array`);
      return value;
    }
  }
  throw new Error(`Could not find ${exportName} in ${relativeFile}`);
}

function stripCommentsAndCollapseWhitespace(source) {
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, ts.LanguageVariant.JSX, source);
  let cursor = 0;
  let normalized = "";

  for (let token = scanner.scan(); token !== ts.SyntaxKind.EndOfFileToken; token = scanner.scan()) {
    const start = scanner.getTokenPos();
    const end = scanner.getTextPos();
    if (token === ts.SyntaxKind.SingleLineCommentTrivia || token === ts.SyntaxKind.MultiLineCommentTrivia) {
      normalized += source.slice(cursor, start);
      cursor = end;
    }
  }
  normalized += source.slice(cursor);
  return normalized.replace(/\s+/g, " ").trim();
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(target)));
    else files.push(target);
  }
  return files;
}

function routePatternForFile(absoluteFile) {
  const relative = path.relative(path.join(ROOT, "app"), absoluteFile).split(path.sep);
  const fileName = relative.pop();
  const segments = relative.filter((segment) => !/^\(.+\)$/.test(segment) && !segment.startsWith("@"));
  const routeSegments = segments.map((segment) => {
    if (/^\[\[\.\.\..+\]\]$/.test(segment)) return "**";
    if (/^\[\.\.\..+\]$/.test(segment)) return "**";
    if (/^\[.+\]$/.test(segment)) return "*";
    return segment;
  });
  const base = `/${routeSegments.join("/")}${routeSegments.length ? "/" : ""}`;
  return fileName === "layout.tsx" ? `${base}**` : base;
}

function routePatternMatches(pattern, pathname) {
  const escaped = pattern
    .split("**")
    .map((part) =>
      part
        .split("*")
        .map((literal) => literal.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
        .join("[^/]+"),
    )
    .join(".*");
  return new RegExp(`^${escaped}$`).test(pathname);
}

async function discoverNoIndexRoutes() {
  const appFiles = await walk(path.join(ROOT, "app"));
  const matches = [];
  for (const absoluteFile of appFiles.sort()) {
    if (!/(?:page|layout)\.tsx$/.test(absoluteFile)) continue;
    const source = await readFile(absoluteFile, "utf8");
    if (!/robots\s*:\s*\{[\s\S]{0,300}?index\s*:\s*false/.test(source)) continue;
    matches.push({
      file: path.relative(ROOT, absoluteFile),
      pattern: routePatternForFile(absoluteFile),
    });
  }
  return matches;
}

async function collectSourceEntries() {
  const entries = new Map();
  const add = (pathname, value) => {
    if (entries.has(pathname)) throw new Error(`Duplicate manifest path: ${pathname}`);
    if (!pathname.startsWith("/") || !pathname.endsWith("/") || pathname.includes("?")) {
      throw new Error(`Manifest path must be an absolute trailing-slash path without a query: ${pathname}`);
    }
    entries.set(pathname, value);
  };

  for (const [pathname, relativeFile] of STATIC_PAGES) {
    const source = await readFile(path.join(ROOT, relativeFile), "utf8");
    add(pathname, { hash: hashContent(stripCommentsAndCollapseWhitespace(source)), sourceFile: relativeFile });
  }

  for (const source of DATA_SOURCES) {
    const records = await readExportedArray(source.file, source.exportName);
    for (const record of records) {
      if (!record || typeof record !== "object" || typeof record.slug !== "string") {
        throw new Error(`${source.file}:${source.exportName} contains a record without a string slug`);
      }
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.slug)) {
        throw new Error(`${source.file} contains an unsafe slug: ${JSON.stringify(record.slug)}`);
      }
      const explicitDate = source.explicitDateField ? record[source.explicitDateField] : undefined;
      if (explicitDate !== undefined) {
        if (typeof explicitDate !== "string") throw new Error(`${source.file}:${record.slug} has a non-string date`);
        assertDateOnly(explicitDate, `${source.file}:${record.slug}.${source.explicitDateField}`);
      }
      add(`${source.prefix}${record.slug}/`, {
        hash: hashContent(stableStringify(record)),
        sourceFile: source.file,
        ...(explicitDate ? { explicitDate } : {}),
      });
    }
  }

  const noIndexRoutes = await discoverNoIndexRoutes();
  if (noIndexRoutes.length === 0) throw new Error("No robots index:false route metadata found; exclusion discovery is broken");
  for (const pathname of entries.keys()) {
    const excludedBy = noIndexRoutes.find(({ pattern }) => routePatternMatches(pattern, pathname));
    if (excludedBy) throw new Error(`${pathname} is excluded by ${excludedBy.file} (${excludedBy.pattern})`);
  }

  return {
    entries: new Map([...entries.entries()].sort(([a], [b]) => a.localeCompare(b))),
    noIndexRoutes,
  };
}

function validateManifest(value) {
  if (!value || typeof value !== "object" || !Number.isInteger(value.hashVersion)) {
    throw new Error("Manifest must contain an integer hashVersion");
  }
  if (!value.entries || typeof value.entries !== "object" || Array.isArray(value.entries)) {
    throw new Error("Manifest must contain an entries object");
  }
  for (const [pathname, entry] of Object.entries(value.entries)) {
    if (!pathname.startsWith("/") || !pathname.endsWith("/")) throw new Error(`Invalid manifest path: ${pathname}`);
    if (!entry || typeof entry !== "object" || !/^[a-f0-9]{16}$/.test(entry.hash)) {
      throw new Error(`Invalid hash for ${pathname}`);
    }
    assertDateOnly(entry.lastmod, `${pathname}.lastmod`);
  }
  return value;
}

async function readManifest() {
  try {
    const raw = await readFile(MANIFEST_PATH, "utf8");
    return { raw, value: validateManifest(JSON.parse(raw)) };
  } catch (error) {
    if (error && typeof error === "object" && error.code === "ENOENT") return { raw: "", value: null };
    throw error;
  }
}

function buildExpected(sourceEntries, previous, today) {
  const versionChanged = previous !== null && previous.hashVersion !== HASH_VERSION;
  const entries = {};
  for (const [pathname, sourceEntry] of sourceEntries) {
    const oldEntry = previous?.entries[pathname];
    let lastmod;
    if (oldEntry && (versionChanged || oldEntry.hash === sourceEntry.hash)) lastmod = oldEntry.lastmod;
    else if (oldEntry) lastmod = today;
    else if (sourceEntry.explicitDate) {
      lastmod = sourceEntry.explicitDate;
    } else {
      const gitDate = gitDateForSource(sourceEntry.sourceFile);
      if (gitDate) {
        lastmod = gitDate;
      } else {
        lastmod = today;
      }
    }
    entries[pathname] = { hash: sourceEntry.hash, lastmod };
  }
  return { hashVersion: HASH_VERSION, entries };
}

function serializeManifest(manifest) {
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

function changedLastmodPaths(previous, expected) {
  if (!previous || previous.hashVersion !== HASH_VERSION) return [];
  return Object.keys(previous.entries).filter(
    (pathname) => expected.entries[pathname] && previous.entries[pathname].lastmod !== expected.entries[pathname].lastmod,
  );
}

function printDiff(previous, expected, raw, expectedRaw) {
  if (!previous) {
    console.error(`Manifest missing: ${path.relative(ROOT, MANIFEST_PATH)}`);
    return;
  }
  if (previous.hashVersion !== expected.hashVersion) {
    console.error(`hashVersion: ${previous.hashVersion} -> ${expected.hashVersion}`);
  }
  const paths = [...new Set([...Object.keys(previous.entries), ...Object.keys(expected.entries)])].sort();
  for (const pathname of paths) {
    const oldEntry = previous.entries[pathname];
    const newEntry = expected.entries[pathname];
    if (!oldEntry) console.error(`+ ${pathname} ${JSON.stringify(newEntry)}`);
    else if (!newEntry) console.error(`- ${pathname} ${JSON.stringify(oldEntry)}`);
    else {
      if (oldEntry.hash !== newEntry.hash) console.error(`~ ${pathname} hash ${oldEntry.hash} -> ${newEntry.hash}`);
      if (oldEntry.lastmod !== newEntry.lastmod) {
        console.error(`~ ${pathname} lastmod ${oldEntry.lastmod} -> ${newEntry.lastmod}`);
      }
    }
  }
  if (raw !== expectedRaw && JSON.stringify(previous) === JSON.stringify(expected)) {
    console.error("~ manifest formatting/order differs from canonical byte-stable output");
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const update = args.delete("--update");
  const check = args.delete("--check");
  const allowMassUpdate = args.delete("--allow-mass-update");
  if (update === check || args.size > 0 || (check && allowMassUpdate)) {
    usage();
    process.exitCode = 1;
    return;
  }

  const { entries: sourceEntries, noIndexRoutes } = await collectSourceEntries();
  const { raw, value: previous } = await readManifest();
  const expected = buildExpected(sourceEntries, previous, todayUtc());
  const expectedRaw = serializeManifest(expected);

  if (check) {
    if (raw !== expectedRaw) {
      console.error("lastmod manifest is stale:");
      printDiff(previous, expected, raw, expectedRaw);
      process.exitCode = 1;
      return;
    }
    console.log(
      `lastmod manifest OK: ${sourceEntries.size} paths; ${noIndexRoutes.length} robots index:false route files excluded`,
    );
    return;
  }

  const affected = changedLastmodPaths(previous, expected);
  const previousCount = previous ? Object.keys(previous.entries).length : 0;
  if (!allowMassUpdate && previousCount > 0 && affected.length / previousCount > 0.2) {
    console.error(
      `Refusing mass lastmod update: ${affected.length}/${previousCount} pre-existing entries would change (>20%).`,
    );
    for (const pathname of affected) console.error(`- ${pathname}`);
    console.error("Review the changes, then rerun with --allow-mass-update if intentional.");
    process.exitCode = 1;
    return;
  }

  if (raw === expectedRaw) {
    console.log(`lastmod manifest unchanged: ${sourceEntries.size} paths`);
    return;
  }
  await writeFile(MANIFEST_PATH, expectedRaw, "utf8");
  console.log(
    `lastmod manifest updated: ${sourceEntries.size} paths; ${affected.length} pre-existing lastmod value(s) changed`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
