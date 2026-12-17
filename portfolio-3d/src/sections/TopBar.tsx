import { useCallback, useRef, useState } from 'react';
import { useDialogModal } from './useDialogModal';

export interface TopBarNavItem {
  index: number;
  label: string;
  targetId: string;
  title: string;
}

const NAV_ITEMS: TopBarNavItem[] = [
  { index: 0, label: '01', targetId: 'ch-01', title: 'LLMs & Transformers' },
  { index: 1, label: '02', targetId: 'ch-02', title: 'Computer Vision' },
  { index: 2, label: '03', targetId: 'ch-03', title: 'Image Generation' },
  { index: 3, label: '04', targetId: 'ch-04', title: 'Agentic Robotics' },
  { index: 4, label: '05', targetId: 'projects', title: 'Projects' },
  { index: 5, label: '06 = FIELD', targetId: 'field-office', title: 'Field Office' },
];

export interface TopBarProps {
  activeSection?: number;
}

export function TopBar({ activeSection = 0 }: TopBarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  useDialogModal(dialogRef, drawerOpen, closeDrawer);

  return (
    <header className="topbar">
      <div className="sf-shell topbar__inner">
        <a href="#hero" className="topbar__brand mono">
          MUKUL.DHANKHAR
        </a>

        <nav className="topbar__nav" aria-label="Primary sections">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.index;
            return (
              <a
                key={item.targetId}
                href={`#${item.targetId}`}
                className="topbar__pill mono"
                data-active={isActive ? 'true' : 'false'}
                aria-current={isActive ? 'true' : undefined}
                aria-label={`${item.label} ${item.title}`}
              >
                {isActive && <span className="led led--green" aria-hidden="true" />}
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <a href="mailto:mukuld1511@gmail.com" className="topbar__cta mono">
          EMAIL
        </a>

        <button
          type="button"
          className="topbar__menu-btn mono"
          aria-expanded={drawerOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setDrawerOpen(true)}
        >
          MENU
        </button>
      </div>

      <dialog
        ref={dialogRef}
        id="mobile-nav-drawer"
        className="drawer-dialog"
        aria-label="Section navigation"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        <div className="drawer__head">
          <span className="mono muted">INDEX</span>
          <button
            type="button"
            className="drawer__close mono"
            aria-label="Close navigation menu"
            autoFocus
            onClick={closeDrawer}
          >
            CLOSE
          </button>
        </div>

        <nav aria-label="Mobile sections">
          <ul className="drawer__list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.index;
              return (
                <li key={item.targetId}>
                  <a
                    href={`#${item.targetId}`}
                    className="drawer__link mono"
                    aria-current={isActive ? 'true' : undefined}
                    onClick={closeDrawer}
                  >
                    <span>
                      {item.label} — {item.title}
                    </span>
                    {isActive && <span className="led led--green" aria-hidden="true" />}
                  </a>
                </li>
              );
            })}
            <li>
              <a href="mailto:mukuld1511@gmail.com" className="drawer__link mono" onClick={closeDrawer}>
                <span>EMAIL: mukuld1511@gmail.com</span>
              </a>
            </li>
          </ul>
        </nav>
      </dialog>
    </header>
  );
}
