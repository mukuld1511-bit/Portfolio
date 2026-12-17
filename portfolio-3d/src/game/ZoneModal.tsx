import { useEffect, useRef } from 'react';
import { WorldZone } from './worldData';

export interface ZoneModalProps {
  zone: WorldZone | null;
  onClose: () => void;
}

export function ZoneModal({ zone, onClose }: ZoneModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (zone && !dlg.open) {
      dlg.showModal();
    } else if (!zone && dlg.open) {
      dlg.close();
    }
  }, [zone]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const handleClose = () => onClose();
    dlg.addEventListener('close', handleClose);
    return () => dlg.removeEventListener('close', handleClose);
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="zone-dialog"
      aria-labelledby="zone-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {zone && (
        <div className="zone-dialog__inner">
          <div className="zone-dialog__head">
            <div>
              <p className="hud-mono" style={{ color: zone.accent }}>
                ZONE {zone.code} // DISCOVERED
              </p>
              <h1 id="zone-dialog-title">{zone.name}</h1>
              <p className="zone-dialog__tagline">{zone.tagline}</p>
            </div>
            <button type="button" className="hud-btn" autoFocus onClick={onClose}>
              CLOSE [ESC]
            </button>
          </div>

          <div className="zone-dialog__cards">
            {zone.items.map((item) => (
              <article key={item.title} className="zone-item-card">
                <p className="hud-mono muted">{item.meta}</p>
                <h2>{item.title}</h2>
                <p>{item.detail}</p>
                <div className="zone-tags">
                  {item.stack.map((tech) => (
                    <span key={tech} className="zone-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {zone.links && zone.links.length > 0 && (
            <div className="zone-dialog__links">
              {zone.links.map((lk) => (
                <a
                  key={lk.href}
                  href={lk.href}
                  target={lk.href.startsWith('http') ? '_blank' : undefined}
                  rel={lk.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="hud-btn primary"
                >
                  {lk.label}
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
