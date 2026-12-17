import { useState } from 'react';
import { ACHIEVEMENTS, AchievementItem, AchievementType } from '../data/achievements';
import { AchievementModal } from './AchievementModal';

type FilterValue = 'all' | AchievementType;

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'patent', label: 'Patent' },
  { value: 'paper', label: 'Paper' },
  { value: 'project', label: 'Project' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'experience', label: 'Experience' },
];

export interface HallOfFameProps {
  onSelectRoomCode?: (roomCode: string) => void;
}

export function HallOfFame({ onSelectRoomCode }: HallOfFameProps) {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [activeItem, setActiveItem] = useState<AchievementItem | null>(null);

  const visible =
    filter === 'all' ? ACHIEVEMENTS : ACHIEVEMENTS.filter((item) => item.type === filter);

  return (
    <section id="hall-of-fame" className="hof-section" aria-labelledby="hof-title">
      <div className="sf-shell">
        <div className="section-head">
          <p className="mono muted">06 / 06 — HALL OF FAME</p>
          <h2 id="hof-title">Patents, Research &amp; Milestones</h2>
        </div>

        <div className="hof-filters" role="group" aria-label="Filter milestones by category">
          {FILTERS.map((f) => {
            const isActive = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                className={`hof-filter-btn mono ${isActive ? 'morph-pressed' : 'morph-raised-sm'}`}
                aria-pressed={isActive}
                onClick={() => setFilter(f.value)}
              >
                {isActive && <span className="led led--green" aria-hidden="true" />}
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>

        <div className="morph-raised hof-card" role="region" aria-labelledby="hof-title" tabIndex={0}>
          <table className="hof-table">
            <caption className="visually-hidden">Hall of Fame achievements log</caption>
            <thead>
              <tr>
                <th scope="col" className="mono">TYPE</th>
                <th scope="col" className="mono">TITLE</th>
                <th scope="col" className="mono">YEAR</th>
                <th scope="col" className="mono">ROOM</th>
                <th scope="col" className="mono">LINK</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id}>
                  <td data-label="TYPE" className="mono muted">{item.type}</td>
                  <td data-label="TITLE">
                    <button
                      type="button"
                      className="hof-title-btn"
                      onClick={() => setActiveItem(item)}
                      style={{ textAlign: 'left', fontWeight: 500 }}
                    >
                      {item.title}
                    </button>
                  </td>
                  <td data-label="YEAR" className="mono muted">{item.year}</td>
                  <td data-label="ROOM" className="mono">
                    {item.roomId && onSelectRoomCode ? (
                      <button
                        type="button"
                        className="hof-inspect-btn mono morph-raised-sm"
                        onClick={() => onSelectRoomCode(item.roomId as string)}
                      >
                        {item.roomId}
                      </button>
                    ) : (
                      <span className="muted">{item.roomId ?? '—'}</span>
                    )}
                  </td>
                  <td data-label="LINK" className="mono">
                    {item.link ? (
                      item.link.startsWith('[') ? (
                        <span className="placeholder-tag">{item.link}</span>
                      ) : (
                        <a href={item.link} className="project-link" target="_blank" rel="noreferrer">
                          OPEN
                        </a>
                      )
                    ) : (
                      <button
                        type="button"
                        className="hof-inspect-btn mono morph-raised-sm"
                        onClick={() => setActiveItem(item)}
                      >
                        DETAIL
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AchievementModal
        item={activeItem}
        onClose={() => setActiveItem(null)}
        onJumpToRoom={onSelectRoomCode}
      />
    </section>
  );
}
