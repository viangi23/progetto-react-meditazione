import { useEffect } from 'react';

const DEFAULT_TITLE = 'Calma · Meditazione';

/** Imposta il titolo della scheda del browser e lo ripristina quando il componente scompare. */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Calma` : DEFAULT_TITLE;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
}
