// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderAt } from '../../test/render.tsx';
import { TourPage } from './TourPage.tsx';

function renderTour(path: string) {
  return renderAt(
    <Routes>
      <Route path="/visites/:tourId" element={<TourPage />} />
    </Routes>,
    path,
  );
}

describe('TourPage', () => {
  it('déroule une visite de l’introduction à la fin', async () => {
    const user = userEvent.setup();
    renderTour('/visites/souvenirs-du-futur');
    expect(screen.getByRole('heading', { level: 2, name: 'Le mot du guide' })).toBeInTheDocument();
    expect(screen.getByText('Introduction')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Précédent' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Commencer la visite' }));
    const first = screen.getByRole('heading', { level: 2, name: /Artemis III/ });
    expect(first).toHaveFocus();
    expect(screen.getByText('Œuvre 1 sur 10')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Suivant' }));
    expect(screen.getByText(/Mnémo :/)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Précédent' }));
    expect(screen.getByRole('heading', { level: 2, name: /Artemis III/ })).toBeInTheDocument();
  });

  it('ouvre directement une étape et affiche la fin de visite', () => {
    renderTour('/visites/incontournables?etape=99');
    expect(screen.getByRole('heading', { level: 2, name: 'Fin de la visite' })).toHaveFocus();
    expect(screen.getByRole('link', { name: /Casino du Temps/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Suivant' })).not.toBeInTheDocument();
  });

  it('affiche la 404 pour une visite inconnue', () => {
    renderTour('/visites/inconnue');
    expect(screen.getByRole('heading', { level: 1, name: /Rien ne va plus/ })).toBeInTheDocument();
  });
});
