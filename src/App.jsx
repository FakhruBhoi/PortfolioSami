import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import PointCloudStage from './components/PointCloudStage';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AboutEducationSection from './components/AboutEducationSection';
import ExperienceSection from './components/ExperienceSection';
import ProjectsSection from './components/ProjectsSection';
import SkillsSection from './components/SkillsSection';
import NeuralCrushGame from './components/NeuralCrushGame';
import ContactFooter from './components/ContactFooter';

gsap.registerPlugin(ScrollTrigger);

const RING_DOT_COUNT = 96;

export default function App() {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('portfolio-theme') || 'dark';
    }
    return 'dark';
  });

  const lenisRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleProgress = useCallback((p) => {
    setProgress(p);
  }, []);

  const handleReady = useCallback(() => {
    setReady(true);
  }, []);

  const handleNavigate = (selector) => {
    const target = document.querySelector(selector);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -72 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const pctText = String(Math.round(progress * 100)).padStart(3, '0');

  return (
    <div className="relative min-h-screen selection:bg-[#F23D7E] selection:text-white">
      {/* Subtle Film Grain */}
      <div
        aria-hidden="true"
        className="film-grain fixed inset-0 z-[2] pointer-events-none opacity-[0.04] invert"
      />

      {/* 96-Dot SVG Ring Loader */}
      <div
        role="progressbar"
        aria-label="Loading 66,000 dots"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className={`fixed inset-0 z-50 grid place-items-center pointer-events-none transition-opacity duration-500 delay-150 ${
          ready ? 'opacity-0' : 'opacity-100 bg-[#08080C]/85'
        }`}
      >
        <div className="relative w-[220px] h-[220px]">
          <svg viewBox="-110 -110 220 220" className="w-full h-full overflow-visible">
            {Array.from({ length: RING_DOT_COUNT }, (_, i) => {
              const angle = (i / RING_DOT_COUNT) * Math.PI * 2 - Math.PI / 2;
              const cx = (92 * Math.cos(angle)).toFixed(2);
              const cy = (92 * Math.sin(angle)).toFixed(2);
              const isOn = i / RING_DOT_COUNT < progress;
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={isOn ? 2.2 : 1.6}
                  fill={isOn ? '#B9F32B' : 'rgba(243,242,238,0.18)'}
                  className="transition-all duration-200"
                />
              );
            })}
          </svg>
          <span className="font-mono-tech text-[34px] tracking-[0.02em] tabular-nums text-[#F3F2EE] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%]">
            {pctText}
          </span>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F3F2EE]/50 absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-[26px] whitespace-nowrap">
            66,000 dots
          </span>
        </div>
      </div>

      {/* Unified 66,000-Dot 3D Stage (Hero Bust -> Scroll Morph -> About Me Neural Lattice) */}
      <PointCloudStage onProgress={handleProgress} onReady={handleReady} />

      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onNavigate={handleNavigate}
      />

      <main className="relative z-20">
        <HeroSection onNavigate={handleNavigate} ready={ready} />
        <AboutEducationSection />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <NeuralCrushGame />
      </main>

      <ContactFooter />
    </div>
  );
}
