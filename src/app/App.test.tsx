// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderAt } from '../test/render.tsx';
import { App } from './App.tsx';

vi.mock('../components/GameCanvas.tsx', () => ({ GameCanvas: () => <div>jeu</div> }));

describe.each([
  ['/', /Le musée des réussites/],
  ['/salles', /Visite accessible/],
  ['/visites', /Visites guidées/],
  ['/visites/incontournables', /Les incontournables/],
  ['/salles/sante', /Salle de la Santé/],
  ['/expo-ephemere', /Exposition éphémère/],
  ['/visite', /les réserves du musée/],
  ['/mentions-legales', /Mentions légales/],
  ['/confidentialite', /Politique de confidentialité/],
  ['/nimporte-ou', /Rien ne va plus/],
])('route %s', (path, title) => {
  it('affiche la bonne page avec lien d’évitement', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
    renderAt(<App />, path);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText('Aller au contenu')).toHaveAttribute('href', '#contenu');
  });
});
