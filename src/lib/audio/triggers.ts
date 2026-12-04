/** Which 8-bit effect goes with what happens in the museum: only the essential moments. */
import type { GameState } from '../game/types.ts';
import type { MascotEvent } from '../mascot/brain.ts';
import type { SoundId } from './sfx.ts';

/** Effect for one game frame, from the state before and after it (null: nothing worth a sound). */
export function gameSound(before: GameState, after: GameState): SoundId | null {
  if (after.status !== before.status) return after.status === 'won' ? 'win' : 'lose';
  if (after.triggeredSequences.length > before.triggeredSequences.length) return 'bonus';
  if (after.wallsBroken > before.wallsBroken) return 'scanner';
  if (after.doorsOpened.length > before.doorsOpened.length) return 'door';
  return null;
}

/** Effect for the end of a casino round, from the dealer's mood. */
export function moodSound(mood: string): SoundId | null {
  if (mood === 'win') return 'win';
  if (mood === 'lose') return 'lose';
  return null;
}

/** Effect for what is reported to Mnémo: a mistake, or an easter egg found. */
export function eventSound(event: MascotEvent): SoundId | null {
  if (event.type === 'error') return 'error';
  if (event.type === 'easterEgg') return 'jackpot';
  return null;
}
