import { NavLink, Outlet } from 'react-router';
import { Mascot } from './Mascot.tsx';

const NAV = [
  { to: '/', label: 'Accueil' },
  { to: '/visites', label: 'Visites guidées' },
  { to: '/visite', label: 'Visite immersive' },
  { to: '/salles', label: 'Visite accessible' },
  { to: '/casino', label: 'Casino du Temps' },
  { to: '/classement', label: 'Classement' },
];

export function Layout() {
  return (
    <>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <header className="site-header">
        <strong>Musée 2046</strong>
        <nav aria-label="Navigation principale">
          <ul>
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.to === '/'}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="contenu" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <span>Nuit de l’Info 2026 — équipe Unzip Me</span>
        <ul>
          <li>
            <NavLink to="/mentions-legales">Mentions légales</NavLink>
          </li>
          <li>
            <NavLink to="/confidentialite">Confidentialité</NavLink>
          </li>
        </ul>
      </footer>
      <Mascot />
    </>
  );
}
