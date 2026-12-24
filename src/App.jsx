import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { TimerProvider } from './context/TimerContext.jsx';
import Home from './pages/Home.jsx';
import Meditate from './pages/Meditate.jsx';
import Guide from './pages/Guide.jsx';
import Journal from './pages/Journal.jsx';
import NotFound from './pages/NotFound.jsx';
import { ROUTES } from './routes.js';

/**
 * Mappa delle pagine: ogni rotta è una pagina dentro il layout comune (menu + footer).
 * TimerProvider sta sopra le rotte: il timer non si azzera quando si cambia pagina.
 */
export default function App() {
  return (
    <TimerProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path={ROUTES.home} element={<Home />} />
          <Route path={ROUTES.timer} element={<Meditate />} />
          <Route path={ROUTES.guide} element={<Guide />} />
          <Route path={ROUTES.journal} element={<Journal />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </TimerProvider>
  );
}
