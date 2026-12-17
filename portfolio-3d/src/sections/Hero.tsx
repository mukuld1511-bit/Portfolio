export function Hero() {
  return (
    <section id="hero" className="hero-section" aria-labelledby="hero-title">
      <div className="sf-shell">
        <div className="hero__wrap">
          <p className="mono muted">NODE // 00 — SERVER FLOOR</p>
          <h1 id="hero-title">Mukul Dhankhar</h1>
          <p className="hero__subtitle">
            AI/ML Engineer — Computer Vision &amp; Intelligent Systems
          </p>

          <dl className="sf-panel hero__status" aria-label="Engineer status">
            <div className="hero__status-item">
              <dt className="mono">Status</dt>
              <dd className="mono">
                <span className="led led--green" aria-hidden="true" />
                <span>Available</span>
              </dd>
            </div>

            <div className="hero__status-item">
              <dt className="mono">Location</dt>
              <dd className="mono">Delhi</dd>
            </div>

            <div className="hero__status-item">
              <dt className="mono">Focus</dt>
              <dd className="mono">LLMs / CV / Diffusion / Robotics</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
