import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { GameCanvas } from '../components/GameCanvas.tsx';
import { Hud } from '../components/Hud.tsx';
import { Mascot } from '../components/Mascot.tsx';
import { Panel } from '../components/Panel.tsx';
import { PitchIntro } from '../components/PitchIntro.tsx';
import { SoundControls } from '../components/SoundControls.tsx';
import { TouchPad } from '../components/TouchPad.tsx';
import { ZoneBanner } from '../components/ZoneBanner.tsx';
import { useWallet } from '../components/casino/useWallet.ts';
import { PITCH } from '../content/pitch.ts';
import { ROOMS, getRoom } from '../content/rooms.ts';
import {
  loadSoundPreferences,
  saveSoundPreferences,
  type SoundPreferences,
} from '../lib/audio/preferences.ts';
import { sounds } from '../lib/audio/sfx.ts';
import { eventSound } from '../lib/audio/triggers.ts';
import { RESERVES_LEVEL } from '../lib/game/levels.ts';
import type { GameState, Zone } from '../lib/game/types.ts';
import { mascotBus } from '../lib/mascot/bus.ts';
import { HALL_LEVEL, HALL_PALETTE, HALL_RETURN_SPAWN } from '../lib/museum/hall.ts';
import {
  PANEL_PATHS,
  isPanelId,
  isRoomPanel,
  panelForPath,
  type PanelId,
} from '../lib/museum/panels.ts';
import { loadSkipPitch } from '../lib/pitch/pitch.ts';
import { browserStorage } from '../lib/storage.ts';
import { AuditoriumPage } from './pages/AuditoriumPage.tsx';
import { CasinoPage } from './pages/CasinoPage.tsx';
import { DedalePage, type DedalePageProps, type DedalePhase } from './pages/DedalePage.tsx';
import { ExhibitionPage } from './pages/ExhibitionPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { PitchVideoPage } from './pages/PitchVideoPage.tsx';
import { PlanPage } from './pages/PlanPage.tsx';
import { PrivacyPage } from './pages/PrivacyPage.tsx';
import { RoomPage } from './pages/RoomPage.tsx';

const PANEL_TITLES = {
  accueil: 'Accueil',
  casino: 'Grand Casino du Temps',
  dedale: 'Réserves',
  auditorium: 'Auditorium',
  pitch: 'Le pitch en vidéo',
  plan: 'Plan du musée',
  mentions: 'Mentions légales',
  confidentialite: 'Confidentialité',
  introuvable: 'Salle perdue',
  ...Object.fromEntries(ROOMS.map((room) => [room.id, room.name])),
} as Readonly<Record<PanelId, string>>;

/** Window frame color: the room's color in the galleries, gold at the casino. */
function panelAccent(panel: PanelId): string | undefined {
  if (panel === 'casino') return '#fffb96';
  return isRoomPanel(panel) ? getRoom(panel)?.color : undefined;
}

/** Typing in a field must not trigger the museum shortcuts. */
function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

function dedalePhase(maze: boolean, result: GameState | null): DedalePhase {
  if (result) return 'ended';
  return maze ? 'playing' : 'idle';
}

interface PanelContentProps {
  readonly panel: PanelId;
  readonly dedale: DedalePageProps;
  readonly onReplayPitch: () => void;
  readonly selection: string;
}

/** One page per panel (one route = one file in app/pages). */
function PanelContent({ panel, dedale, onReplayPitch, selection }: PanelContentProps) {
  // A work aimed at in the hall opens its room on that work (/salles/<room>#<invention>).
  if (isRoomPanel(panel)) {
    return selection ? (
      <ExhibitionPage roomId={panel} selection={selection} />
    ) : (
      <RoomPage roomId={panel} />
    );
  }
  switch (panel) {
    case 'accueil':
      return <HomePage onReplayPitch={onReplayPitch} />;
    case 'casino':
      return <CasinoPage />;
    case 'dedale':
      return <DedalePage {...dedale} />;
    case 'auditorium':
      return <AuditoriumPage onReplayPitch={onReplayPitch} />;
    case 'pitch':
      return <PitchVideoPage />;
    case 'plan':
      return <PlanPage />;
    case 'mentions':
      return <LegalPage />;
    case 'confidentialite':
      return <PrivacyPage />;
    case 'introuvable':
      return <NotFoundPage />;
  }
}

/** The whole site is the museum: a full-screen 3D hall, panels over it, footer always visible. */
export function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const panel = panelForPath(location.pathname);
  const [intro, setIntro] = useState(
    () => location.pathname === '/' && !loadSkipPitch(browserStorage()),
  );
  const [mode, setMode] = useState<'hall' | 'maze'>('hall');
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<GameState | null>(null);
  const [backFromMaze, setBackFromMaze] = useState(false);
  const [place, setPlace] = useState(HALL_LEVEL.name);
  const [zoneId, setZoneId] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(true);
  const [virtualKeys] = useState(() => new Set<string>());
  const { wallet } = useWallet();
  const [sound, setSound] = useState(() => loadSoundPreferences(browserStorage()));
  const maze = mode === 'maze';
  // Any panel link (footer, deep link) ends the intro.
  const showIntro = intro && panel === null;

  const leaveMaze = useCallback(() => {
    setMode('hall');
    setResult(null);
    setBackFromMaze(true);
    setPlace(HALL_LEVEL.name);
    void navigate('/');
  }, [navigate]);

  const close = useCallback(() => {
    if (panel === 'dedale' && result) leaveMaze();
    else void navigate('/');
  }, [panel, result, leaveMaze, navigate]);

  const startMaze = () => {
    setResult(null);
    setMode('maze');
    setRun((count) => count + 1);
    setPlace('Réserves');
    mascotBus.emit({ type: 'place', place: 'dedale' });
    void navigate('/');
  };

  const onEnd = useCallback(
    (state: GameState) => {
      setResult(state);
      void navigate(PANEL_PATHS.dedale);
    },
    [navigate],
  );

  const onKiosk = useCallback(
    (target: string) => {
      if (isPanelId(target)) void navigate(PANEL_PATHS[target]);
    },
    [navigate],
  );

  const onZone = useCallback((zone: Zone) => {
    setPlace(zone.name);
    setZoneId(zone.id);
    mascotBus.emit({ type: 'place', place: zone.id });
  }, []);

  useEffect(() => {
    if (panel) mascotBus.emit({ type: 'place', place: panel });
  }, [panel]);

  useEffect(() => sounds.setEnabled(sound.effects), [sound.effects]);
  // Mistakes and easter eggs reported to Mnémo get their 8-bit sound too.
  useEffect(
    () =>
      mascotBus.subscribe((event) => {
        const id = eventSound(event);
        if (id) sounds.play(id);
      }),
    [],
  );

  const changeSound = (next: SoundPreferences) => {
    setSound(next);
    saveSoundPreferences(browserStorage(), next);
  };

  useEffect(() => {
    if (showIntro) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') {
        if (panel) close();
        return;
      }
      if (isTyping(event.target)) return;
      const key = event.key.toLowerCase();
      if (key === 'h') setShowHelp((shown) => !shown);
      if (key === 'm') void navigate(PANEL_PATHS.plan);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showIntro, panel, close, navigate]);

  const dedale: DedalePageProps = {
    phase: dedalePhase(maze, result),
    result,
    onStart: startMaze,
    onResume: () => void navigate('/'),
    onLeave: leaveMaze,
  };
  const replayPitch = () => {
    setIntro(true);
    void navigate('/');
  };

  return (
    <div className="app">
      <a className="skip-link" href="#musee">
        Aller au musée
      </a>
      <main id="musee" className="stage" tabIndex={-1}>
        <h1 className="visually-hidden">Musée 2046</h1>
        {showIntro ? (
          <PitchIntro script={PITCH} onDone={() => setIntro(false)} />
        ) : (
          <>
            <GameCanvas
              key={`${mode}-${run}`}
              level={maze ? RESERVES_LEVEL : HALL_LEVEL}
              palette={maze ? undefined : HALL_PALETTE}
              spawn={!maze && backFromMaze ? HALL_RETURN_SPAWN : undefined}
              paused={panel !== null}
              virtualKeys={virtualKeys}
              onEnd={onEnd}
              onKiosk={onKiosk}
              onInspect={(path) => void navigate(path)}
              onZone={onZone}
            />
            <Hud
              place={place}
              maze={maze}
              showHelp={showHelp}
              onToggleHelp={() => setShowHelp((shown) => !shown)}
              onOpenPlan={() => void navigate(PANEL_PATHS.plan)}
              tokens={wallet.tokens}
              onOpenCasino={() => void navigate(PANEL_PATHS.casino)}
            />
            {panel === null && !maze && zoneId && <ZoneBanner key={zoneId} zoneId={zoneId} />}
            {panel === null && <TouchPad keys={virtualKeys} maze={maze} />}
            {panel && (
              <Panel
                key={`${panel}${location.hash}`}
                title={PANEL_TITLES[panel]}
                onClose={close}
                accent={panelAccent(panel)}
              >
                <PanelContent
                  panel={panel}
                  dedale={dedale}
                  onReplayPitch={replayPitch}
                  selection={location.hash.slice(1)}
                />
              </Panel>
            )}
            <Mascot />
          </>
        )}
      </main>
      <footer className="site-footer">
        <p>Nuit de l’Info 2026, équipe Unzip Me</p>
        <SoundControls active={!showIntro} preferences={sound} onChange={changeSound} />
        <nav aria-label="Liens du site">
          <ul>
            <li>
              <Link to={PANEL_PATHS.plan}>Plan</Link>
            </li>
            <li>
              <Link to={PANEL_PATHS.mentions}>Mentions légales</Link>
            </li>
            <li>
              <Link to={PANEL_PATHS.confidentialite}>Confidentialité</Link>
            </li>
          </ul>
        </nav>
      </footer>
    </div>
  );
}
