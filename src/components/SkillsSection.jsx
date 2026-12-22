import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO_DATA } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export default function SkillsSection() {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card, index) => {
        if (!card) return;
        const offset = (index % 3) * 18 + 14;
        gsap.fromTo(
          card,
          { y: offset },
          {
            y: -offset * 0.5,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
            Technical Skills
          </h2>
          <p className="font-mono-tech text-xs sm:text-sm text-[var(--text-muted)]">
            Full-stack AI engineering &amp; data science stack
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PORTFOLIO_DATA.skillCategories.map((group, idx) => (
            <div
              key={group.category}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              className="liquid-glass rounded-3xl p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] pb-4 border-b border-[var(--glass-border)]">
                  {group.category}
                </h3>

                <div className="mt-5 flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="font-mono-tech text-xs px-3 py-1.5 rounded-xl liquid-glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-cobalt-bright)] transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
