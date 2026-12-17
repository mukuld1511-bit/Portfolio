export function Footer() {
  return (
    <footer className="sf-footer">
      <div className="sf-shell sf-footer__inner">
        <p className="status-cell mono" style={{ margin: 0 }}>
          <span className="led led--green" aria-hidden="true" />
          <span>ALL SYSTEMS OPERATIONAL</span>
        </p>

        <nav className="sf-footer__links mono" aria-label="Contact and profiles">
          <a href="mailto:mukuld1511@gmail.com" className="sf-footer__link">
            mukuld1511@gmail.com
          </a>
          <a
            href="https://github.com/mukuld1511-bit"
            className="sf-footer__link"
            target="_blank"
            rel="noreferrer"
          >
            GITHUB
          </a>
          <span className="placeholder-tag">[ADD LINKEDIN URL]</span>
        </nav>
      </div>
    </footer>
  );
}
