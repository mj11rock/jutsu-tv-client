import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { init, useFocusable, FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import Sidebar from './components/Sidebar';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import AnimePage from './pages/AnimePage';
import PlayerPage from './pages/PlayerPage';
import FavoritesPage from './pages/FavoritesPage';
import HistoryPage from './pages/HistoryPage';
import LoginPage from './pages/LoginPage';
import { registerTizenKeys, KeyCode } from './utils/keys';
import { isAuthenticated } from './services/auth';
import './styles/global.css';

init({ debug: false, visualDebug: false });

function BackHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.keyCode === KeyCode.BACK) {
        if (location.pathname === '/watch') return;

        if (location.pathname === '/' || location.pathname === '') {
          try {
            (window as any).tizen?.application?.getCurrentApplication()?.exit();
          } catch {
            // Not on Tizen
          }
        } else {
          e.preventDefault();
          navigate(-1);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [navigate, location]);

  return null;
}

function AppLayout() {
  const { ref, focusKey } = useFocusable({ trackChildren: true });

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="app-layout">
        <Sidebar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/anime/:slug" element={<AnimePage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </div>
    </FocusContext.Provider>
  );
}

function AppRoutes() {
  const [authed, setAuthed] = useState(isAuthenticated());

  if (!authed) {
    return <LoginPage onSuccess={() => setAuthed(true)} />;
  }

  return (
    <>
      <BackHandler />
      <Routes>
        <Route path="/watch" element={<PlayerPage />} />
        <Route path="*" element={<AppLayout />} />
      </Routes>
    </>
  );
}

export default function App() {
  useEffect(() => {
    registerTizenKeys();
  }, []);

  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
