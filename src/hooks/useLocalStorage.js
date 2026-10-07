import { useEffect, useState } from 'react';

/**
 * Come `useState`, ma il valore viene salvato nel browser (localStorage).
 * Se lo storage non è disponibile o contiene dati corrotti, usa il valore iniziale
 * senza mai lanciare errori.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key);
      return saved === null ? initialValue : JSON.parse(saved);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage pieno o bloccato: l'app continua a funzionare senza salvataggio */
    }
  }, [key, value]);

  return [value, setValue];
}
