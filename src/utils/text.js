/** Sceglie tra singolare e plurale: plural(1, 'sessione', 'sessioni') → "sessione". */
export function plural(count, singular, pluralForm) {
  return count === 1 ? singular : pluralForm;
}
