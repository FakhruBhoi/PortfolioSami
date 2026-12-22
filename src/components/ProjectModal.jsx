import { useEffect } from 'react';
import { X, ExternalLink, Layers, CheckCircle2 } from 'lucide-react';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto liquid-glass-strong rounded-3xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--glass-border)]">
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[var(--accent-cobalt-bright)]">
              {project.category}
            </span>
            <h3
              id="project-modal-title"
              className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]"
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study modal"
            className="p-2.5 rounded-xl liquid-glass-pill text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Problem Statement */}
        <div className="mt-6">
          <h4 className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">
            Problem &amp; Objective
          </h4>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            {project.problem}
          </p>
        </div>

        {/* Architecture Flow Diagram (when present, e.g. GraphRAG) */}
        {project.architectureFlow && (
          <div className="mt-6 rounded-2xl liquid-glass p-5">
            <div className="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-[var(--text-muted)] mb-4">
              <Layers className="w-4 h-4 text-[var(--accent-cobalt-bright)]" />
              <span>Architecture Pipeline</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {project.architectureFlow.map((step, index) => (
                <div key={step} className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-[var(--accent-cobalt)]/15 border border-[var(--accent-cobalt)]/35 font-mono-tech text-xs font-medium text-[var(--text-primary)]">
                    {step}
                  </span>
                  {index < project.architectureFlow.length - 1 && (
                    <span className="font-mono-tech text-xs text-[var(--accent-cobalt-bright)]">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Highlights */}
        <div className="mt-6">
          <h4 className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-muted)] mb-3">
            Implementation Highlights
          </h4>
          <ul className="space-y-2.5">
            {project.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm sm:text-base text-[var(--text-secondary)]"
              >
                <CheckCircle2 className="w-4 h-4 mt-1 shrink-0 text-[var(--accent-cobalt-bright)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tech Stack */}
        <div className="mt-6">
          <h4 className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-muted)] mb-3">
            Tech Stack
          </h4>
          <div className="flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="font-mono-tech text-xs px-3 py-1.5 rounded-lg liquid-glass-pill text-[var(--text-primary)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-8 pt-5 border-t border-[var(--glass-border)] flex flex-wrap items-center justify-between gap-4">
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-bright)] text-white text-sm font-semibold transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View GitHub Repository</span>
            </a>
          ) : (
            <span className="font-mono-tech text-xs px-3.5 py-2 rounded-xl liquid-glass-pill text-[var(--text-muted)]">
              Internal / Private Case Study
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl liquid-glass-pill text-sm font-medium text-[var(--text-primary)] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
