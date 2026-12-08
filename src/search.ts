type SearchableCard = { name: string; transliteration: string; script: string };

const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ').trim();

export function searchCards<T extends SearchableCard>(deck: readonly T[], query: string): readonly T[] {
  const term = normalize(query);
  if (!term) return deck;
  return deck.filter(card =>
    [card.name, card.transliteration, card.script].some(value => normalize(value).includes(term)),
  );
}
