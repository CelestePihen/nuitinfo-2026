import { Route, Routes } from 'react-router';
import { Layout } from '../components/Layout.tsx';
import { CasinoPage } from './pages/CasinoPage.tsx';
import { ExhibitionPage } from './pages/ExhibitionPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LeaderboardPage } from './pages/LeaderboardPage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { PrivacyPage } from './pages/PrivacyPage.tsx';
import { RoomPage } from './pages/RoomPage.tsx';
import { RoomsPage } from './pages/RoomsPage.tsx';
import { TourPage } from './pages/TourPage.tsx';
import { ToursPage } from './pages/ToursPage.tsx';
import { VisitPage } from './pages/VisitPage.tsx';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="visite" element={<VisitPage />} />
        <Route path="visites" element={<ToursPage />} />
        <Route path="visites/:tourId" element={<TourPage />} />
        <Route path="expo-ephemere" element={<ExhibitionPage />} />
        <Route path="salles" element={<RoomsPage />} />
        <Route path="salles/:roomId" element={<RoomPage />} />
        <Route path="casino" element={<CasinoPage />} />
        <Route path="classement" element={<LeaderboardPage />} />
        <Route path="mentions-legales" element={<LegalPage />} />
        <Route path="confidentialite" element={<PrivacyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
