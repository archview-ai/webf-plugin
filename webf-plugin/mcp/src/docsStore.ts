import fs from "node:fs";
import path from "node:path";

import { bm25Score, buildBm25Index, tokenize } from "./search.js";

export type OpenWebFCodeBlock = {
  lang?: string | null;
  content: string;
};

export type OpenWebFDocSection = {
  id: string;
  page: string;
  pageUrl: string;
  titlePath: string[];
  level: number;
  text: string;
  codeBlocks: OpenWebFCodeBlock[];
};

export type OpenWebFDocsSnapshot = {
  version: number;
  generatedAt: string;
  source: {
    site: string;
    pages: Array<{ page: string; url: string; title: string }>;
  };
  sections: OpenWebFDocSection[];
};

export type DocsSearchFilters = {
  pagePrefix?: string;
  codeOnly?: boolean;
  lang?: string;
};

export type DocsSearchResult = {
  id: string;
  page: string;
  pageUrl: string;
  titlePath: string[];
  snippet: string;
  score: number;
  codeBlockCount: number;
};

export class DocsStore {
  private snapshot: OpenWebFDocsSnapshot;
  private sectionIndex: Map<string, OpenWebFDocSection>;
  private bm25: ReturnType<typeof buildBm25Index>;
  private docTextForIndex: string[];

  constructor(snapshot: OpenWebFDocsSnapshot) {
    this.snapshot = snapshot;
    this.sectionIndex = new Map(snapshot.sections.map((s) => [s.id, s]));

    this.docTextForIndex = snapshot.sections.map((s) => {
      const titleBoost = s.titlePath.join(" ");
      return `${titleBoost}\n${s.text}\n${s.codeBlocks.map((c) => c.content).join("\n")}`;
    });
    this.bm25 = buildBm25Index(this.docTextForIndex);
  }

  static loadFromFile(snapshotPath: string): DocsStore {
    const resolvedPath = path.resolve(snapshotPath);
    const raw = fs.readFileSync(resolvedPath, "utf-8");
    const parsed = JSON.parse(raw) as OpenWebFDocsSnapshot;
    return new DocsStore(parsed);
  }

  listPages(): OpenWebFDocsSnapshot["source"]["pages"] {
    return this.snapshot.source.pages;
  }

  getPage(page: string): { page: OpenWebFDocsSnapshot["source"]["pages"][number] | null; sections: OpenWebFDocSection[] } {
    const pageMeta = this.snapshot.source.pages.find((p) => p.page === page) ?? null;
    const sections = this.snapshot.sections.filter((s) => s.page === page);
    return { page: pageMeta, sections };
  }

  getAllSections(): OpenWebFDocSection[] {
    return this.snapshot.sections;
  }

  getSection(id: string): OpenWebFDocSection | undefined {
    return this.sectionIndex.get(id);
  }

  search(query: string, limit = 8, filters: DocsSearchFilters = {}): DocsSearchResult[] {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) return [];

    const queryTokens = expandQueryTokens(tokenize(normalizedQuery));
    if (queryTokens.length === 0) return [];

    const results: DocsSearchResult[] = [];

    for (let i = 0; i < this.snapshot.sections.length; i++) {
      const section = this.snapshot.sections[i]!;

      if (filters.pagePrefix && !section.page.startsWith(filters.pagePrefix)) continue;
      if (filters.codeOnly && section.codeBlocks.length === 0) continue;
      if (filters.lang) {
        const lang = filters.lang.toLowerCase();
        const hasLang = section.codeBlocks.some((c) => (c.lang ?? "").toLowerCase() === lang);
        if (!hasLang) continue;
      }

      let score = bm25Score(this.bm25, i, queryTokens);

      const titleText = section.titlePath.join(" ").toLowerCase();
      for (const token of queryTokens) {
        if (titleText.includes(token)) score += 1.25;
      }

      if (score <= 0) continue;

      const snippet = buildSnippet(section.text, queryTokens);
      results.push({
        id: section.id,
        page: section.page,
        pageUrl: section.pageUrl,
        titlePath: section.titlePath,
        snippet,
        score,
        codeBlockCount: section.codeBlocks.length,
      });
    }

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, Math.max(1, limit));
  }
}

function buildSnippet(text: string, queryTokens: string[]): string {
  const normalized = text.replace(/\\s+/g, " ").trim();
  if (!normalized) return "";

  const lower = normalized.toLowerCase();
  let bestIdx = -1;
  for (const token of queryTokens) {
    const idx = lower.indexOf(token);
    if (idx >= 0 && (bestIdx === -1 || idx < bestIdx)) bestIdx = idx;
  }

  const start = Math.max(0, (bestIdx === -1 ? 0 : bestIdx) - 80);
  const end = Math.min(normalized.length, start + 240);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < normalized.length ? "…" : "";
  return `${prefix}${normalized.slice(start, end)}${suffix}`;
}

const QUERY_SYNONYMS: Record<string, string[]> = {
  webfbundle: ["bundle"],
  bundle: ["webfbundle"],
  webfcontroller: ["controller"],
  controller: ["webfcontroller"],
  webfcontrollermanager: ["controller", "manager"],
  webfsubview: ["subview"],
  subview: ["webfsubview"],
  lcp: ["largest", "contentful", "paint"],
  fcp: ["first", "contentful", "paint"],
  fp: ["first", "paint"],
};

function expandQueryTokens(tokens: string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();

  const push = (t: string) => {
    if (!t || seen.has(t)) return;
    seen.add(t);
    out.push(t);
  };

  for (const t of tokens) {
    push(t);
    for (const syn of QUERY_SYNONYMS[t] ?? []) push(syn);
  }

  return out;
}
