import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** A ogni cambio di pagina riporta lo scorrimento in cima (il router da solo non lo fa). */
export function useScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo?.(0, 0);
  }, [pathname]);
}
