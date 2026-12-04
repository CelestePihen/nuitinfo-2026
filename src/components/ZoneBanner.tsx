import { useEffect, useState, type CSSProperties } from 'react';
import { BANNER_MS, zoneBanner } from '../lib/museum/banners.ts';

/**
 * Room title fading in and out when the visitor walks into a room. Purely visual: the place
 * name and Mnémo's aria-live line already tell screen readers where they are.
 * Remount it (key) on every zone change to replay it.
 */
export function ZoneBanner({ zoneId }: { readonly zoneId: string }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), BANNER_MS);
    return () => clearTimeout(timer);
  }, []);
  const banner = zoneBanner(zoneId);
  if (!banner || !visible) return null;
  return (
    <div
      className="zone-banner"
      aria-hidden="true"
      style={{ '--zone-color': banner.color } as CSSProperties}
    >
      <p className="zone-banner__title">{banner.title}</p>
      <p className="zone-banner__subtitle">{banner.subtitle}</p>
    </div>
  );
}
