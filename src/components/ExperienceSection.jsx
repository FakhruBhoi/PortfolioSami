import { useEffect, useRef } from 'react';
import { Briefcase, Calendar } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO_DATA } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export default function ExperienceSection() {
  const sectionRef = useRef(null);
  const timelineRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        timelineRef.current,
        { y: 32 },
        {
          y: -16,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
            Experience
          </h2>
          <p className="font-mono-tech text-xs sm:text-sm text-[var(--text-muted)]">
            Production AI workflows &amp; multi-agent orchestration
          </p>
        </div>

        <div ref={timelineRef} className="space-y-6">
          {PORTFOLIO_DATA.experience.map((exp) => (
            <article
              key={`${exp.company}-${exp.role}`}
              className="liquid-glass rounded-3xl p-6 sm:p-10"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--glass-border)]">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--accent-cobalt)]/15 border border-[var(--accent-cobalt)]/30 flex items-center justify-center text-[var(--accent-cobalt-bright)] shrink-0">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                      {exp.role}
                    </h3>
                    <p className="text-base font-semibold text-[var(--accent-cobalt-bright)] mt-0.5">
                      {exp.company}
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 font-mono-tech text-xs sm:text-sm px-4 py-2 rounded-xl liquid-glass-pill text-[var(--text-secondary)] self-start lg:self-auto">
                  <Calendar className="w-4 h-4 text-[var(--accent-cobalt-bright)]" />
                  <span>{exp.duration}</span>
                </div>
              </div>

              <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {exp.highlights.map((item) => (
                  <li
                    key={item}
                    className="rounded-2xl liquid-glass-pill px-5 py-4 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
