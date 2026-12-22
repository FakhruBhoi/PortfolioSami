import { useState, useRef } from 'react';
import { ExternalLink, Layers } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import ProjectModal from './ProjectModal';

function ProceduralVisual({ pattern }) {
  if (pattern === 'forecast') {
    return (
      <div className="w-full h-full bg-[#070B16] flex items-center justify-center p-6">
        <svg viewBox="0 0 320 160" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B4DFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1B4DFF" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path
            d="M 10 130 Q 60 110, 95 95 T 185 65 T 255 45 T 310 25 L 310 150 L 10 150 Z"
            fill="url(#forecastGrad)"
          />
          <path
            d="M 10 130 Q 60 110, 95 95 T 185 65 T 255 45 T 310 25"
            fill="none"
            stroke="#4D79FF"
            strokeWidth="2.5"
          />
          <path
            d="M 10 124 Q 70 115, 110 88 T 205 78 T 310 38"
            fill="none"
            stroke="#C8FF29"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <circle cx="185" cy="65" r="4" fill="#C8FF29" />
          <circle cx="255" cy="45" r="4" fill="#4D79FF" />
        </svg>
      </div>
    );
  }

  if (pattern === 'skillgap') {
    return (
      <div className="w-full h-full bg-[#070B16] flex items-center justify-center p-6">
        <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
          <polygon
            points="120,18 195,58 172,135 68,135 45,58"
            fill="none"
            stroke="#1B4DFF"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
          <polygon
            points="120,38 172,66 155,118 85,118 68,66"
            fill="#1B4DFF"
            fillOpacity="0.22"
            stroke="#4D79FF"
            strokeWidth="2"
          />
          <polygon
            points="120,52 152,72 140,108 98,108 92,72"
            fill="#C8FF29"
            fillOpacity="0.16"
            stroke="#C8FF29"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#070B16] flex items-center justify-center p-6">
      <svg viewBox="0 0 260 150" className="w-full h-full" aria-hidden="true">
        <rect x="28" y="88" width="24" height="44" rx="6" fill="#1B4DFF" fillOpacity="0.5" />
        <rect x="68" y="64" width="24" height="68" rx="6" fill="#1B4DFF" fillOpacity="0.7" />
        <rect x="108" y="42" width="24" height="90" rx="6" fill="#4D79FF" />
        <rect x="148" y="56" width="24" height="76" rx="6" fill="#1B4DFF" fillOpacity="0.75" />
        <rect x="188" y="28" width="24" height="104" rx="6" fill="#C8FF29" fillOpacity="0.85" />
      </svg>
    </div>
  );
}

function ProjectCard({ project, onSelect }) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el || window.innerWidth < 768) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(8px)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0px)';
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(project)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(project);
        }
      }}
      className="group liquid-glass rounded-3xl p-4 sm:p-5 flex flex-col justify-between cursor-pointer transition-transform duration-300 ease-out hover:border-[var(--accent-cobalt-bright)]"
    >
      <div>
        {/* Visual Frame */}
        <div className="relative overflow-hidden rounded-2xl aspect-[16/10] bg-[#05070E] mb-5">
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <ProceduralVisual pattern={project.accentPattern} />
          )}

          <div className="absolute top-3 left-3">
            <span className="font-mono-tech text-[11px] font-medium px-3 py-1 rounded-lg bg-black/65 backdrop-blur-md text-white border border-white/15">
              {project.badge}
            </span>
          </div>
        </div>

        <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-snug group-hover:text-[var(--accent-cobalt-bright)] transition-colors">
          {project.title}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3">
          {project.highlights[0]}
        </p>

        {/* Stack Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="font-mono-tech text-[11px] px-2.5 py-1 rounded-md liquid-glass-pill text-[var(--text-secondary)]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Card Footer */}
      <div className="mt-6 pt-4 border-t border-[var(--glass-border)] flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
          <Layers className="w-3.5 h-3.5 text-[var(--accent-cobalt-bright)]" />
          <span>Case Study</span>
        </span>

        {project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent-cobalt-bright)] hover:underline"
          >
            <span>GitHub</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
            Architecture Details
          </span>
        )}
      </div>
    </article>
  );
}

export default function ProjectsSection() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  const filteredProjects =
    activeFilter === 'All'
      ? PORTFOLIO_DATA.projects
      : PORTFOLIO_DATA.projects.filter((p) => p.filterTags.includes(activeFilter));

  return (
    <section id="projects" className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
              Featured Projects
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl">
              Selected AI systems, observability platforms, and machine learning pipelines. Select any card to inspect the architecture.
            </p>
          </div>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Project category filters"
            className="inline-flex flex-wrap gap-2 p-1.5 rounded-2xl liquid-glass self-start lg:self-auto"
          >
            {PORTFOLIO_DATA.projectFilters.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[var(--accent-cobalt)] text-white shadow-md shadow-[var(--accent-cobalt)]/25'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Tilt Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={setSelectedProject}
            />
          ))}
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
