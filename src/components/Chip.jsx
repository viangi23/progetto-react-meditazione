/** Pulsante a pillola per scegliere un'opzione: `active` è quella scelta (e lo dice anche agli screen reader). */
export default function Chip({ active, onClick, children }) {
  return (
    <button type="button" className={`chip ${active ? 'chip--active' : ''}`} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
}
