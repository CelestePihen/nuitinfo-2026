// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderAt } from '../../test/render.tsx';
import { ExhibitionPage } from './ExhibitionPage.tsx';

describe('fiches des expositions', () => {
  it('présente les deux pièces de la salle et le retour au plan', () => {
    renderAt(<ExhibitionPage roomId="vivant" selection="" />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('2040 · Projection')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Retour au plan/ })).toHaveAttribute('href', '/plan');
  });

  it('affiche la fiche sélectionnée et le lien vers la salle', () => {
    renderAt(<ExhibitionPage roomId="vivant" selection="2020-vaccins-a-arn-messager" />);
    expect(screen.getByRole('heading', { name: 'Vaccins à ARN messager' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('link', { name: /pièces de la salle/ })).toHaveAttribute(
      'href',
      '/salles/vivant',
    );
  });
});
