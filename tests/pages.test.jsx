import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { MeditationProvider } from '../src/context/MeditationContext.jsx';

// Il suono usa la Web Audio API (assente in jsdom): lo sostituiamo con funzioni vuote.
vi.mock('../src/utils/audio.js', () => ({
  startAmbientSound: vi.fn(() => vi.fn()),
  playBell: vi.fn(),
  unlockAudio: vi.fn(),
}));

function renderApp(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <MeditationProvider>
        <App />
      </MeditationProvider>
    </MemoryRouter>,
  );
}

describe('Navigazione', () => {
  it('mostra la home e le altre pagine dal menu', async () => {
    const user = userEvent.setup();
    renderApp('/');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Ritrova la calma/);

    const nav = screen.getByRole('navigation', { name: 'Menu principale' });
    await user.click(within(nav).getByRole('link', { name: 'Guida' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Guida alle tecniche' })).toBeInTheDocument();

    await user.click(within(nav).getByRole('link', { name: 'Diario' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Il tuo diario' })).toBeInTheDocument();
  });

  it('mostra una pagina "non trovata" per le rotte inesistenti', () => {
    renderApp('/pagina-che-non-esiste');
    expect(screen.getByRole('heading', { name: 'Pagina non trovata' })).toBeInTheDocument();
  });

  it('"Vai al contenuto" sposta il focus sul contenuto senza cambiare pagina', async () => {
    const user = userEvent.setup();
    renderApp('/guida');

    await user.tab();
    expect(screen.getByRole('link', { name: 'Vai al contenuto' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(screen.getByRole('main')).toHaveFocus();
    expect(screen.getByRole('heading', { level: 1, name: 'Guida alle tecniche' })).toBeInTheDocument();
  });

  it('il menu mobile si apre e si chiude', async () => {
    const user = userEvent.setup();
    renderApp('/');
    const toggle = screen.getByRole('button', { name: 'Menu' });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Chiudi' })).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('Guida', () => {
  it('"Prova con il timer" apre il timer con la durata consigliata', async () => {
    const user = userEvent.setup();
    renderApp('/guida');

    await user.click(screen.getAllByRole('link', { name: /Prova con il timer \(15 min\)/ })[0]);

    expect(screen.getByRole('heading', { level: 1, name: 'Timer di meditazione' })).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent('15:00');
    expect(screen.getByLabelText(/Oppure scegli tu/)).toHaveValue(15);
  });
});

describe('Timer di meditazione', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  it('parte da 10 minuti e permette di scegliere una durata rapida', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    expect(screen.getByRole('timer')).toHaveTextContent('10:00');
    await user.click(screen.getByRole('button', { name: '20 min' }));
    expect(screen.getByRole('timer')).toHaveTextContent('20:00');
  });

  it('accetta una durata personalizzata e rifiuta i valori non validi', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');
    const input = screen.getByLabelText(/Oppure scegli tu/);

    await user.clear(input);
    await user.type(input, '7');
    expect(screen.getByRole('timer')).toHaveTextContent('07:00');

    await user.clear(input);
    await user.type(input, '500');
    expect(screen.getByRole('alert')).toHaveTextContent(/tra 1 e 180/);
    // Digitando "500" si passa da 5 e 50 (validi) a 500 (non valido): resta l'ultima durata valida.
    expect(screen.getByRole('timer')).toHaveTextContent('50:00');
  });

  it('con una durata non valida "Inizia" non parte e porta il focus sul campo da correggere', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');
    const input = screen.getByLabelText(/Oppure scegli tu/);

    await user.clear(input);
    await user.type(input, '200');
    const primary = screen.getByRole('button', { name: 'Inizia' });
    expect(primary).toHaveAttribute('aria-disabled', 'true');
    expect(primary).toHaveAccessibleDescription(/tra 1 e 180/);

    await user.click(primary);
    expect(screen.getByText('Pronto')).toBeInTheDocument(); // non sono partiti i 20 minuti digitati prima
    expect(input).toHaveFocus();

    await user.type(input, '{Backspace}'); // "200" → "20"
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(primary);
    expect(screen.getByText('In corso')).toBeInTheDocument();
  });

  it('una durata rapida corregge il campo anche se i minuti sono quelli già impostati', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');
    const input = screen.getByLabelText(/Oppure scegli tu/);

    await user.clear(input);
    await user.type(input, '200'); // il timer resta sull'ultimo valore valido: 20
    await user.click(screen.getByRole('button', { name: '20 min' }));

    expect(input).toHaveValue(20);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('si può avviare, mettere in pausa, riprendere e azzerare', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    await user.click(screen.getByRole('button', { name: 'Inizia' }));
    await act(async () => { vi.advanceTimersByTime(30_000); });
    expect(screen.getByRole('timer')).toHaveTextContent('09:30');
    expect(screen.getByText('In corso')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Pausa' }));
    await act(async () => { vi.advanceTimersByTime(60_000); });
    expect(screen.getByRole('timer')).toHaveTextContent('09:30'); // fermo in pausa
    expect(screen.getByText('In pausa')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Riprendi' }));
    await act(async () => { vi.advanceTimersByTime(10_000); });
    expect(screen.getByRole('timer')).toHaveTextContent('09:20');

    await user.click(screen.getByRole('button', { name: 'Azzera' }));
    expect(screen.getByRole('timer')).toHaveTextContent('10:00');
    expect(screen.getByRole('button', { name: 'Inizia' })).toBeInTheDocument();
  });

  it('da tastiera il focus resta sui pulsanti quando il timer cambia stato', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    const primary = screen.getByRole('button', { name: 'Inizia' });
    primary.focus();
    await user.keyboard('{Enter}');
    expect(primary).toHaveTextContent('Pausa');
    expect(primary).toHaveFocus(); // stesso pulsante, cambia solo la scritta

    await user.keyboard(' ');
    expect(primary).toHaveTextContent('Riprendi');
    expect(primary).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Azzera' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('button', { name: 'Azzera' })).not.toBeInTheDocument();
    expect(primary).toHaveTextContent('Inizia');
    expect(primary).toHaveFocus(); // "Azzera" è sparito: il focus passa al pulsante principale
  });

  it('a fine sessione il focus resta sul pulsante e "Nuova sessione" riparte da capo', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    await user.click(screen.getByRole('button', { name: '5 min' }));
    const primary = screen.getByRole('button', { name: 'Inizia' });
    primary.focus();
    await user.keyboard('{Enter}');
    await act(async () => { vi.advanceTimersByTime(5 * 60_000 + 1000); });

    expect(primary).toHaveTextContent('Nuova sessione');
    expect(primary).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(primary).toHaveTextContent('Inizia');
    expect(screen.getByRole('timer')).toHaveTextContent('05:00');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('durante la sessione non si può cambiare la durata', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    await user.click(screen.getByRole('button', { name: 'Inizia' }));
    expect(screen.getByRole('button', { name: '5 min' })).toBeDisabled();
    expect(screen.getByLabelText(/Oppure scegli tu/)).toBeDisabled();
  });

  it('sceglie il suono di sottofondo e lo ricorda', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    await user.click(screen.getByRole('button', { name: 'Pioggia' }));
    expect(screen.getByRole('button', { name: 'Pioggia' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Silenzio' })).toHaveAttribute('aria-pressed', 'false');
    expect(JSON.parse(window.localStorage.getItem('calma:v1')).preferences.sound).toBe('rain');
  });

  it('a fine sessione mostra il messaggio e la salva nel diario', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    await user.click(screen.getByRole('button', { name: '5 min' }));
    await user.click(screen.getByRole('button', { name: 'Inizia' }));
    await act(async () => { vi.advanceTimersByTime(5 * 60_000 + 1000); });

    expect(screen.getByText('Sessione completata')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/Hai meditato per 5 minuti/);

    await user.click(within(screen.getByRole('status')).getByRole('link', { name: 'diario' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Il tuo diario' })).toBeInTheDocument();
    expect(screen.getByText('minuti totali')).toBeInTheDocument();
    expect(screen.getByText('giorno di fila')).toBeInTheDocument(); // una sola giornata → singolare
    expect(screen.getAllByText('5 minuti').length).toBeGreaterThan(0);
  });

  it('cambiando pagina la sessione continua e in alto c\'è il tempo rimasto per tornare al timer', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');
    const nav = screen.getByRole('navigation', { name: 'Menu principale' });

    await user.click(screen.getByRole('button', { name: 'Inizia' }));
    await act(async () => { vi.advanceTimersByTime(30_000); });
    expect(screen.queryByRole('link', { name: /Sessione in corso/ })).not.toBeInTheDocument(); // sul timer non serve

    await user.click(within(nav).getByRole('link', { name: 'Guida' }));
    await act(async () => { vi.advanceTimersByTime(60_000); });
    const pill = screen.getByRole('link', { name: /Sessione in corso, 08:30 rimanenti/ });

    await user.click(pill);
    expect(screen.getByRole('timer')).toHaveTextContent('08:30'); // il tempo è andato avanti anche fuori dalla pagina
    expect(screen.getByRole('button', { name: 'Pausa' })).toBeInTheDocument();
  });

  it('un link della guida non cambia la durata di una sessione in corso', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    await user.click(screen.getByRole('button', { name: 'Inizia' }));
    await user.click(within(screen.getByRole('navigation', { name: 'Menu principale' })).getByRole('link', { name: 'Guida' }));
    await user.click(screen.getAllByRole('link', { name: /Prova con il timer \(15 min\)/ })[0]);

    expect(screen.getByRole('timer')).toHaveTextContent(/^(10:00|09:5\d)$/);
    expect(screen.getByRole('button', { name: 'Pausa' })).toBeInTheDocument();
  });

  it('finita una sessione da 5 minuti, una tecnica da 5 minuti riparte da 05:00', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    await user.click(screen.getByRole('button', { name: '5 min' }));
    await user.click(screen.getByRole('button', { name: 'Inizia' }));
    await act(async () => { vi.advanceTimersByTime(5 * 60_000 + 1000); });
    expect(screen.getByRole('timer')).toHaveTextContent('00:00');

    await user.click(within(screen.getByRole('navigation', { name: 'Menu principale' })).getByRole('link', { name: 'Guida' }));
    await user.click(screen.getAllByRole('link', { name: /Prova con il timer \(5 min\)/ })[0]);

    expect(screen.getByRole('timer')).toHaveTextContent('05:00');
    expect(screen.getByRole('button', { name: 'Inizia' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument(); // il messaggio della sessione finita non serve più
  });

  it('una sessione avviata da un link della guida può finire: il link non la azzera', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione?min=5');

    await user.click(screen.getByRole('button', { name: 'Inizia' }));
    await act(async () => { vi.advanceTimersByTime(5 * 60_000 + 1000); });

    expect(screen.getByRole('timer')).toHaveTextContent('00:00');
    expect(screen.getByRole('status')).toHaveTextContent(/Hai meditato per 5 minuti/);
  });

  it('aggiorna il titolo della scheda con il tempo rimasto', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    await user.click(screen.getByRole('button', { name: 'Inizia' }));
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(document.title).toMatch(/^09:5\d · Calma$/);
  });
});

describe('Home', () => {
  const saveSessions = (...minutes) => window.localStorage.setItem('calma:v1', JSON.stringify({
    sessions: minutes.map((value, index) => ({ id: String(index), date: new Date().toISOString(), minutes: value })),
    preferences: { minutes: 10, sound: 'none' },
  }));

  it('"Prova ora un timer da 5 minuti" apre davvero 5 minuti', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('link', { name: 'Prova ora un timer da 5 minuti' }));
    expect(screen.getByRole('timer')).toHaveTextContent('05:00');
  });

  it('riassume le sessioni con singolare e plurale giusti', () => {
    saveSessions(1);
    const { unmount } = renderApp('/');
    expect(screen.getByText(/Finora:/)).toHaveTextContent('Finora: 1 sessione, 1 minuto');
    unmount();

    saveSessions(10, 5);
    renderApp('/');
    expect(screen.getByText(/Finora:/)).toHaveTextContent('Finora: 2 sessioni, 15 minuti');
  });
});

describe('Diario', () => {
  it('mostra un invito se non ci sono sessioni', () => {
    renderApp('/diario');
    expect(screen.getByText(/Non hai ancora completato nessuna sessione/)).toBeInTheDocument();
  });

  it('mostra statistiche e permette di cancellare la cronologia (con conferma)', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('calma:v1', JSON.stringify({
      sessions: [
        { id: 'a', date: new Date().toISOString(), minutes: 10 },
        { id: 'b', date: new Date(Date.now() - 86_400_000).toISOString(), minutes: 20 },
      ],
      preferences: { minutes: 10, sound: 'none' },
    }));
    renderApp('/diario');

    expect(screen.getByText('30')).toBeInTheDocument(); // minuti totali
    expect(screen.getByText('giorni di fila')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cancella cronologia' }));
    await user.click(screen.getByRole('button', { name: 'Annulla' }));
    expect(screen.getByText('minuti totali')).toBeInTheDocument(); // annullato: i dati restano

    await user.click(screen.getByRole('button', { name: 'Cancella cronologia' }));
    await user.click(screen.getByRole('button', { name: 'Sì, cancella' }));
    expect(screen.getByText(/Non hai ancora completato nessuna sessione/)).toBeInTheDocument();
  });

  it('da tastiera la conferma di cancellazione non perde mai il focus', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('calma:v1', JSON.stringify({
      sessions: [{ id: 'a', date: new Date().toISOString(), minutes: 10 }],
      preferences: { minutes: 10, sound: 'none' },
    }));
    renderApp('/diario');

    screen.getByRole('button', { name: 'Cancella cronologia' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Annulla' })).toHaveFocus(); // la scelta sicura

    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Cancella cronologia' })).toHaveFocus();

    await user.keyboard('{Enter}');
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Sì, cancella' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByText(/Non hai ancora completato nessuna sessione/)).toHaveFocus();
  });

  it('ignora le sessioni salvate non valide invece di mostrare "NaN"', () => {
    window.localStorage.setItem('calma:v1', JSON.stringify({
      sessions: [
        { id: 'a', date: new Date().toISOString(), minutes: 10 },
        { id: 'b', date: 'non è una data', minutes: 20 },
        { id: 'c', date: new Date().toISOString(), minutes: 'tanti' },
        null,
      ],
      preferences: { minutes: 10, sound: 'none' },
    }));
    renderApp('/diario');

    expect(screen.getByText('sessione')).toBeInTheDocument(); // una sola sessione valida
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/NaN/);
  });
});
