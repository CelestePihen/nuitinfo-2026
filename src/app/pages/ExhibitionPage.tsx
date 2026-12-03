import { useState } from 'react';
import { Link } from 'react-router';
import { InventionCard } from '../../components/InventionCard.tsx';
import { dailyExhibition } from '../../lib/tours/tour.ts';

/** Temporary exhibition: a new selection every day (same for every visitor). */
export function ExhibitionPage({ today }: { readonly today?: Date }) {
  const [date] = useState(() => today ?? new Date());
  const expo = dailyExhibition(date);
  const label = date.toLocaleDateString('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });

  return (
    <>
      <p>
        <Link to="/visites">← Toutes les visites</Link>
      </p>
      <h1>Exposition éphémère</h1>
      <h2>{expo.title}</h2>
      <p>
        Exposition du {label}, renouvelée chaque jour. Trois réussites déjà accomplies, trois
        souvenirs du futur… saurez-vous les distinguer ?
      </p>
      <ol className="card-grid">
        {expo.inventions.map((invention) => (
          <InventionCard key={invention.id} invention={invention} />
        ))}
      </ol>
      <p>
        <Link to={`/salles/${expo.room.id}`}>
          Voir toute la {expo.room.name.replace(/^Salle /, 'salle ')}
        </Link>
      </p>
    </>
  );
}
