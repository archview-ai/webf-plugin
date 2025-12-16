export type TokenizeOptions = {
  maxTokenLength?: number;
};

const DEFAULT_STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "but",
  "by",
  "for",
  "from",
  "has",
  "have",
  "how",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "of",
  "on",
  "or",
  "that",
  "the",
  "their",
  "then",
  "there",
  "these",
  "this",
  "to",
  "with",
  "you",
  "your"
]);

export function tokenize(text: string, options: TokenizeOptions = {}): string[] {
  const maxTokenLength = options.maxTokenLength ?? 48;
  return text
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && t.length <= maxTokenLength && !DEFAULT_STOPWORDS.has(t));
}

export type BM25Index = {
  avgDocLen: number;
  docLens: number[];
  docTermFreqs: Array<Map<string, number>>;
  docFreq: Map<string, number>;
  docCount: number;
};

export function buildBm25Index(docTexts: string[]): BM25Index {
  const docTermFreqs: Array<Map<string, number>> = [];
  const docLens: number[] = [];
  const docFreq = new Map<string, number>();

  for (const text of docTexts) {
    const tokens = tokenize(text);
    docLens.push(tokens.length);

    const tf = new Map<string, number>();
    for (const token of tokens) tf.set(token, (tf.get(token) ?? 0) + 1);
    docTermFreqs.push(tf);

    for (const token of tf.keys()) docFreq.set(token, (docFreq.get(token) ?? 0) + 1);
  }

  const docCount = docTexts.length;
  const avgDocLen = docLens.reduce((a, b) => a + b, 0) / Math.max(1, docCount);

  return { avgDocLen, docLens, docTermFreqs, docFreq, docCount };
}

export type BM25ScoreOptions = {
  k1?: number;
  b?: number;
};

export function bm25Score(
  index: BM25Index,
  docIndex: number,
  queryTokens: string[],
  options: BM25ScoreOptions = {}
): number {
  const k1 = options.k1 ?? 1.2;
  const b = options.b ?? 0.75;

  const tf = index.docTermFreqs[docIndex];
  const docLen = index.docLens[docIndex] ?? 0;
  const denomNorm = k1 * (1 - b + (b * docLen) / Math.max(1e-9, index.avgDocLen));

  let score = 0;
  for (const token of queryTokens) {
    const freq = tf.get(token) ?? 0;
    if (freq === 0) continue;

    const df = index.docFreq.get(token) ?? 0;
    const idf = Math.log(1 + (index.docCount - df + 0.5) / (df + 0.5));

    score += idf * ((freq * (k1 + 1)) / (freq + denomNorm));
  }
  return score;
}
