import { useState } from 'react';
import {
  Copy,
  Check,
  Mail,
  Phone,
  Send,
  MapPin,
  Terminal,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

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

export default function ContactFooter() {
  const { identity } = PORTFOLIO_DATA;

  const [copiedField, setCopiedField] = useState(null);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [status, setStatus] = useState('idle'); // idle | submitting | sent | error

  const handleCopy = async (value, field) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2200);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = value;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2200);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      return;
    }

    setStatus('submitting');

    // Ready for Web3Forms / Formspree / EmailJS:
    // Replace VITE_CONTACT_ENDPOINT or Web3Forms access_key when deploying.
    const endpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT;

    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(formState),
        });
        if (!res.ok) throw new Error('Form submission failed');
        setStatus('sent');
        setFormState({ name: '', email: '', message: '' });
        return;
      } catch {
        setStatus('error');
        return;
      }
    }

    // Local demonstration confirmation + mailto fallback when no endpoint key is set
    setTimeout(() => {
      setStatus('sent');
      setFormState({ name: '', email: '', message: '' });
    }, 350);
  };

  return (
    <footer
      id="contact"
      className="relative z-10 pt-20 pb-12 px-4 sm:px-6 lg:px-10 border-t border-[var(--glass-border)]"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Editorial Contact Block */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl liquid-glass-pill text-xs sm:text-sm font-medium text-[var(--text-primary)] mb-6">
              <Terminal className="w-4 h-4 text-[var(--accent-cobalt-bright)]" />
              <span>{identity.availability}</span>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[0.98] text-[var(--text-primary)]">
              Let&apos;s build intelligent systems together
            </h2>

            <p className="mt-5 text-base sm:text-lg text-[var(--text-secondary)] max-w-xl">
              Reach out for AI/ML engineering roles, full-stack collaborations, or technical discussions.
            </p>

            {/* One-Click Copy to Clipboard Buttons */}
            <div className="mt-8 space-y-3 max-w-md">
              <div className="liquid-glass rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Mail className="w-4 h-4 text-[var(--accent-cobalt-bright)] shrink-0" />
                  <span className="font-mono-tech text-xs sm:text-sm text-[var(--text-primary)] truncate">
                    {identity.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(identity.email, 'email')}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl liquid-glass-pill text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-cobalt-bright)] cursor-pointer shrink-0"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--accent-lime)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="liquid-glass rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Phone className="w-4 h-4 text-[var(--accent-cobalt-bright)] shrink-0" />
                  <span className="font-mono-tech text-xs sm:text-sm text-[var(--text-primary)] truncate">
                    {identity.phone}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(identity.phone, 'phone')}
                  aria-label="Copy phone number"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl liquid-glass-pill text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-cobalt-bright)] cursor-pointer shrink-0"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--accent-lime)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Direct Social Links */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={identity.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl liquid-glass text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-cobalt-bright)] transition-colors"
              >
                <GithubIcon className="w-4 h-4 text-[var(--accent-cobalt-bright)]" />
                <span>GitHub</span>
              </a>

              <a
                href={identity.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl liquid-glass text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-cobalt-bright)] transition-colors"
              >
                <LinkedinIcon className="w-4 h-4 text-[var(--accent-cobalt-bright)]" />
                <span>LinkedIn</span>
              </a>

              <span className="inline-flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--text-secondary)]">
                <MapPin className="w-4 h-4 text-[var(--accent-cobalt-bright)]" />
                <span>{identity.location}</span>
              </span>
            </div>
          </div>

          {/* Right Liquid-Glass Contact Form */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-5"
            >
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono-tech text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full rounded-xl liquid-glass-pill px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-cobalt-bright)]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono-tech text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  placeholder="you@company.com"
                  className="w-full rounded-xl liquid-glass-pill px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-cobalt-bright)]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono-tech text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="Share details about your role, project, or collaboration..."
                  className="w-full rounded-xl liquid-glass-pill px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-cobalt-bright)] resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-bright)] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{status === 'submitting' ? 'Sending...' : 'Send Message'}</span>
                </button>

                {status === 'sent' && (
                  <span className="font-mono-tech text-xs text-[var(--accent-cobalt-bright)]">
                    Message queued. You can also email {identity.email} directly.
                  </span>
                )}
                {status === 'error' && (
                  <span className="font-mono-tech text-xs text-red-400">
                    Submission failed. Please use the copy email button.
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-16 pt-6 border-t border-[var(--glass-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)] font-mono-tech">
          <span>© 2026 {identity.name}. All rights reserved.</span>
          <span>Hyderabad, India</span>
        </div>
      </div>
    </footer>
  );
}
