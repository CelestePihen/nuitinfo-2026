import { describe, expect, it } from 'vitest';
import { createGame } from '../game/game.ts';
import { RESERVES_LEVEL } from '../game/levels.ts';
import { eventSound, gameSound, moodSound } from './triggers.ts';

const start = createGame(RESERVES_LEVEL, 0);

describe('déclencheurs des bruitages', () => {
  it('suit la partie : porte, scanner, séquence secrète, fin', () => {
    expect(gameSound(start, start)).toBeNull();
    expect(gameSound(start, { ...start, doorsOpened: ['a'] })).toBe('door');
    expect(gameSound(start, { ...start, wallsBroken: 1 })).toBe('scanner');
    expect(gameSound(start, { ...start, doorsOpened: ['a'], triggeredSequences: ['s'] })).toBe(
      'bonus',
    );
    expect(gameSound(start, { ...start, status: 'won' })).toBe('win');
    expect(gameSound(start, { ...start, status: 'lost' })).toBe('lose');
  });

  it('suit l’humeur du croupier en fin de manche', () => {
    expect(moodSound('win')).toBe('win');
    expect(moodSound('lose')).toBe('lose');
    expect(moodSound('think')).toBeNull();
  });

  it('souligne les erreurs et les easter eggs signalés à Mnémo', () => {
    expect(eventSound({ type: 'error', message: 'oups' })).toBe('error');
    expect(eventSound({ type: 'easterEgg', message: 'jackpot' })).toBe('jackpot');
    expect(eventSound({ type: 'summon' })).toBeNull();
  });
});
