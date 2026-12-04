import type { Invention } from '../../content/inventions.ts';
import { pick, randomInt, type Rng } from '../random.ts';

/**
 * "Roue du temps" — a roulette of four decades. The wheel stops on an era, then on a work of
 * that era. Bet on one era (x4) or on a half of the timeline, yesterday or tomorrow (x2).
 */
export interface Era {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  readonly color: string;
}

export const ERAS: readonly Era[] = [
  { id: '2006-2015', from: 2006, to: 2015, color: '#01cdfe' },
  { id: '2016-2025', from: 2016, to: 2025, color: '#05ffa1' },
  { id: '2026-2035', from: 2026, to: 2035, color: '#ff71ce' },
  { id: '2036-2046', from: 2036, to: 2046, color: '#fffb96' },
];

export type Side = 'hier' | 'demain';

export const SIDE_LABEL: Readonly<Record<Side, string>> = {
  hier: 'Hier (2006-2025)',
  demain: 'Demain (2026-2046)',
};

export type WheelBet =
  { readonly kind: 'era'; readonly era: string } | { readonly kind: 'side'; readonly side: Side };

export const ERA_MULTIPLIER = 4;
export const SIDE_MULTIPLIER = 2;

export interface Spin {
  readonly era: Era;
  readonly invention: Invention;
  /** Final rotation of the wheel, in degrees (several turns, then the era under the pointer). */
  readonly angle: number;
}

export function eraOf(year: number): Era | undefined {
  return ERAS.find((era) => year >= era.from && year <= era.to);
}

export function sideOf(era: Era): Side {
  return era.to <= 2025 ? 'hier' : 'demain';
}

/** Each era has the same chance (a quarter of the wheel), then a work of that era is drawn. */
export function spinWheel(rng: Rng, inventions: readonly Invention[]): Spin {
  const index = randomInt(rng, 0, ERAS.length - 1);
  const era = ERAS[index] as Era;
  const works = inventions.filter((invention) => eraOf(invention.year) === era);
  const sector = 360 / ERAS.length;
  // The pointer is at the top: turn so the middle of the era's sector lands under it.
  const angle = 360 * 5 - (index * sector + sector / 2);
  return { era, invention: pick(rng, works.length > 0 ? works : inventions), angle };
}

export function wheelWins(bet: WheelBet, spin: Spin): boolean {
  return bet.kind === 'era' ? bet.era === spin.era.id : bet.side === sideOf(spin.era);
}

export function wheelNet(bet: WheelBet, amount: number, spin: Spin): number {
  if (!wheelWins(bet, spin)) return -amount;
  return amount * ((bet.kind === 'era' ? ERA_MULTIPLIER : SIDE_MULTIPLIER) - 1);
}

export function describeBet(bet: WheelBet): string {
  return bet.kind === 'era' ? bet.era : SIDE_LABEL[bet.side];
}

/** CSS conic gradient of the wheel: one colored quarter per era. */
export function wheelGradient(): string {
  const sector = 360 / ERAS.length;
  const stops = ERAS.map(
    (era, index) => `${era.color} ${index * sector}deg ${(index + 1) * sector}deg`,
  );
  return `conic-gradient(${stops.join(', ')})`;
}
