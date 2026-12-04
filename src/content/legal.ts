/** Publisher, contact and host, shown on the legal notice and privacy pages. Keep docs/RGPD.md in sync. */
export const PUBLISHER = {
  team: 'Unzip Me',
  /** Responsable de la publication. */
  director: 'Céleste PIHEN',
  members: ['Léo DEHAME', 'Matisse DRIN', 'David MELOCCO', 'Lysandre PACE--BOULNOIS'],
} as const;

/** No email published: questions and GDPR requests go through the repository's issues. */
export const CONTACT_URL = 'https://github.com/CelestePihen/nuitinfo-2026/issues';

export const HOST = {
  name: 'Contabo GmbH',
  address: 'Welfenstraße 22, 81541 Munich, Allemagne',
  /** Customer support, international line (LCEN asks for the host's phone number). */
  phone: '+49 89 3564717 70',
  website: 'https://contabo.com',
  /** Where the server runs (EU). */
  country: 'Allemagne',
} as const;
