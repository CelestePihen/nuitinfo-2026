import type { Track } from '../lib/audio/playlist.ts';

/**
 * Background music of the museum (never during the pitch): Purrple Cat Self Releases, CC BY 4.0,
 * from vaporwavemusic.com, re-encoded at 96 kbps. Credited in the footer while playing, on the
 * legal notice page and in the README.
 */
export const MUSIC_ARTIST = 'Purrple Cat';
export const MUSIC_LICENSE = 'CC BY 4.0';
export const MUSIC_LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/deed.fr';

export const TRACKS: readonly Track[] = [
  { id: 'nocturne', title: 'Nocturne', album: 'Above the Clouds', src: '/music/nocturne.mp3' },
  {
    id: 'the-midnight-diner',
    title: 'The Midnight Diner',
    album: 'City Nights 2',
    src: '/music/the-midnight-diner.mp3',
  },
  { id: 'cruisin', title: 'Cruisin’', album: 'City Nights 3', src: '/music/cruisin.mp3' },
  {
    id: 'sunshine-boulevard',
    title: 'Sunshine Boulevard',
    album: 'Happy Place',
    src: '/music/sunshine-boulevard.mp3',
  },
  {
    id: 'underwater-cavern',
    title: 'Underwater Cavern',
    album: 'Oasis',
    src: '/music/underwater-cavern.mp3',
  },
  {
    id: 'up-all-night',
    title: 'Up All Night',
    album: 'Up All Night',
    src: '/music/up-all-night.mp3',
  },
];
