const words = (text = '') => text.normalize('NFD').replace(/\p{Diacritic}/gu, '')
  .toLowerCase().match(/[\p{L}\p{N}]+(?:[#+]+)?/gu) ?? [];

export function catalogSearch(cards: NodeListOf<HTMLElement>) {
  const index = Array.from(cards, card => ({
    card,
    primary: words(card.dataset.search),
    features: (card.dataset.features ?? '').split('\n').map(words),
  }));
  return (query: string, group = 'all') => {
    const terms = words(query).filter(term => !['de', 'la', 'el', 'the', 'a'].includes(term));
    const matches = (tokens: string[]) => terms.every(term =>
      tokens.some(word => word.startsWith(term) || word === 'cyber' + term));
    const eligible = index.filter(({ card }) => group === 'all' || card.dataset.appGroup === group);
    // Prefer task matches. Search detailed features when no app covers the main intent.
    const direct = eligible.filter(item => matches(item.primary));
    const results = direct.length ? direct : eligible.filter(item =>
      item.features.some(feature => matches([...item.primary, ...feature])));
    const visible = new Set(results.map(item => item.card));
    for (const { card } of index) card.hidden = !visible.has(card);
    return visible.size;
  };
}
