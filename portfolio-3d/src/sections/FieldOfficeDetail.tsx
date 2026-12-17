import { FieldRoom } from '../data/fieldOffice';

export interface FieldOfficeDetailProps {
  room: FieldRoom | null;
}

export function FieldOfficeDetail({ room }: FieldOfficeDetailProps) {
  return (
    <aside className="morph-glass fo-detail" aria-live="polite" aria-label="Room details">
      {room ? (
        <>
          <div className="fo-detail__head">
            <span className="mono muted">
              {room.code} — {room.domain}
            </span>
            <span className="status-cell mono">
              <span
                className={`led ${room.status === 'shipped' ? 'led--green' : 'led--blue'}`}
                aria-hidden="true"
              />
              <span>{room.status === 'shipped' ? 'SHIPPED' : 'IN PROGRESS'}</span>
            </span>
          </div>

          <h3>{room.name}</h3>
          <p className="chapter-body">{room.summary}</p>

          <ul className="fo-detail__list">
            {room.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>

          <ul className="fo-chips" aria-label="Room stack">
            {room.stack.map((tech) => (
              <li key={tech} className="fo-chip mono">
                {tech}
              </li>
            ))}
          </ul>

          {room.link &&
            (room.link.startsWith('[') ? (
              <span className="placeholder-tag mono">{room.link}</span>
            ) : (
              <a href={room.link} className="project-link mono" target="_blank" rel="noreferrer">
                OPEN REPOSITORY
              </a>
            ))}
        </>
      ) : (
        <p className="mono muted">
          SELECT A ROOM (R-101 – R-104) OR USE ARROW KEYS TO INSPECT.
        </p>
      )}
    </aside>
  );
}
