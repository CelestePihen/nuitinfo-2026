import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';

export interface PanelProps {
  readonly title: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
  /** Frame color of the window (the room's color, the casino's gold…). */
  readonly accent?: string | undefined;
}

/**
 * Old-OS window floating over the paused game. Not modal: the footer and Mnémo stay reachable.
 * Focus moves to the title on open (the shell re-mounts it for each panel); Échap closes.
 */
export function Panel({ title, onClose, children, accent }: PanelProps) {
  const titleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <dialog
      open
      className="panel"
      aria-labelledby={titleId}
      style={accent ? ({ ['--panel-accent' as string]: accent } as CSSProperties) : undefined}
    >
      <header className="panel__bar">
        <h2 id={titleId} ref={headingRef} tabIndex={-1}>
          {title}
        </h2>
        <button type="button" className="panel__close" onClick={onClose} aria-label="Fermer">
          ×
        </button>
      </header>
      <div className="panel__body">{children}</div>
    </dialog>
  );
}
