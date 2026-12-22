import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const overlayRef = useRef(null);
  const topCurtainRef = useRef(null);
  const bottomCurtainRef = useRef(null);
  const centerContentRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      const id = requestAnimationFrame(() => onComplete());
      return () => cancelAnimationFrame(id);
    }

    const counter = { val: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        onComplete();
      },
    });

    tl.to(counter, {
      val: 100,
      duration: 1.35,
      ease: 'power3.inOut',
      onUpdate: () => {
        setProgress(Math.round(counter.val));
      },
    })
      .to(
        centerContentRef.current,
        {
          scale: 0.92,
          opacity: 0,
          duration: 0.35,
          ease: 'power2.in',
        },
        '+=0.08'
      )
      .to(
        topCurtainRef.current,
        {
          yPercent: -100,
          duration: 0.75,
          ease: 'power4.inOut',
        },
        'split'
      )
      .to(
        bottomCurtainRef.current,
        {
          yPercent: 100,
          duration: 0.75,
          ease: 'power4.inOut',
        },
        'split'
      );

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-auto flex items-center justify-center overflow-hidden"
    >
      <div
        ref={topCurtainRef}
        className="absolute top-0 left-0 right-0 h-1/2 bg-[#03040A] border-b border-white/10"
      />
      <div
        ref={bottomCurtainRef}
        className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#03040A]"
      />

      <div
        ref={centerContentRef}
        className="relative z-10 flex flex-col items-center text-center px-6"
      >
        {/* Curved SVG orbital typography matching space aesthetic */}
        <svg viewBox="0 0 420 110" className="w-72 sm:w-96 overflow-visible mb-2">
          <defs>
            <path id="preloaderArc" d="M 20,90 Q 210,18 400,90" fill="none" />
          </defs>
          <text
            fill="#F5F7FF"
            className="font-display font-bold uppercase tracking-[0.22em] text-[15px]"
          >
            <textPath href="#preloaderArc" startOffset="50%" textAnchor="middle">
              INITIALIZING NEURAL ORBIT
            </textPath>
          </text>
        </svg>

        <div className="font-display text-6xl sm:text-8xl font-bold tracking-tighter text-white tabular-nums">
          {String(progress).padStart(3, '0')}
          <span className="text-[#6B8AFF] text-3xl sm:text-4xl align-top ml-1">%</span>
        </div>

        <div className="mt-6 w-56 sm:w-72 h-[2px] bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#3B5BFF] via-[#9333EA] to-[#FF8A2B] transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-4 font-mono-tech text-[11px] uppercase tracking-[0.28em] text-[#8E9BBF]">
          Mohammed Abdul Sami · AI / Full-Stack
        </p>
      </div>
    </div>
  );
}
