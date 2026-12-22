type SearchableCard = { name: string; transliteration: string; script: string };

// Match ordinary and word-final forms without changing displayed spelling.
const finalHebrew: Record<string, string> = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };

const normalize = (value: string) => value.normalize('NFD')
  .replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ')
  .replace(/[ךםןףץ]/g, letter => finalHebrew[letter]).trim();

export function searchCards<T extends SearchableCard>(deck: readonly T[], query: string): readonly T[] {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return deck;
  const terms = normalizedQuery.split(/\s+/u);
  return deck.filter(card => {
    const fields = [card.name, card.transliteration, card.script].map(normalize);
    return terms.every(term => fields.some(field => field.includes(term)));
  });
}
