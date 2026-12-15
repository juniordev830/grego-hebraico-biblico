type SearchableCard = { name: string; transliteration: string; script: string };

const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ').trim();

export function searchCards<T extends SearchableCard>(deck: readonly T[], query: string): readonly T[] {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return deck;
  const terms = normalizedQuery.split(/\s+/u);
  return deck.filter(card => {
    const fields = [card.name, card.transliteration, card.script].map(normalize);
    return terms.every(term => fields.some(field => field.includes(term)));
  });
}
