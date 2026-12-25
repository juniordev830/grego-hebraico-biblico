import type { Card } from './cards.ts';
import { addDays } from './dates.ts';

export type Review = { due: string; streak: number; attempts: number; correct: number };
export type Grade = 'repetir' | 'lembrei';
export type Progress = {
  reviews: Record<string, Review>;
  history: Array<{ card: string; date: string; choice: Grade }>;
};

export function recentReviews(history: readonly Progress['history'][number][], deck?: readonly Pick<Card, 'id'>[]) {
  if (deck === undefined) return history.slice(0, 12);
  const cardIds = new Set(deck.map(card => card.id));
  return history.filter(item => cardIds.has(item.card)).slice(0, 12);
}

function dateString(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

function count(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= 1_000_000_000;
}

export const MAX_BACKUP_BYTES = 1_000_000;
function cardId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z][a-z0-9-]{0,63}$/.test(value) && value !== 'constructor' && value !== 'prototype';
}
function exactKeys(value: object, keys: string[]) {
  return Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}
export function parseProgress(raw: string): Progress {
  if (new TextEncoder().encode(raw).length > MAX_BACKUP_BYTES) throw new Error('Progresso de revisão inválido.');

  const progress: Partial<Progress> | null = JSON.parse(raw);
  if (!progress || !exactKeys(progress, ['reviews', 'history']) || !progress.reviews || typeof progress.reviews !== 'object' || Array.isArray(progress.reviews)
      || !Object.entries(progress.reviews).every(([id, entry]) => cardId(id) && entry && exactKeys(entry, ['due','attempts','correct','streak']) && dateString(entry.due)
        && count(entry.attempts) && count(entry.correct) && count(entry.streak)
        && entry.correct <= entry.attempts && entry.streak <= entry.correct)
      || !Array.isArray(progress.history) || progress.history.length > 100 || !progress.history.every(entry => entry && exactKeys(entry, ['card','date','choice']) && cardId(entry.card)
        && dateString(entry.date) && (entry.choice === 'repetir' || entry.choice === 'lembrei'))) {
    throw new Error('Progresso de revisão inválido.');
  }
  return { reviews: progress.reviews, history: progress.history };
}


export function grade(previous: Review | undefined, choice: Grade, today: string): Review {
  const correct = choice === 'lembrei';
  const streak = correct ? Math.min(1_000_000_000, (previous?.streak ?? 0) + 1) : 0;
  const intervals = [1, 3, 7, 14, 30];
  return {
    streak,
    due: addDays(today, correct ? intervals[Math.min(streak - 1, intervals.length - 1)] : 0),
    attempts: Math.min(1_000_000_000, (previous?.attempts ?? 0) + 1),
    correct: Math.min(1_000_000_000, (previous?.correct ?? 0) + Number(correct)),
  };
}

export function queue(cards: Card[], reviews: Record<string, Review>, today: string) {
  return cards.filter(card => !reviews[card.id] || reviews[card.id].due <= today).sort((a, b) =>
    (reviews[a.id]?.due ?? '').localeCompare(reviews[b.id]?.due ?? '') || a.id.localeCompare(b.id, undefined, { numeric: true }));
}

export function nextReviewDate(deck: readonly Pick<Card, 'id'>[], reviews: Record<string, Review>, today: string): string | undefined {
  let next: string | undefined;
  for (const card of deck) {
    const due = reviews[card.id]?.due;
    if (due && due > today && (!next || due < next)) next = due;
  }
  return next;
}

export function remainingExerciseCards(deck: readonly Card[], seen: ReadonlySet<string>): Card[] {
  return deck.filter(card => !seen.has(card.id));
}

export function optionsFor(card: Card, deck: Card[], random = Math.random) {
  const choices = [...new Set(deck.map(item => item.name))].filter(name => name !== card.name);
  const options = [card.name];
  while (options.length < 4 && choices.length) options.push(choices.splice(Math.floor(random() * choices.length), 1)[0]);
  for (let index = options.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [options[index], options[other]] = [options[other], options[index]];
  }
  return options;
}
