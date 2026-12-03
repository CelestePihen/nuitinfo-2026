// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ROOMS } from '../../content/rooms.ts';
import { TOURS } from '../../content/tours.ts';
import { renderAt } from '../../test/render.tsx';
import { ExhibitionPage } from './ExhibitionPage.tsx';
import { RoomPage } from './RoomPage.tsx';
import { ToursPage } from './ToursPage.tsx';

describe('ToursPage', () => {
  it('liste toutes les visites et les expositions', () => {
    renderAt(<ToursPage />, '/visites');
    expect(screen.getAllByRole('link', { name: /^Commencer la visite/ })).toHaveLength(
      TOURS.length,
    );
    expect(screen.getByRole('link', { name: 'Voir l’exposition du jour' })).toHaveAttribute(
      'href',
      '/expo-ephemere',
    );
    expect(screen.getAllByRole('link', { name: /exposition permanente/ })).toHaveLength(
      ROOMS.length,
    );
  });
});

const renderRoom = (path: string) =>
  renderAt(
    <Routes>
      <Route path="/salles/:roomId" element={<RoomPage />} />
    </Routes>,
    path,
  );

describe('RoomPage', () => {
  it('présente l’exposition permanente d’une salle', () => {
    renderRoom('/salles/espace');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Salle de l’Espace' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Visite guidée de cette salle' })).toHaveAttribute(
      'href',
      '/visites/salle-espace',
    );
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(5);
  });

  it('affiche la 404 pour une salle inconnue', () => {
    renderRoom('/salles/cave');
    expect(screen.getByRole('heading', { level: 1, name: /Rien ne va plus/ })).toBeInTheDocument();
  });
});

describe('ExhibitionPage', () => {
  it('affiche l’exposition du jour avec sa date', () => {
    renderAt(<ExhibitionPage today={new Date('2026-12-04T03:00:00Z')} />, '/expo-ephemere');
    expect(screen.getByText(/4 décembre 2026/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /hier et demain/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Voir toute la salle/ })).toBeInTheDocument();
  });

  it('utilise la date du jour par défaut', () => {
    renderAt(<ExhibitionPage />, '/expo-ephemere');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Exposition éphémère' }),
    ).toBeInTheDocument();
  });
});
