/** Percorsi delle pagine: scritti solo qui e usati da rotte, menu e link. */
export const ROUTES = {
  home: '/',
  timer: '/meditazione',
  guide: '/guida',
  journal: '/diario',
};

/** Parametro dell'indirizzo con la durata suggerita, es. /meditazione?min=5 */
export const MINUTES_PARAM = 'min';

/** Link che apre il timer già impostato su una durata. */
export function timerLink(minutes) {
  return `${ROUTES.timer}?${MINUTES_PARAM}=${minutes}`;
}
