import { describe, expect, it } from 'vitest';
import { CONTACT_URL, HOST, PUBLISHER } from './legal.ts';

describe('mentions légales', () => {
  it('nomme l’éditeur, un contact et l’hébergeur, sans champ à compléter', () => {
    expect(PUBLISHER.director).toBeTruthy();
    expect(PUBLISHER.members.length).toBeGreaterThan(0);
    expect(CONTACT_URL).toMatch(/^https:\/\/github\.com\/.+\/issues$/);
    expect(HOST.website).toMatch(/^https:\/\//);
    expect(HOST.phone).toMatch(/^\+\d[\d ]+\d$/);
    expect(JSON.stringify({ PUBLISHER, CONTACT_URL, HOST })).not.toMatch(/COMPLÉTER/);
  });
});
