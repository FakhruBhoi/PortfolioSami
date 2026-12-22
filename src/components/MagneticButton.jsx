import { useRef } from 'react';

export function MagneticVenomButton({ children, onClick, className = '', type = 'button' }) {
  const btnRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = btnRef.current;
    if (!el || window.innerWidth < 768) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);
    el.style.transform = `translate3d(${x * 0.28}px, ${y * 0.28}px, 0)`;
  };

  const handleMouseLeave = () => {
    const el = btnRef.current;
    if (!el) return;
    el.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <button
      ref={btnRef}
      type={type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`venom-btn px-7 py-4 rounded-2xl text-white font-semibold text-sm sm:text-base cursor-pointer shadow-xl shadow-[#3B5BFF]/30 ${className}`}
    >
      <span className="venom-btn-blob" aria-hidden="true" />
      <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
    </button>
  );
}

export function MagneticFillLink({ children, href, download, className = '' }) {
  const linkRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = linkRef.current;
    if (!el || window.innerWidth < 768) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);
    el.style.transform = `translate3d(${x * 0.22}px, ${y * 0.22}px, 0)`;
  };

  const handleMouseLeave = () => {
    const el = linkRef.current;
    if (!el) return;
    el.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <a
      ref={linkRef}
      href={href}
      download={download}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`fill-btn inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl liquid-glass text-[var(--text-primary)] font-semibold text-sm sm:text-base ${className}`}
    >
      <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
    </a>
  );
}
