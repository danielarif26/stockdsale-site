#!/usr/bin/env node

import { readFile } from "node:fs/promises";

const CANONICAL_ORIGIN = "https://stockdsale.com";
const FORBIDDEN_HOST_MARKERS = ["localhost", "127.0.0.1", "staging", "preview", "pages.dev"];
const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_WITH_OFFSET_RE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

function localName(name) {
  return name.includes(":") ? name.slice(name.lastIndexOf(":") + 1) : name;
}

function decodeXmlText(value) {
  if (/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[\da-fA-F]+;)/.test(value)) {
    throw new Error(`Unknown or unterminated XML entity in ${JSON.stringify(value.slice(0, 120))}`);
  }
  return value.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, (match, entity) => {
    const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
    if (named[entity]) return named[entity];
    const codePoint = entity.startsWith("#x")
      ? Number.parseInt(entity.slice(2), 16)
      : Number.parseInt(entity.slice(1), 10);
    const validXmlCodePoint =
      codePoint === 0x9 ||
      codePoint === 0xa ||
      codePoint === 0xd ||
      (codePoint >= 0x20 && codePoint <= 0xd7ff) ||
      (codePoint >= 0xe000 && codePoint <= 0xfffd) ||
      (codePoint >= 0x10000 && codePoint <= 0x10ffff);
    if (!Number.isSafeInteger(codePoint) || !validXmlCodePoint) throw new Error(`Invalid XML entity: ${match}`);
    return String.fromCodePoint(codePoint);
  });
}

function findTagEnd(xml, start) {
  let quote = null;
  for (let index = start; index < xml.length; index += 1) {
    const character = xml[index];
    if (quote) {
      if (character === quote) quote = null;
    } else if (character === '"' || character === "'") quote = character;
    else if (character === ">") return index;
  }
  return -1;
}

function validateAttributes(raw, tagName) {
  let remaining = raw.trim();
  const names = new Set();
  while (remaining) {
    const match = remaining.match(/^([A-Za-z_][\w.:-]*)\s*=\s*(["'])([\s\S]*?)\2/);
    if (!match) throw new Error(`Malformed attributes on <${tagName}>`);
    if (names.has(match[1])) throw new Error(`Duplicate ${match[1]} attribute on <${tagName}>`);
    names.add(match[1]);
    if (match[3].includes("<")) throw new Error(`Unescaped < in an attribute on <${tagName}>`);
    decodeXmlText(match[3]);
    remaining = remaining.slice(match[0].length).trimStart();
  }
}

function parseXml(xml) {
  if (!xml.trim()) throw new Error("XML document is empty");
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(xml)) throw new Error("XML contains invalid control characters");

  const roots = [];
  const stack = [];
  let cursor = xml.charCodeAt(0) === 0xfeff ? 1 : 0;

  const appendText = (rawText) => {
    if (!rawText) return;
    if (stack.length === 0) {
      if (rawText.trim()) throw new Error("Text is not allowed outside the XML root element");
      return;
    }
    stack[stack.length - 1].text += decodeXmlText(rawText);
  };

  while (cursor < xml.length) {
    const opening = xml.indexOf("<", cursor);
    if (opening === -1) {
      appendText(xml.slice(cursor));
      cursor = xml.length;
      break;
    }
    appendText(xml.slice(cursor, opening));

    if (xml.startsWith("<!--", opening)) {
      const end = xml.indexOf("-->", opening + 4);
      if (end === -1) throw new Error("Unterminated XML comment");
      if (xml.slice(opening + 4, end).includes("--")) throw new Error("XML comment contains invalid -- sequence");
      cursor = end + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", opening)) {
      if (stack.length === 0) throw new Error("CDATA is not allowed outside the XML root element");
      const end = xml.indexOf("]]>", opening + 9);
      if (end === -1) throw new Error("Unterminated CDATA section");
      stack[stack.length - 1].text += xml.slice(opening + 9, end);
      cursor = end + 3;
      continue;
    }
    if (xml.startsWith("<?", opening)) {
      const end = xml.indexOf("?>", opening + 2);
      if (end === -1) throw new Error("Unterminated XML processing instruction");
      cursor = end + 2;
      continue;
    }
    if (/^<!DOCTYPE/i.test(xml.slice(opening, opening + 9))) {
      throw new Error("DOCTYPE is not allowed in a sitemap");
    }

    const end = findTagEnd(xml, opening + 1);
    if (end === -1) throw new Error("Unterminated XML tag");
    let rawTag = xml.slice(opening + 1, end).trim();
    if (!rawTag) throw new Error("Empty XML tag");

    if (rawTag.startsWith("/")) {
      const closingName = rawTag.slice(1).trim();
      if (!/^[A-Za-z_][\w.:-]*$/.test(closingName)) throw new Error(`Malformed closing tag: </${closingName}>`);
      const node = stack.pop();
      if (!node || node.name !== closingName) {
        throw new Error(`Mismatched closing tag: expected </${node?.name ?? "none"}>, received </${closingName}>`);
      }
      cursor = end + 1;
      continue;
    }

    const selfClosing = rawTag.endsWith("/");
    if (selfClosing) rawTag = rawTag.slice(0, -1).trimEnd();
    const nameMatch = rawTag.match(/^([A-Za-z_][\w.:-]*)([\s\S]*)$/);
    if (!nameMatch) throw new Error(`Malformed opening tag: <${rawTag}>`);
    const [, name, attributes] = nameMatch;
    validateAttributes(attributes, name);

    const node = { name, text: "", children: [] };
    if (stack.length > 0) stack[stack.length - 1].children.push(node);
    else roots.push(node);
    if (!selfClosing) stack.push(node);
    cursor = end + 1;
  }

  if (stack.length > 0) throw new Error(`Unclosed XML tag: <${stack[stack.length - 1].name}>`);
  if (roots.length !== 1) throw new Error(`XML must have exactly one root element; found ${roots.length}`);
  return roots[0];
}

function collectElements(node, wantedName, output = []) {
  if (localName(node.name) === wantedName) output.push(node);
  for (const child of node.children) collectElements(child, wantedName, output);
  return output;
}

function parseRealDateOnly(value) {
  const match = value.match(DATE_ONLY_RE);
  if (!match) return null;
  const timestamp = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const date = new Date(timestamp);
  return date.toISOString().slice(0, 10) === value ? timestamp : null;
}

async function loadInput(input) {
  if (/^https?:\/\//i.test(input)) {
    const response = await fetch(input, { redirect: "follow" });
    if (!response.ok) throw new Error(`Fetch failed: ${response.status} ${response.statusText}`);
    return response.text();
  }
  return readFile(input, "utf8");
}

async function main() {
  const [input, ...extra] = process.argv.slice(2);
  if (!input || extra.length > 0) {
    console.error("Usage: node scripts/seo/validate-sitemap.mjs <pathOrUrl>");
    process.exitCode = 1;
    return;
  }

  let root;
  try {
    root = parseXml(await loadInput(input));
  } catch (error) {
    console.error(`Sitemap validation failed: malformed XML or unreadable input: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
    return;
  }

  const errors = [];
  if (localName(root.name) !== "urlset") errors.push(`root element must be <urlset>; received <${root.name}>`);
  const forbiddenElements = [...collectElements(root, "priority"), ...collectElements(root, "changefreq")];
  for (const element of forbiddenElements) errors.push(`forbidden <${localName(element.name)}> element is present`);

  const urls = root.children.filter((node) => localName(node.name) === "url");
  if (urls.length === 0) errors.push("sitemap contains zero URLs");
  const seen = new Set();
  const now = Date.now();

  for (const [index, urlNode] of urls.entries()) {
    const locNodes = urlNode.children.filter((node) => localName(node.name) === "loc");
    if (locNodes.length !== 1) {
      errors.push(`URL #${index + 1} must contain exactly one <loc>; found ${locNodes.length}`);
      continue;
    }
    const loc = locNodes[0].text.trim();
    let parsed;
    try {
      parsed = new URL(loc);
    } catch {
      errors.push(`invalid <loc>: ${JSON.stringify(loc)}`);
      continue;
    }
    if (parsed.origin !== CANONICAL_ORIGIN) errors.push(`${loc}: origin must be exactly ${CANONICAL_ORIGIN}`);
    if (parsed.protocol !== "https:") errors.push(`${loc}: URL is not HTTPS`);
    if (FORBIDDEN_HOST_MARKERS.some((marker) => loc.toLowerCase().includes(marker))) {
      errors.push(`${loc}: contains a forbidden environment marker`);
    }
    if (seen.has(loc)) errors.push(`${loc}: duplicate <loc>`);
    seen.add(loc);
    if (loc.includes("?") || parsed.search) errors.push(`${loc}: query strings are forbidden`);
    if (parsed.hash) errors.push(`${loc}: URL fragments are forbidden`);
    if (!parsed.pathname.endsWith("/")) errors.push(`${loc}: pathname must have a trailing slash`);

    const lastmodNodes = urlNode.children.filter((node) => localName(node.name) === "lastmod");
    if (lastmodNodes.length > 1) errors.push(`${loc}: multiple <lastmod> elements`);
    if (lastmodNodes.length === 1) {
      const lastmod = lastmodNodes[0].text.trim();
      const dateOnlyTimestamp = parseRealDateOnly(lastmod);
      let timestamp = dateOnlyTimestamp;
      if (timestamp === null && ISO_WITH_OFFSET_RE.test(lastmod) && parseRealDateOnly(lastmod.slice(0, 10)) !== null) {
        const parsedTimestamp = Date.parse(lastmod);
        timestamp = Number.isNaN(parsedTimestamp) ? null : parsedTimestamp;
      }
      if (timestamp === null) errors.push(`${loc}: invalid <lastmod> ${JSON.stringify(lastmod)}`);
      else if (timestamp > now) errors.push(`${loc}: future <lastmod> ${lastmod}`);
    }
  }

  if (errors.length > 0) {
    console.error(`Sitemap validation failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Sitemap valid: ${urls.length} URLs on ${CANONICAL_ORIGIN}; no duplicates, queries, priority, or changefreq`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
