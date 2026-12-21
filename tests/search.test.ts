import assert from 'node:assert/strict';
import test from 'node:test';
import { searchCards } from '../src/search.ts';

const first = {name: 'Pálmo inventado', transliteration: 'Brȯma', script: 'ξ\u0301λ'};
const second = {name: 'Outro cartão', transliteration: 'Zeba', script: 'ט\u05B7ט'};
const deck = [first, second];

test('busca em cada campo sem diferenciar caixa, acentos e sinais combinantes', () => {
  assert.deepEqual(searchCards(deck, '  PALMO  '), [first]);
  assert.deepEqual(searchCards(deck, 'broma'), [first]);
  assert.deepEqual(searchCards(deck, 'ξλ'), [first]);
  assert.deepEqual(searchCards(deck, 'טט'), [second]);
});

test('preserva ordem e lista completa na busca vazia e aceita nenhum resultado', () => {
  assert.equal(searchCards(deck, '  '), deck);
  assert.equal(searchCards(deck, '\u0301'), deck);
  assert.deepEqual(searchCards(deck, 'a'), [first, second]);
  assert.deepEqual(searchCards(deck, 'inexistente'), []);
});

test('iguala sigma final, sigma medial e sigma maiúsculo na busca grega', () => {
  const greek = {name: 'Forma fictícia', transliteration: 'Fip', script: 'Φιπός'};
  for (const query of ['Σ', 'σ', 'ς', 'ΦΙΠΟΣ', 'φιποσ']) {
    assert.deepEqual(searchCards([greek], query), [greek]);
  }
});

test('combina termos de campos diferentes, em qualquer ordem, sem misturar cartões', () => {
  assert.deepEqual(searchCards(deck, ' ξλ\tPALMO   broma '), [first]);
  assert.deepEqual(searchCards(deck, 'cartao Zeba'), [second]);
  assert.deepEqual(searchCards(deck, 'palmo zeba'), []);
  assert.deepEqual(searchCards(deck, 'palmo inventado'), [first]);
});

test('iguala as cinco formas finais do hebraico apenas na busca', () => {
  const hebrew = [
    {name: 'Paz', transliteration: 'shalom', script: 'שָׁלוֹם'},
    {name: 'Rei', transliteration: 'melekh', script: 'מֶלֶךְ'},
    {name: 'Filho', transliteration: 'ben', script: 'בֵּן'},
    {name: 'Nariz', transliteration: 'af', script: 'אַף'},
    {name: 'Terra', transliteration: 'erets', script: 'אֶרֶץ'},
  ];
  const searches = ['שלומ', 'מלכ', 'בנ', 'אפ', 'ארצ'];
  for (const [i, query] of searches.entries()) {
    const results = searchCards(hebrew, query);
    assert.deepEqual(results, [hebrew[i]]);
    assert.equal(results[0].script, hebrew[i].script);
  }
  assert.deepEqual(searchCards(hebrew, 'שלום'), [hebrew[0]]);
});
