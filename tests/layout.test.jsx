import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { MeditationProvider } from '../src/context/MeditationContext.jsx';

// Header e Footer veri, con un contatore: serve a verificare che il timer non li faccia ridisegnare.
const renders = vi.hoisted(() => ({ header: 0, footer: 0 }));
vi.mock('../src/components/Header.jsx', async (importOriginal) => {
  const { default: Header } = await importOriginal();
  return { default: () => { renders.header += 1; return Header(); } };
});
vi.mock('../src/components/Footer.jsx', async (importOriginal) => {
  const { default: Footer } = await importOriginal();
  return { default: () => { renders.footer += 1; return Footer(); } };
});

describe('Layout', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  function renderApp(route) {
    return render(
      <MemoryRouter initialEntries={[route]}>
        <MeditationProvider>
          <App />
        </MeditationProvider>
      </MemoryRouter>,
    );
  }

  it('durante una sessione si aggiorna solo il tempo rimasto: menu e footer non si ridisegnano', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/meditazione');

    await user.click(screen.getByRole('button', { name: 'Inizia' }));
    await user.click(within(screen.getByRole('navigation', { name: 'Menu principale' })).getByRole('link', { name: 'Guida' }));
    const before = { ...renders };
    await act(async () => { vi.advanceTimersByTime(10_000); }); // circa 40 scatti del timer

    expect(screen.getByRole('link', { name: /Sessione in corso, 09:(49|50) rimanenti/ })).toBeInTheDocument();
    expect(renders).toEqual(before);
  });

  it('il menu mobile si chiude quando si cambia pagina', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Menu' }));
    await user.click(within(screen.getByRole('navigation', { name: 'Menu principale' })).getByRole('link', { name: 'Diario' }));

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });
});
