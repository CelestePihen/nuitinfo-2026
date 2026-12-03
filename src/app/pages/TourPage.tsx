import { useEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { STATUS_LABEL, roomStyle } from '../../components/InventionCard.tsx';
import { getRoom } from '../../content/rooms.ts';
import { getTour } from '../../content/tours.ts';
import {
  estimatedMinutes,
  lastStep,
  parseStep,
  progressLabel,
  screenAt,
} from '../../lib/tours/tour.ts';
import { NotFoundPage } from './NotFoundPage.tsx';

/** Plays a guided tour step by step; the current step lives in the URL (`?etape=n`). */
export function TourPage() {
  const { tourId = '' } = useParams();
  const [params] = useSearchParams();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tour = getTour(tourId);
  const step = tour ? parseStep(params.get('etape'), tour) : 0;
  // Step to focus once displayed (-1 on first arrival without `etape`, to keep the default focus).
  const focusStep = params.has('etape') ? step : -1;

  // Move keyboard / screen reader focus to the new exhibit after each step change.
  useEffect(() => {
    if (focusStep >= 0) headingRef.current?.focus();
  }, [focusStep]);

  if (!tour) return <NotFoundPage />;
  const screen = screenAt(tour, step);
  const last = lastStep(tour);

  return (
    <>
      <p>
        <Link to="/visites">← Toutes les visites</Link>
      </p>
      <h1>{tour.title}</h1>
      <p className="tour-progress">
        <progress max={last} value={step} aria-label="Progression de la visite" />{' '}
        {progressLabel(step, tour)}
      </p>

      {screen.kind === 'intro' && (
        <article className="card tour-screen">
          <h2 ref={headingRef} tabIndex={-1}>
            Le mot du guide
          </h2>
          <p>{tour.intro}</p>
          <p>
            <small>
              {tour.steps.length} œuvres · environ {estimatedMinutes(tour)} min
            </small>
          </p>
        </article>
      )}

      {screen.kind === 'exhibit' && (
        <article className="card tour-screen" style={roomStyle(screen.invention.roomId)}>
          <p>
            <small>
              {getRoom(screen.invention.roomId)?.name} ·{' '}
              <time dateTime={String(screen.invention.year)}>{screen.invention.year}</time> ·{' '}
              {STATUS_LABEL[screen.invention.status]}
            </small>
          </p>
          <h2 ref={headingRef} tabIndex={-1}>
            {screen.invention.title}
          </h2>
          <p>{screen.invention.description}</p>
          {screen.step.note && (
            <blockquote className="guide-note">
              <p>
                <strong>Mnémo :</strong> {screen.step.note}
              </p>
            </blockquote>
          )}
        </article>
      )}

      {screen.kind === 'outro' && (
        <article className="card tour-screen">
          <h2 ref={headingRef} tabIndex={-1}>
            Fin de la visite
          </h2>
          <p>{tour.outro}</p>
          <ul>
            <li>
              <Link to="/visites">Choisir une autre visite</Link>
            </li>
            <li>
              <Link to="/casino">Tester ses connaissances au Casino du Temps</Link>
            </li>
          </ul>
        </article>
      )}

      <nav aria-label="Étapes de la visite" className="hud">
        {step > 0 && (
          <Link className="button" to={`?etape=${step - 1}`}>
            Précédent
          </Link>
        )}
        {step < last && (
          <Link className="button" to={`?etape=${step + 1}`}>
            {step === 0 ? 'Commencer la visite' : 'Suivant'}
          </Link>
        )}
      </nav>
    </>
  );
}
