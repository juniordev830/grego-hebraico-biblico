import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cards } from '../src/cards.ts';
import { grade, nextReviewDate, optionsFor, queue, remainingExerciseCards } from '../src/review.ts';

test('o intervalo das revisões segue o calendário civil', t => {
  const previous = process.env.TZ;
  process.env.TZ = 'Pacific/Apia';
  t.after(() => {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  });
  assert.equal(grade(undefined, 'lembrei', '2011-12-29').due, '2011-12-30');
});

test('alfabetos incluem 24 letras gregas e 22 letras hebraicas e formas finais', () => {
  assert.equal(cards.filter(card => card.language === 'grego' && card.kind === 'alphabet').length, 24);
  assert.equal(cards.filter(card => card.language === 'hebraico' && card.kind === 'alphabet').length, 22);
  assert.ok(cards.some(card => card.script.includes('ς')));
  assert.ok(cards.some(card => card.script.includes('ך')));
});
test('cada carta tem ID distinto e vocabulário inclui referência', () => {
  assert.equal(new Set(cards.map(card => card.id)).size, cards.length);
  assert.ok(cards.filter(card => card.kind === 'words').every(card => card.reference));
});
test('revisão espaçada reage a acertos, erros e mudança de ano', () => {
  const first = grade(undefined, 'lembrei', '2026-12-31');
  assert.deepEqual(first, { streak: 1, due: '2027-01-01', attempts: 1, correct: 1 });
  const second = grade(first, 'lembrei', first.due);
  assert.equal(second.due, '2027-01-04');
  const miss = grade(second, 'repetir', second.due);
  assert.deepEqual(miss, { streak: 0, due: '2027-01-04', attempts: 3, correct: 2 });
});
test('fila inclui cartões novos ou vencidos', () => {
  const [a, b] = cards;
  assert.deepEqual(queue([a, b], { [a.id]: grade(undefined, 'lembrei', '2026-11-14') }, '2026-11-14'), [b]);
});
test('exercício traz uma resposta correta e três alternativas distintas', () => {
  const result = optionsFor(cards[0], cards.slice(0, 6), () => 0);
  assert.equal(new Set(result).size, 4);
  assert.equal(result.filter(item => item === 'Alfa').length, 1);
});


test('reconhecimento não reapresenta cartões vistos até começar outro ciclo', () => {
  const deck = cards.filter(card => card.language === 'grego' && card.kind === 'alphabet');
  const used = new Set<string>();
  assert.ok(deck.length > 1);
  for (let index = 0; index < deck.length; index++) {
    const next = remainingExerciseCards(deck, used)[0];
    assert.equal(next.id, deck[index].id);
    used.add(next.id);
  }
  assert.deepEqual(remainingExerciseCards(deck, used), []);
  assert.deepEqual(remainingExerciseCards(deck, new Set()), deck);
});

test('próxima revisão considera apenas datas futuras no baralho selecionado', () => {
  const [a, b, other, newCard, dueToday] = cards;
  const reviews = {
    [a.id]: grade(undefined, 'lembrei', '2027-01-03'),
    [b.id]: grade(undefined, 'lembrei', '2026-12-31'),
    [other.id]: grade(undefined, 'lembrei', '2026-12-30'),
    [dueToday.id]: grade(undefined, 'repetir', '2026-12-30'),
  };
  assert.equal(nextReviewDate([a, b, newCard, dueToday], reviews, '2026-12-30'), '2027-01-01');
  assert.equal(nextReviewDate([newCard, dueToday], reviews, '2026-12-30'), undefined);
  assert.equal(nextReviewDate([a, b], reviews, '2027-01-04'), undefined);
});
