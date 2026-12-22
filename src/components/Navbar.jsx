import { useEffect, useRef, useState } from 'react';
import { Moon, Sun, Menu, X, Download } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

const NAV_LINKS = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export default function Navbar({ theme, toggleTheme, onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('about');
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const linkRefs = useRef({});
  const navContainerRef = useRef(null);

  // Track active section on scroll for smooth liquid-glass pill shifting
  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Animate liquid pill position when activeId changes
  useEffect(() => {
    const activeEl = linkRefs.current[activeId];
    const containerEl = navContainerRef.current;
    if (!activeEl || !containerEl) return;

    const containerRect = containerEl.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    setPillStyle({
      left: activeRect.left - containerRect.left,
      width: activeRect.width,
      opacity: 1,
    });
  }, [activeId]);

  const handleLinkClick = (e, href, id) => {
    e.preventDefault();
    setActiveId(id);
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-6 lg:px-10">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto max-w-7xl liquid-glass rounded-2xl px-4 sm:px-6 py-2.5 flex items-center justify-between"
      >
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigate('#hero');
          }}
          className="flex items-center gap-3 group"
        >
          <span className="font-display text-base font-bold tracking-tight px-2.5 py-1 rounded-xl bg-gradient-to-br from-[#F43F8E] to-[#FF7A2F] text-white shadow-md shadow-[#F43F8E]/25">
            {PORTFOLIO_DATA.identity.monogram}
          </span>
          <span className="hidden sm:inline font-mono-tech text-xs uppercase tracking-widest text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
            {PORTFOLIO_DATA.identity.shortName}
          </span>
        </a>

        {/* Desktop Links with Smooth Animated Liquid-Glass Pill */}
        <div
          ref={navContainerRef}
          className="hidden md:flex relative items-center gap-1 p-1 rounded-xl"
        >
          <span
            aria-hidden="true"
            className="absolute top-1 bottom-1 rounded-lg liquid-glass-pill bg-[var(--accent-cobalt)]/15 border border-[var(--accent-cobalt-bright)]/35 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none"
            style={{
              transform: `translateX(${pillStyle.left}px)`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />

          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                ref={(el) => {
                  linkRefs.current[item.id] = el;
                }}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href, item.id)}
                className={`relative z-10 whitespace-nowrap px-3.5 py-1.5 text-sm font-medium transition-colors rounded-lg ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="p-2 rounded-xl liquid-glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <a
            href={PORTFOLIO_DATA.identity.resumeUrl}
            download="Mohammed_Abdul_Sami_Resume.pdf"
            className="fill-btn hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl liquid-glass-pill text-[var(--text-primary)] text-sm font-semibold"
          >
            <Download className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">Resume</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-xl liquid-glass-pill text-[var(--text-primary)] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden mt-2 mx-auto max-w-7xl liquid-glass-strong rounded-2xl p-4 flex flex-col gap-2">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href, item.id)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--accent-cobalt)]/15 transition-colors"
            >
              {item.label}
            </a>
          ))}
          <a
            href={PORTFOLIO_DATA.identity.resumeUrl}
            download="Mohammed_Abdul_Sami_Resume.pdf"
            className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent-cobalt)] text-white text-sm font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>Download Resume</span>
          </a>
        </div>
      )}
    </header>
  );
}
