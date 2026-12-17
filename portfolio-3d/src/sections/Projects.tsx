import { PROJECTS } from '../data/projects';

export function Projects() {
  return (
    <section id="projects" className="projects-section" aria-labelledby="projects-title">
      <div className="sf-shell">
        <div className="section-head">
          <p className="mono muted">05 / 05</p>
          <h2 id="projects-title">Projects</h2>
          <p className="chapter-body">
            Deployed inference pipelines, reinforcement learning, and local retrieval systems.
          </p>
        </div>

        <div
          className="sf-panel projects-table-wrap"
          role="region"
          aria-labelledby="projects-title"
          tabIndex={0}
        >
          <table className="projects-table">
            <caption className="visually-hidden">Engineering projects inventory</caption>
            <thead>
              <tr>
                <th scope="col" className="mono">ID</th>
                <th scope="col" className="mono">NAME</th>
                <th scope="col" className="mono">STACK</th>
                <th scope="col" className="mono">STATUS LED</th>
                <th scope="col" className="mono">LINK</th>
              </tr>
            </thead>
            <tbody>
              {PROJECTS.map((project) => {
                const isPlaceholder = project.link.startsWith('[');
                const isShipped = project.status === 'shipped';
                return (
                  <tr key={project.id}>
                    <th scope="row" data-label="ID" className="mono muted">
                      {project.id}
                    </th>
                    <td data-label="NAME">{project.name}</td>
                    <td data-label="STACK" className="mono muted">
                      {project.stack}
                    </td>
                    <td data-label="STATUS LED" className="mono">
                      <span className="status-cell">
                        <span
                          className={`led ${isShipped ? 'led--green' : 'led--blue'}`}
                          aria-hidden="true"
                        />
                        <span>{isShipped ? 'SHIPPED' : 'IN PROGRESS'}</span>
                      </span>
                    </td>
                    <td data-label="LINK" className="mono">
                      {isPlaceholder ? (
                        <span className="placeholder-tag">{project.link}</span>
                      ) : (
                        <a
                          href={project.link}
                          className="project-link"
                          target="_blank"
                          rel="noreferrer"
                        >
                          REPO
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
