import { ChapterData } from '../data/chapters';

export interface ChapterProps {
  chapter: ChapterData;
  isActive?: boolean;
}

export function Chapter({ chapter, isActive = false }: ChapterProps) {
  const titleId = `${chapter.id}-title`;

  return (
    <section
      id={chapter.id}
      className="chapter-section"
      aria-labelledby={titleId}
      data-active={isActive ? 'true' : 'false'}
    >
      <div className="sf-shell chapter-grid">
        <article className="sf-panel chapter-panel">
          <p className="mono muted">{chapter.code}</p>
          <h2 id={titleId}>{chapter.title}</h2>
          <p className="chapter-body">{chapter.body}</p>

          <table className="spec-table">
            <caption className="visually-hidden">{chapter.title} specifications</caption>
            <tbody>
              {chapter.specs.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="mono">
                    {row.label}
                  </th>
                  <td className="mono">
                    <span className="status-cell">
                      {row.led && (
                        <span
                          className={`led ${row.led === 'amber' ? 'led--amber' : 'led--green'}`}
                          aria-hidden="true"
                        />
                      )}
                      <span>{row.value}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>

        <div className="chapter-stage">
          <div className="chapter-fallback">
            <img
              src={chapter.fallbackSrc}
              alt={chapter.fallbackAlt}
              width={480}
              height={360}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
