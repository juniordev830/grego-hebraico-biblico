import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grade, parseProgress } from '../src/review.ts';

const progress = {
  reviews: { a1: grade(undefined, 'lembrei', '2026-11-19') },
  history: [{ card: 'a1', date: '2026-11-19', choice: 'lembrei' }],
};

test('o progresso mantém os cartões agendados e o histórico', () => {
  assert.deepEqual(parseProgress(JSON.stringify(progress)), progress);
});

test('revisões com datas inválidas e históricos incompletos são rejeitados', () => {
  assert.throws(() => parseProgress(JSON.stringify({ ...progress, history: [null] })), /Progresso de revisão inválido/);
  const a1 = { ...progress.reviews.a1, due: '2026-02-30' };
  assert.throws(() => parseProgress(JSON.stringify({ ...progress, reviews: { a1 } })), /Progresso de revisão inválido/);
});

test('histórico maior que o limite e contagens impossíveis são rejeitados', () => {
  assert.throws(() => parseProgress(JSON.stringify({...progress, history: Array(101).fill(progress.history[0])})), /Progresso de revisão inválido/);
  assert.throws(() => parseProgress('{"reviews":{"__proto__":{"due":"2026-11-20","attempts":1,"correct":1,"streak":1}},"history":[]}'), /Progresso de revisão inválido/);
  assert.throws(() => parseProgress(JSON.stringify({...progress, history: [{...progress.history[0],card:"a1",secret:"private"}]})), /Progresso de revisão inválido/);
});

test('agendamento mantém data civil de quatro dígitos no limite superior', () => {
  const review = grade(undefined, 'lembrei', '9999-12-31');
  assert.equal(review.due, '9999-12-31');
  assert.doesNotThrow(() => parseProgress(JSON.stringify({reviews: {a1: review}, history: []})));
});
