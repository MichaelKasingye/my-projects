// Hand-written search index: tokenising, prefix and simple fuzzy matching with field weights.

const STOP = new Set(['the', 'a', 'an', 'and', 'or', 'of', 'for', 'to', 'in', 'on', 'with', 'by', 'at', 'is', 'it', 'its']);

export function normalise(text) {
  return String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function tokenize(text) {
  return normalise(text).split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t));
}

/** Damerau-free Levenshtein distance, capped for speed. */
export function editDistance(a, b, cap = 3) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let diag = prev[0]; prev[0] = i; let rowMin = prev[0];
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp; rowMin = Math.min(rowMin, prev[j]);
    }
    if (rowMin > cap) return cap + 1;
  }
  return prev[b.length];
}

/**
 * Build an index.
 * @param {object[]} docs
 * @param {{field: string|((d: object) => string), weight: number}[]} fields
 */
export function createIndex(docs, fields) {
  const entries = docs.map((doc, i) => {
    const terms = new Map();
    for (const f of fields) {
      const text = typeof f.field === 'function' ? f.field(doc) : doc[f.field];
      for (const t of tokenize(Array.isArray(text) ? text.join(' ') : text)) {
        terms.set(t, Math.max(terms.get(t) || 0, f.weight));
      }
    }
    return { i, doc, terms };
  });
  const vocab = new Set(entries.flatMap((e) => Array.from(e.terms.keys())));

  return {
    /** Returns docs sorted by score; empty query returns all docs in original order. */
    search(query) {
      const qTerms = tokenize(query);
      if (!qTerms.length) return docs.slice();
      const scored = [];
      for (const e of entries) {
        let total = 0;
        let matchedAll = true;
        for (const q of qTerms) {
          let best = 0;
          for (const [term, w] of e.terms) {
            let s = 0;
            if (term === q) s = 3 * w;
            else if (term.startsWith(q)) s = 2 * w;
            else if (q.length >= 4 && term.length >= 4 && editDistance(q, term, q.length >= 7 ? 2 : 1) <= (q.length >= 7 ? 2 : 1)) s = 1 * w;
            if (s > best) best = s;
          }
          if (!best) { matchedAll = false; break; }
          total += best;
        }
        if (matchedAll) scored.push({ doc: e.doc, score: total, i: e.i });
      }
      return scored.sort((a, b) => b.score - a.score || a.i - b.i).map((s) => s.doc);
    },
    /** Close vocabulary terms, for "did you mean" suggestions in empty states. */
    suggest(query, limit = 3) {
      const q = tokenize(query)[0];
      if (!q) return [];
      return Array.from(vocab).map((t) => [t, editDistance(q, t, 3)]).filter(([, d]) => d <= 3)
        .sort((a, b) => a[1] - b[1]).slice(0, limit).map(([t]) => t);
    },
  };
}
