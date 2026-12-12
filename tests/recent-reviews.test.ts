import assert from 'node:assert/strict';
import test from 'node:test';
import { recentReviews } from '../src/review.ts';
import type { Progress } from '../src/review.ts';

test('filtra antes de limitar, preservando registros recentes da seleção e todo o histórico', () => {
  const history: Progress['history'] = [
    ...Array.from({ length: 12 }, () => ({ card: 'outro-baralho', choice: 'lembrei' as const, date: '2026-12-12' })),
    { card: 'cartao-atual', choice: 'repetir', date: '2026-12-11' },
    { card: 'cartao-atual', choice: 'lembrei', date: '2026-12-10' },
  ];
  const snapshot = JSON.stringify(history);
  assert.deepEqual(recentReviews(history), history.slice(0, 12));
  assert.deepEqual(recentReviews(history, [{ id: 'cartao-atual' }]), history.slice(12));
  assert.deepEqual(recentReviews(history, []), []);
  assert.equal(JSON.stringify(history), snapshot);
});
