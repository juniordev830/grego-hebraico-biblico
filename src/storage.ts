import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

export function persistIfUnchanged(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  key: string,
  expected: string | null,
  next: string,
): boolean {
  if (storage.getItem(key) !== expected) return false;
  if (expected !== next) storage.setItem(key, next);
  return true;
}

export function useLocalState<T>(key: string, fallback: T, decode: (raw: string) => T): [T, Dispatch<SetStateAction<T>>, string] {
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return { value: raw === null ? fallback : decode(raw), error: '', raw };
    } catch {
      return {
        value: fallback, raw: null,
        error: 'Não foi possível ler o progresso local. Os dados anteriores foram preservados, e novas revisões ficam nesta sessão.',
      };
    }
  });
  const [state, setState] = useState(initial.value);
  const lastSaved = useRef({ value: initial.value, raw: initial.raw });
  const [error, setError] = useState(initial.error);
  useEffect(() => {
    if (initial.error || Object.is(lastSaved.current.value, state)) return;
    let active = true;

    function persist() {
      if (!active) return; // This render may have been replaced while waiting for the lock.
      const raw = JSON.stringify(state);
      decode(raw);
      if (!persistIfUnchanged(localStorage, key, lastSaved.current.raw, raw)) {
        setError('Outra aba alterou o progresso. A nova revisão não foi salva e fica nesta sessão. Exporte seu backup antes de recarregar para abrir o progresso salvo.');
        return;
      }
      lastSaved.current = { value: state, raw };
      setError('');
    }

    function reportFailure() {
      if (active) setError('O navegador impediu o armazenamento. As alterações podem se perder ao fechar a página.');
    }

    try {
      if (navigator.locks) void navigator.locks.request('grego-hebraico-biblico:' + key, persist).catch(reportFailure);
      else setError('Navegador sem Web Locks: progresso permanece nesta sessão. Exporte o backup antes de sair.');
    } catch {
      reportFailure();
    }
    return () => { active = false; };
  }, [key, state, initial.error, decode]);
  return [state, setState, error];
}
