import { Download, Mail, MapPin } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { MagneticVenomButton, MagneticFillLink } from './MagneticButton';

function GithubIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4.98 3.5A2.48 2.48 0 0 0 2.5 5.98 2.48 2.48 0 0 0 4.98 8.46 2.48 2.48 0 0 0 7.46 5.98 2.48 2.48 0 0 0 4.98 3.5ZM2.8 10.1h4.36v11.4H2.8V10.1Zm7.1 0h4.18v1.56h.06c.58-1.1 2-2.26 4.12-2.26 4.4 0 5.22 2.9 5.22 6.67v5.43h-4.36v-4.82c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.9H9.9V10.1Z" />
    </svg>
  );
}

export default function HeroSection({ onNavigate, ready }) {
  const { identity } = PORTFOLIO_DATA;

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between pt-28 pb-12 px-4 sm:px-6 lg:px-10"
    >
      {/* LAYER BEHIND THE 3D BUST (z-[5]): Monumental Display Name so the 66,000-dot head overlays it */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed lg:absolute inset-0 z-[5] flex items-center justify-center px-4 transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          ready ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
      >
        <h1 className="font-display text-center uppercase font-extrabold tracking-tighter leading-[0.86] text-[13vw] sm:text-[11vw] lg:text-[9.5vw] text-[#F3F2EE]/[0.14] select-none">
          Mohammed
          <br />
          Abdul Sami
        </h1>
      </div>

      {/* FOREGROUND LEFT & RIGHT COLUMNS (z-20): Cleanly flanking the centered 3D bust without overlapping */}
      <div
        className={`relative z-20 mx-auto max-w-7xl w-full flex-1 flex flex-col justify-between transition-all duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          ready ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto pt-8">
          {/* Left Column: Identity & Primary CTAs */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#B9F32B]">
                {identity.name}
              </p>
              <div className="mt-2.5 flex flex-col gap-1 font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                {identity.roles.map((role) => (
                  <span key={role}>{role}</span>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start gap-3.5 pt-2">
              <MagneticVenomButton onClick={() => onNavigate('#projects')}>
                <span>View Projects</span>
              </MagneticVenomButton>

              <MagneticFillLink
                href={identity.resumeUrl}
                download="Mohammed_Abdul_Sami_Resume.pdf"
              >
                <Download className="w-4 h-4" />
                <span>Download Resume</span>
              </MagneticFillLink>
            </div>
          </div>

          {/* Center Corridor Reserved for 66,000-Dot 3D Male Bust (z-10) */}
          <div className="hidden lg:block lg:col-span-4 min-h-[420px]" aria-hidden="true" />

          {/* Right Column: Pitch & Direct Links */}
          <div className="lg:col-span-4 lg:text-right space-y-6">
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-[var(--text-secondary)]">
              {identity.pitch}
            </p>

            <div className="flex flex-wrap lg:justify-end items-center gap-4 text-sm text-[var(--text-secondary)]">
              <a
                href={identity.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-[#B9F32B] transition-colors"
              >
                <GithubIcon className="w-4 h-4 text-[#F23D7E]" />
                <span>GitHub</span>
              </a>

              <a
                href={identity.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-[#B9F32B] transition-colors"
              >
                <LinkedinIcon className="w-4 h-4 text-[#F23D7E]" />
                <span>LinkedIn</span>
              </a>
            </div>

            <div className="flex flex-col lg:items-end gap-1.5 text-xs sm:text-sm text-[var(--text-muted)]">
              <a
                href={`mailto:${identity.email}`}
                className="inline-flex items-center gap-2 hover:text-[var(--text-primary)] transition-colors font-mono-tech"
              >
                <Mail className="w-3.5 h-3.5 text-[#FF7833]" />
                <span>{identity.email}</span>
              </a>
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#B9F32B]" />
                <span>{identity.location}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Subtle Cue */}
        <div className="pt-6 flex items-center justify-between text-[11px] font-mono-tech uppercase tracking-[0.16em] text-[var(--text-muted)]">
          <span>Move cursor to shift light</span>
          <span>Scroll to morph into About</span>
        </div>
      </div>
    </section>
  );
}
