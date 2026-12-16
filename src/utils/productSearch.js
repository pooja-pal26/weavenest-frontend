/**
 * Search utility with typo tolerance (Levenshtein), fuzzy word matching, and domain synonyms.
 */

const SYNONYM_GROUPS = [
  ['kanjeevaram', 'kanchipuram', 'kanjivaram', 'kanchi'],
  ['saree', 'sari', 'sarees', 'saris'],
  ['banarasi', 'banaras', 'banarsi', 'varanasi'],
  ['chikankari', 'chikan', 'lucknowi'],
  ['dupatta', 'chunni', 'stole'],
  ['suit', 'suits', 'kurta', 'anarkali'],
];

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTokenVariants(token) {
  const variants = new Set([token]);
  for (const group of SYNONYM_GROUPS) {
    if (group.some((term) => term === token || (token.length >= 4 && term.startsWith(token)))) {
      group.forEach((term) => variants.add(term));
    }
  }
  return Array.from(variants);
}

function levenshteinDistance(a, b) {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const prev = Array.from({ length: n + 1 }, (_, i) => i);
  const curr = new Array(n + 1);

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= n; j++) {
      prev[j] = curr[j];
    }
  }
  return prev[n];
}

function tokenMatchesHaystack(token, hayText, hayWords) {
  const variants = getTokenVariants(token);

  for (const variant of variants) {
    if (hayText.includes(variant)) {
      return true;
    }
    const maxDist = variant.length >= 9 ? 3 : variant.length >= 6 ? 2 : variant.length >= 4 ? 1 : 0;
    if (maxDist > 0) {
      for (const word of hayWords) {
        if (Math.abs(word.length - variant.length) <= maxDist) {
          if (levenshteinDistance(variant, word) <= maxDist) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

export function matchesProductSearch(product, rawQuery) {
  const normalizedQuery = normalizeText(rawQuery);
  if (!normalizedQuery) return true;

  const rawHay = [
    product?.title,
    product?.subtitle,
    product?.fabric,
    product?.category,
    product?.collectionGroup,
    product?.color,
    product?.weave,
    product?.description,
    Array.isArray(product?.occasions) ? product.occasions.join(' ') : '',
    product?.sku,
  ]
    .filter(Boolean)
    .join(' ');

  const hayText = normalizeText(rawHay);
  const hayWords = hayText.split(' ').filter(Boolean);
  const queryTokens = normalizedQuery.split(' ').filter(Boolean);

  return queryTokens.every((token) => tokenMatchesHaystack(token, hayText, hayWords));
}
