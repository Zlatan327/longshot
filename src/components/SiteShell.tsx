import { useEffect, useRef, useState, type ReactNode } from "react";

const NAV_ITEMS = [
  { label: "Home", href: "/", key: "home" },
  { label: "Check", href: "/check", key: "check" },
  { label: "Review", href: "/review", key: "review" },
  { label: "Replay", href: "/replay", key: "replay" },
  { label: "Method", href: "/method", key: "method" },
] as const;

function Navigation({ active, onNavigate, tabIndex }: { active: string; onNavigate?: () => void; tabIndex?: number }) {
  return (
    <nav aria-label="Main navigation">
      {NAV_ITEMS.map((item) => "disabled" in item ? (
        <span className="nav-item nav-item--disabled" aria-disabled="true" key={item.key} tabIndex={tabIndex}>
          <span>{item.label}</span><small>Not built yet</small>
        </span>
      ) : (
        <a className={`nav-item${active === item.key ? " nav-item--active" : ""}`} href={item.href} aria-current={active === item.key ? "page" : undefined} key={item.key} onClick={onNavigate} tabIndex={tabIndex}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}

export function SiteShell({ active, children }: { active: string; children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const firstLink = drawer.current?.querySelector<HTMLElement>("a, [aria-disabled='true']");
    firstLink?.focus();
    const keepFocusInside = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        menuButton.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !drawer.current) return;
      const items = [...drawer.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex='0']")].filter((item) => !item.closest("[aria-disabled='true']"));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", keepFocusInside);
    return () => window.removeEventListener("keydown", keepFocusInside);
  }, [drawerOpen]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="site-header-inner">
          <a className="wordmark" href="/" aria-label="Longshot home">Longshot<span className="wordmark-dot">.</span></a>
          <div className="desktop-nav"><Navigation active={active} /></div>
          <button ref={menuButton} className="menu-toggle" type="button" aria-expanded={drawerOpen} aria-controls="mobile-site-menu" onClick={() => setDrawerOpen((open) => !open)}>
            {drawerOpen ? "Close" : "Menu"}
          </button>
        </div>
      </header>
      <button type="button" className={`drawer-scrim${drawerOpen ? " drawer-scrim--visible" : ""}`} aria-label="Close navigation drawer" aria-hidden={!drawerOpen} tabIndex={drawerOpen ? 0 : -1} onClick={() => setDrawerOpen(false)} />
      <div id="mobile-site-menu" ref={drawer} className={`mobile-drawer${drawerOpen ? " mobile-drawer--open" : ""}`} role="dialog" aria-modal="true" aria-label="Site menu" aria-hidden={!drawerOpen}>
        <div className="mobile-drawer-heading"><span>Navigate</span><button type="button" className="drawer-close" onClick={() => { setDrawerOpen(false); menuButton.current?.focus(); }} tabIndex={drawerOpen ? 0 : -1}>Close</button></div>
        <Navigation active={active} onNavigate={() => setDrawerOpen(false)} tabIndex={drawerOpen ? 0 : -1} />
        <p className="drawer-note">Read-only · No wallet connect · No account</p>
      </div>
      {children}
    </div>
  );
}
