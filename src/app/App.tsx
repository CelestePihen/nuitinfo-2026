import { Route, Routes } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { CasinoPage } from './pages/CasinoPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LeaderboardPage } from './pages/LeaderboardPage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { PrivacyPage } from './pages/PrivacyPage.tsx';
import { RoomsPage } from './pages/RoomsPage.tsx';
import { VisitPage } from './pages/VisitPage.tsx';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="visite" element={<VisitPage />} />
        <Route path="salles" element={<RoomsPage />} />
        <Route path="casino" element={<CasinoPage />} />
        <Route path="classement" element={<LeaderboardPage />} />
        <Route path="mentions-legales" element={<LegalPage />} />
        <Route path="confidentialite" element={<PrivacyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
