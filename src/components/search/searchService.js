import { useState, useEffect } from 'react';

/**
 * Reusable React hook that debounces a rapidly changing value (e.g. search input).
 */
export function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

/**
 * Tokenized, weighted client-side search across an array of objects.
 *
 * @param {Array<Object>} items
 * @param {string} query
 * @param {Array<string | { name: string, weight?: number, get?: (item: any) => string }>} fields
 * @returns {Array<Object>}
 */
export function searchItems(items = [], query = '', fields = []) {
  const trimmed = String(query || '').trim().toLowerCase();
  if (!trimmed) return [];

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  const normalizedFields = fields.map((f) =>
    typeof f === 'string'
      ? { name: f, weight: 1, get: (item) => item?.[f] }
      : { name: f.name, weight: f.weight ?? 1, get: f.get || ((item) => item?.[f.name]) }
  );

  const scored = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const fieldTexts = normalizedFields.map((f) => ({
      text: String(f.get(item) ?? '').toLowerCase(),
      weight: f.weight
    }));

    let totalScore = 0;
    let allTokensMatched = true;

    for (const token of tokens) {
      let tokenBest = 0;
      for (const ft of fieldTexts) {
        if (!ft.text) continue;
        const idx = ft.text.indexOf(token);
        if (idx !== -1) {
          const prefixBoost = idx === 0 ? 1.5 : 1;
          const exactBoost = ft.text === token ? 2 : 1;
          const score = ft.weight * prefixBoost * exactBoost;
          if (score > tokenBest) tokenBest = score;
        }
      }
      if (tokenBest === 0) {
        allTokensMatched = false;
        break;
      }
      totalScore += tokenBest;
    }

    if (allTokensMatched) {
      scored.push({ item, score: totalScore });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.item);
}
