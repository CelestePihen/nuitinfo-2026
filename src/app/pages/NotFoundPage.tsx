import { Link } from 'react-router';

/** Casino-themed 404 page (CGI bonus). */
export function NotFoundPage() {
  return (
    <>
      <h1>404 — Rien ne va plus !</h1>
      <p>La roulette s’est arrêtée sur une case qui n’existe pas (encore ?). Peut-être en 2046…</p>
      <p>
        <Link to="/">Retourner à l’accueil du musée</Link>
      </p>
    </>
  );
}
