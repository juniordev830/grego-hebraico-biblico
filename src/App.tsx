import { useMemo, useRef, useState } from 'react';
import { cards } from './cards.ts';
import type { Card, Kind, Language } from './cards.ts';
import { dateKey } from './dates.ts';
import { MAX_BACKUP_BYTES, grade, nextReviewDate, optionsFor, parseProgress, queue, recentReviews, remainingExerciseCards } from './review.ts';
import type { Grade, Progress } from './review.ts';
import { searchCards } from './search.ts';
import { useLocalState } from './storage.ts';

type Exercise = { card: Card; options: string[]; selected?: string };
const initial: Progress = { reviews: {}, history: [] };
const labels = { grego: 'Grego koiné', hebraico: 'Hebraico bíblico' };
const cardById = new Map(cards.map(card => [card.id, card]));

export default function App() {
  const today = dateKey();
  const [language, setLanguage] = useState<Language>('grego');
  const [kind, setKind] = useState<Kind>('alphabet');
  const [mode, setMode] = useState<'cards' | 'exercise' | 'table'>('cards');
  const [listQuery, setListQuery] = useState('');
  const [onlyDeckHistory, setOnlyDeckHistory] = useState(false);
  const [state, setState, storageError] = useLocalState('idiomas-v1', initial, parseProgress);
  const restoreAttempt = useRef(0);
  const [backupStatus, setBackupStatus] = useState('');
  function downloadBackup(raw: string, filename: string) {
    const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url; link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function exportBackup() { downloadBackup(JSON.stringify(state), 'progresso-idiomas.json'); }
  function exportStoredBackup() {
    try {
      const raw = localStorage.getItem('idiomas-v1');
      if (raw === null) { setBackupStatus('Nenhum progresso anterior está disponível neste perfil.'); return; }
      downloadBackup(raw, 'progresso-original.json');
      setBackupStatus('Cópia original exportada sem alteração. Pode conter dados inválidos ou antigos.');
    } catch { setBackupStatus('O navegador não permitiu ler o progresso original.'); }
  }
  async function restoreBackup(file: File | undefined) {
    const attempt = ++restoreAttempt.current;
    if (!file) return;
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error();
      const restored = parseProgress(new TextDecoder('utf-8', {fatal: true}).decode(await file.arrayBuffer()));
      if (attempt !== restoreAttempt.current) return;
      if (!window.confirm('Substituir o progresso desta sessão pelo backup? Exporte o progresso atual antes de confirmar.')) return;
      setState(restored);
      resetPractice();
      setBackupStatus('Backup carregado nesta sessão. Confira avisos de armazenamento antes de fechar.');
    } catch {
      if (attempt === restoreAttempt.current) setBackupStatus('Backup inválido. Progresso preservado.');
    }
  }
  const [hidden, setHidden] = useState<string[]>([]);
  const [revealed, show] = useState(false);
  const [exercise, setExercise] = useState<Exercise>();
  const [exerciseSeen, setExerciseSeen] = useState<Set<string>>(() => new Set());
  const deck = useMemo(() => cards.filter(card => card.language === language && card.kind === kind), [language, kind]);
  const listedCards = mode === 'table' ? searchCards(deck, listQuery) : [];
  const visibleHistory = recentReviews(state.history, onlyDeckHistory ? deck : undefined);
  const due = queue(deck, state.reviews, today);
  const upcoming = due.length === 0 ? nextReviewDate(deck, state.reviews, today) : undefined;
  const current = due.find(card => !hidden.includes(card.id));
  const exercisePool = remainingExerciseCards(deck, exerciseSeen);
  const attempts = Object.values(state.reviews).reduce((sum, review) => sum + review.attempts, 0);
  const correct = Object.values(state.reviews).reduce((sum, review) => sum + review.correct, 0);

  function resetPractice() {
    setHidden([]);
    show(false);
    setExercise(undefined);
    setExerciseSeen(new Set());
  }

  function nextExercise() {
    if (!exercisePool.length) {
      setExercise(undefined);
      return;
    }
    const card = exercisePool[Math.floor(Math.random() * exercisePool.length)];
    setExercise({ card, options: optionsFor(card, deck) });
    setExerciseSeen(previous => new Set(previous).add(card.id));
  }

  function record(card: Card, choice: Grade) {
    setState(previous => ({ reviews: { ...previous.reviews, [card.id]: grade(previous.reviews[card.id], choice, today) },
      history: [{ card: card.id, date: today, choice }, ...previous.history].slice(0, 100) }));
    setHidden(previous => [...previous, card.id]);
  }

  const learnLanguage = language === 'grego' ? 'grc' : 'hbo';
  const word = (card: Card) => <bdi lang={learnLanguage} dir={language === 'hebraico' ? 'rtl' : 'ltr'}>{card.script}</bdi>;

  return <div className="split">
    <div className="stack">
      <section className="panel form">
        <div className="two collapse">
          <label>Idioma<select value={language} onChange={e => {setLanguage(e.target.value as Language); setListQuery(''); resetPractice();}}>
            {Object.entries(labels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
          </select></label>
          <label>Conteúdo<select value={kind} onChange={e => {setKind(e.target.value as Kind); setListQuery(''); resetPractice();}}>
            <option value="alphabet">Alfabeto</option><option value="words">Vocabulário</option>
          </select></label>
        </div>
        <div className="row" aria-label="Modo de estudo">
          <button aria-pressed={mode === 'cards'} onClick={() => { setMode('cards'); resetPractice(); }}>Flashcards</button>
          <button aria-pressed={mode === 'exercise'} onClick={() => { if (mode !== 'exercise') { setMode('exercise'); resetPractice(); } }}>Exercício</button>
          <button aria-pressed={mode === 'table'} onClick={() => setMode('table')}>Consultar lista</button>
        </div>
      </section>
      <section className="panel stack" id="pratica" tabIndex={-1}>
        {mode === 'table' && <><h2>{kind === 'alphabet' ? 'Alfabeto' : 'Vocabulário'}</h2>
          <label>Buscar cartão<input type="search" value={listQuery} onChange={e => setListQuery(e.target.value)} /></label>
          <p className="muted" role="status">{listedCards.length
            ? listedCards.length + ' de ' + deck.length + ' cartões'
            : 'Nenhum cartão encontrado.'}</p>
          {listedCards.length > 0 && <ul className="list">{listedCards.map(card => <li className="subtle letter-row" key={card.id}><div className="letter">{word(card)}</div>
            <div><strong>{card.name} · {card.transliteration}</strong><p>{card.sound}</p>{card.reference && <small>{card.reference}</small>}</div>
          </li>)}</ul>}
        </>}
        {mode === 'cards' && <><h2>Flashcards de revisão</h2>
          {current ? <div className="review-card stack">
            <div className="letter large-letter">{word(current)}</div>
            <p className="muted">Tente lembrar {kind === 'alphabet' ? 'o nome e o som' : 'o significado'}.</p>
            {revealed ? <>
              <div role="status"><h3>{current.name} · {current.transliteration}</h3><p>{current.sound}</p><p className="muted">{current.reference}</p></div>
              <div className="row"><button onClick={() => {record(current, 'repetir'); show(false);}}>Repetir hoje</button>
                <button className="primary" onClick={() => {record(current, 'lembrei'); show(false);}}>Lembrei</button></div>
            </> : <button className="primary" onClick={() => show(true)}>Revelar</button>}
          </div> : <><p>Você revisou os cartões disponíveis neste baralho por enquanto.</p>
            {upcoming && <p>Próxima revisão: <time dateTime={upcoming}>{upcoming.split('-').reverse().join('/')}</time></p>}
            {due.length > 0 && <button onClick={() => setHidden([])}>Rever cartões de hoje</button>}</>}
        </>}
        {mode === 'exercise' && <><h2>Reconhecimento</h2>
          {!exercise ? exercisePool.length ? <button className="primary" onClick={nextExercise}>Gerar pergunta</button> : <>
            <p role="status">Você praticou todos os cartões deste baralho.</p>
            <button onClick={() => setExerciseSeen(new Set())}>Começar novo ciclo</button>
          </> : <>
            <div className="letter large-letter">{word(exercise.card)}</div>
            <div className="two collapse">{exercise.options.map(option => <button key={option} disabled={exercise.selected !== undefined} onClick={() => {
              setExercise({ ...exercise, selected: option });
              record(exercise.card, option === exercise.card.name ? 'lembrei' : 'repetir');
            }}>{option}</button>)}</div>
            {exercise.selected && <><p role="status">{exercise.selected === exercise.card.name ? 'Correto' : 'Revise'} · {exercise.card.name} ({exercise.card.transliteration})</p>
              <button onClick={nextExercise}>Próximo exercício</button></>}
          </>}
        </>}
        <p className="muted">As pronúncias escritas são aproximações didáticas. Há diferenças entre tradições; confira as fontes em cada idioma.</p>
        <div className="row">
          <a href="https://www.billmounce.com/greek-alphabet">Alfabeto grego</a>
          <a href="https://hebrew.billmounce.com/BasicsBiblicalHebrew-01.pdf">Alfabeto hebraico</a>
          <a href="https://www.STEPBible.org">STEP Bible</a>
        </div>
        {storageError && <p className="error" role="alert">{storageError}</p>}
      </section>
    </div>
    <aside className="panel stack" id="desempenho" tabIndex={-1}>
      <h2>Seu desempenho</h2>
      <div className="three">
        <div className="stat">A revisar<strong>{due.length}</strong></div>
        <div className="stat">Tentativas<strong>{attempts}</strong></div>
        <div className="stat">Acertos<strong>{attempts ? Math.round(correct * 100 / attempts) : 0}%</strong></div>
      </div>
      <button onClick={exportBackup}>Exportar backup JSON</button>
      {storageError && <button onClick={exportStoredBackup}>Exportar progresso original do navegador</button>}
      <label>Restaurar backup JSON<input type="file" accept=".json,application/json" onChange={e => {
        const file = e.target.files?.[0]; e.target.value = ''; void restoreBackup(file);
      }} /></label>
      <p role="status">{backupStatus}</p>
      <h3>Últimas revisões</h3>
      <label className="check"><input type="checkbox" checked={onlyDeckHistory}
        onChange={event => setOnlyDeckHistory(event.target.checked)} /> Mostrar só revisões do baralho selecionado</label>
      {!visibleHistory.length && <p className="muted" role="status">{onlyDeckHistory
        ? 'Ainda não há revisões neste baralho.'
        : 'Revise um cartão para começar seu histórico.'}</p>}
      <ul className="list">{visibleHistory.map((item, index) => <li className="subtle" key={item.card + ':' + index}>
        <strong>{cardById.get(item.card)?.name ?? item.card} · {item.choice === 'lembrei' ? 'Lembrado' : 'A repetir'}</strong>
        <small> · {item.date.split('-').reverse().join('/')}</small>
      </li>)}</ul>
    </aside>
  </div>;
}
