import { GraduationCap, Calendar, MapPin } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

export default function AboutEducationSection() {
  const { about } = PORTFOLIO_DATA;

  return (
    <section
      id="about"
      className="relative z-20 min-h-[85vh] py-24 sm:py-32 px-4 sm:px-6 lg:px-10 flex items-center"
    >
      <div className="mx-auto max-w-7xl w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Summary, Education & Interests (Right side reserved for morphed 3D Neural Lattice) */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
                About Me
              </h2>
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                {about.summary}
              </p>
            </div>

            {/* Education Panel */}
            <div className="liquid-glass rounded-3xl p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#F23D7E]/15 border border-[#F23D7E]/35 flex items-center justify-center text-[#F23D7E]">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <span className="font-mono-tech text-xs px-3 py-1 rounded-lg liquid-glass-pill text-[var(--text-secondary)]">
                  {about.education.duration}
                </span>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                {about.education.degree}
              </h3>

              <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-1 shrink-0 text-[#B9F32B]" />
                <span>{about.education.institution}</span>
              </p>

              <div className="mt-4 pt-4 border-t border-[var(--glass-border)] flex items-center gap-2 font-mono-tech text-xs sm:text-sm text-[#FF7833]">
                <Calendar className="w-4 h-4" />
                <span>{about.education.expectedGraduation}</span>
              </div>
            </div>

            {/* Areas of Interest */}
            <div>
              <h3 className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-muted)] mb-3">
                Areas of Interest
              </h3>
              <div className="flex flex-wrap gap-2">
                {about.interests.map((interest) => (
                  <span
                    key={interest}
                    className="liquid-glass-pill px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium text-[var(--text-primary)]"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column Reserved for the Morphed 66,000-Dot 3D Neural Lattice from Hero */}
          <div className="hidden lg:flex lg:col-span-5 min-h-[420px] items-end justify-end">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
              66,000-dot neural lattice · scroll-morphed
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
