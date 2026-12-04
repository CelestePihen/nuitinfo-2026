// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderAt } from '../../test/render.tsx';
import { ExhibitionPage } from './ExhibitionPage.tsx';

function Room() {
  const { hash } = useLocation();
  return <ExhibitionPage roomId="vivant" selection={hash.slice(1)} />;
}

const renderRoom = (path: string) =>
  renderAt(
    <Routes>
      <Route path="/salles/vivant" element={<Room />} />
    </Routes>,
    path,
  );

describe('fiches des expositions', () => {
  it('présente les pièces exposées de la salle et le retour au plan', () => {
    renderAt(<ExhibitionPage roomId="vivant" selection="" />);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByText('2040 · Projection')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Vaccins à ARN messager' })).toHaveAttribute(
      'href',
      '/salles/vivant#2020-vaccins-a-arn-messager',
    );
    expect(screen.getByRole('link', { name: /Retour au plan/ })).toHaveAttribute('href', '/plan');
  });

  it('affiche le cartel de l’œuvre choisie, avec ses voisines dans la salle', () => {
    renderRoom('/salles/vivant#2020-vaccins-a-arn-messager');
    expect(screen.getByRole('heading', { name: 'Vaccins à ARN messager' })).toBeInTheDocument();
    expect(screen.getByText('Réalisé')).toHaveClass('badge--real');
    expect(document.querySelector('.cartel__art img')).toHaveAttribute(
      'src',
      '/museum/objects/vaccine.svg',
    );
    expect(screen.getByRole('link', { name: /pièces de la salle/ })).toHaveAttribute(
      'href',
      '/salles/vivant',
    );
    expect(screen.getByRole('link', { name: /Victoire sur Ebola/ })).toHaveAttribute('rel', 'prev');
  });

  it('passe d’une œuvre à l’autre avec les flèches', async () => {
    const user = userEvent.setup();
    renderRoom('/salles/vivant#2006-vaccin-contre-le-hpv');
    expect(screen.getByText(/œuvre 1 sur/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /←/ })).not.toBeInTheDocument();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('heading', { name: 'Vaccin contre le HPV' })).toBeInTheDocument();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('heading', { name: 'CRISPR-Cas9' })).toBeInTheDocument();
    expect(screen.getByText('2012', { selector: '.badge' })).toBeInTheDocument();
    await user.keyboard('{Control>}{ArrowRight}{/Control}');
    expect(screen.getByRole('heading', { name: 'CRISPR-Cas9' })).toBeInTheDocument();
  });

  it('montre une plaque datée pour une œuvre sans illustration', () => {
    renderRoom('/salles/vivant#2036-eradication-de-la-polio');
    expect(screen.getByText('2036', { selector: '.cartel__plaque' })).toBeInTheDocument();
    expect(document.querySelector('.cartel__art img')).toBeNull();
  });

  it('s’arrête à la dernière œuvre de la salle, illustrée elle aussi', async () => {
    const user = userEvent.setup();
    renderRoom('/salles/vivant#2043-connectome-du-cerveau-humain');
    expect(document.querySelector('.cartel__art img')).toHaveAttribute(
      'src',
      '/museum/objects/connectome.svg',
    );
    expect(screen.queryByRole('link', { name: /→/ })).not.toBeInTheDocument();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('heading', { name: /Connectome/ })).toBeInTheDocument();
  });
});
