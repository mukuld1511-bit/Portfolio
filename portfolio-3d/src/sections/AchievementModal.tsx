import { useRef } from 'react';
import { AchievementItem } from '../data/achievements';
import { useDialogModal } from './useDialogModal';

export interface AchievementModalProps {
  item: AchievementItem | null;
  onClose: () => void;
  onJumpToRoom?: (roomCode: string) => void;
}

export function AchievementModal({ item, onClose, onJumpToRoom }: AchievementModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useDialogModal(dialogRef, item !== null, onClose);

  return (
    <dialog
      ref={dialogRef}
      id="achievement-dialog"
      className="morph-glass hof-modal"
      aria-labelledby="ach-modal-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {item && (
        <div>
          <div className="hof-modal__head">
            <div>
              <p className="mono muted" style={{ margin: '0 0 6px' }}>
                {item.type} · {item.year}
              </p>
              <h1 id="ach-modal-title" className="hof-modal__title">
                {item.title}
              </h1>
            </div>
            <button
              type="button"
              className="hof-modal__close mono"
              aria-label="Close achievement details"
              autoFocus
              onClick={onClose}
            >
              CLOSE
            </button>
          </div>

          <div className="hof-modal__body">
            <p className="chapter-body">{item.detail}</p>

            <div className="hof-modal__actions">
              {item.roomId && onJumpToRoom && (
                <button
                  type="button"
                  className="morph-raised-sm mono"
                  style={{ padding: '8px 12px' }}
                  onClick={() => {
                    onJumpToRoom(item.roomId as string);
                    onClose();
                  }}
                >
                  INSPECT {item.roomId}
                </button>
              )}

              {item.link && (
                item.link.startsWith('[') ? (
                  <span className="placeholder-tag mono">{item.link}</span>
                ) : (
                  <a
                    href={item.link}
                    className="project-link mono"
                    target="_blank"
                    rel="noreferrer"
                  >
                    VIEW RECORD
                  </a>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
