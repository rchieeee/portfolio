import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { sounds } from '../utils/audio';
import {
  AI_CAP_METRICS,
  AI_FINAL_DELTAS,
  AI_LOCAL_PATHS,
  AI_SLIDE_DELTAS,
  AI_TARGET_PATHS,
  ARCHIE_GLYPHS,
  VIEWBOX,
} from '../utils/archieGlyphPaths';

gsap.registerPlugin(MorphSVGPlugin);

export default function SplashIntro({ onGlideStart, onComplete }) {
  const [canSkip, setCanSkip] = useState(true);

  const rootRef = useRef(null);
  const ctxRef = useRef(null);
  const finishedRef = useRef(false);
  const glideStartedRef = useRef(false);
  const skippingRef = useRef(false);
  const prevOverflowRef = useRef('');

  const onGlideStartRef = useRef(onGlideStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onGlideStartRef.current = onGlideStart;
  }, [onGlideStart]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const startGlideOnce = useCallback(() => {
    if (glideStartedRef.current) return;
    glideStartedRef.current = true;
    onGlideStartRef.current?.();
  }, []);

  const triggerFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    const targetEl = document.getElementById('hero-ai-target');
    if (targetEl) {
      targetEl.style.opacity = '';
    }
    document.body.style.overflow = prevOverflowRef.current;
    onCompleteRef.current?.();
  }, []);

  const handleSkip = useCallback(() => {
    if (finishedRef.current || skippingRef.current) return;
    skippingRef.current = true;
    setCanSkip(false);
    startGlideOnce();

    if (ctxRef.current) {
      ctxRef.current.kill();
    }

    const rootEl = rootRef.current;
    if (!rootEl) {
      triggerFinish();
      return;
    }

    gsap.to(rootEl, {
      opacity: 0,
      duration: 0.22,
      ease: 'power2.out',
      onComplete: triggerFinish,
    });
  }, [startGlideOnce, triggerFinish]);

  useEffect(() => {
    prevOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      startGlideOnce();
      triggerFinish();
      return () => {
        document.body.style.overflow = prevOverflowRef.current;
      };
    }

    const ctx = gsap.context(() => {
      const stageEl = rootRef.current?.querySelector('#splash-stage');
      const scaleWrapEl = rootRef.current?.querySelector('#splash-scale-wrap');
      const backdropEl = rootRef.current?.querySelector('#splash-backdrop');
      const glyphAGroup = rootRef.current?.querySelector('#glyph-a-group');
      const glyphA = rootRef.current?.querySelector('#glyph-a');
      const glyphACrisp = rootRef.current?.querySelector('#glyph-A-crisp');
      const glyphR = rootRef.current?.querySelector('#glyph-r');
      const glyphC = rootRef.current?.querySelector('#glyph-c');
      const glyphH = rootRef.current?.querySelector('#glyph-h');
      const glyphE = rootRef.current?.querySelector('#glyph-e');
      const glyphIGroup = rootRef.current?.querySelector('#glyph-i-group');
      const glyphIStem = rootRef.current?.querySelector('#glyph-i-stem');
      const glyphIDot = rootRef.current?.querySelector('#glyph-i-dot');
      const sheenLayer = rootRef.current?.querySelector('#splash-sheen-layer');
      const sheenBar = rootRef.current?.querySelector('#splash-sheen-bar');
      const dissolveGlyphs = rootRef.current?.querySelectorAll('.glyph-dissolve');

      if (
        !stageEl ||
        !scaleWrapEl ||
        !backdropEl ||
        !glyphAGroup ||
        !glyphA ||
        !glyphACrisp ||
        !glyphIGroup ||
        !glyphIStem ||
        !glyphIDot
      ) {
        startGlideOnce();
        triggerFinish();
        return;
      }

      gsap.set(stageEl, { opacity: 0, y: 6, scale: 0.985, transformOrigin: 'center center', force3D: true });
      gsap.set(scaleWrapEl, { scale: 1, transformOrigin: 'center center', force3D: true });
      gsap.set(glyphAGroup, { x: 0, transformOrigin: 'center center', force3D: true });
      gsap.set(glyphA, { opacity: 1, filter: 'blur(0px)', transformOrigin: 'center center' });
      gsap.set(glyphACrisp, {
        opacity: 0,
        scaleX: 0.88,
        scaleY: 0.84,
        y: 6,
        filter: 'blur(4.5px)',
        transformOrigin: 'center bottom',
      });
      gsap.set(glyphIGroup, { x: 0, transformOrigin: 'center center', force3D: true });
      gsap.set(glyphIStem, { transformOrigin: 'center center' });
      gsap.set(glyphIDot, { opacity: 1, transformOrigin: '50% 50%' });
      if (sheenLayer) gsap.set(sheenLayer, { opacity: 0 });
      if (sheenBar) gsap.set(sheenBar, { x: -100 });
      if (dissolveGlyphs?.length) {
        gsap.set(dissolveGlyphs, { transformOrigin: '50% 50%', filter: 'blur(0px)', force3D: true });
      }

      const tl = gsap.timeline();

      // Act 1 (0.00s -> 0.42s): Quiet wordmark arrival
      tl.to(stageEl, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.42,
        ease: 'power3.out',
        force3D: true,
      }, 0);

      // Act 2 (0.42s -> 1.18s): Liquid ink melt of 'r, h' then 'c, e' & glide into 'ai'
      tl.add(() => {
        sounds.play('tick');
      }, 0.42);

      if (glyphR) {
        tl.to(glyphR, {
          y: 12,
          x: 14,
          scaleX: 0.42,
          scaleY: 1.12,
          skewX: -8,
          filter: 'blur(4px)',
          opacity: 0,
          duration: 0.40,
          ease: 'power3.inOut',
        }, 0.42);
      }
      if (glyphH) {
        tl.to(glyphH, {
          y: 12,
          x: -12,
          scaleX: 0.42,
          scaleY: 1.12,
          skewX: 8,
          filter: 'blur(4px)',
          opacity: 0,
          duration: 0.40,
          ease: 'power3.inOut',
        }, 0.46);
      }
      if (glyphC) {
        tl.to(glyphC, {
          y: 4,
          x: 6,
          scale: 0.78,
          rotation: -12,
          filter: 'blur(4.5px)',
          opacity: 0,
          duration: 0.38,
          ease: 'power3.inOut',
        }, 0.54);
      }
      if (glyphE) {
        tl.to(glyphE, {
          y: 6,
          x: -20,
          scaleX: 0.48,
          scaleY: 0.88,
          filter: 'blur(4.5px)',
          opacity: 0,
          duration: 0.38,
          ease: 'power3.inOut',
        }, 0.58);
      }

      tl.to(glyphAGroup, {
        x: AI_SLIDE_DELTAS.deltaA,
        duration: 0.60,
        ease: 'power3.inOut',
        force3D: true,
      }, 0.56);

      tl.to(glyphIGroup, {
        x: AI_SLIDE_DELTAS.deltaI,
        duration: 0.60,
        ease: 'power3.inOut',
        force3D: true,
      }, 0.56);

      // Act 3 (1.28s -> 2.08s): Dual-layer optical liquid morph 'ai' -> 'AI'
      tl.add(() => {
        sounds.play('chime');
      }, 1.28);

      tl.to(glyphAGroup, {
        x: AI_FINAL_DELTAS.deltaA,
        duration: 0.80,
        ease: 'power3.inOut',
        force3D: true,
      }, 1.28);

      tl.to(glyphA, {
        morphSVG: {
          shape: AI_LOCAL_PATHS.A,
          type: 'linear',
          shapeIndex: [0, 0],
          map: 'size',
        },
        duration: 0.76,
        ease: 'power3.inOut',
      }, 1.28);

      tl.to(glyphA, {
        filter: 'blur(3.5px)',
        opacity: 0,
        duration: 0.46,
        ease: 'power2.inOut',
      }, 1.42);

      tl.to(glyphACrisp, {
        opacity: 1,
        scaleX: 1,
        scaleY: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.66,
        ease: 'power3.out',
      }, 1.38);

      tl.set(glyphACrisp, { filter: 'none' }, 2.05);

      tl.to(glyphIGroup, {
        x: AI_FINAL_DELTAS.deltaI,
        duration: 0.80,
        ease: 'power3.inOut',
        force3D: true,
      }, 1.28);

      tl.to(glyphIStem, {
        morphSVG: {
          shape: AI_LOCAL_PATHS.iStem,
          type: 'linear',
          shapeIndex: 0,
        },
        duration: 0.78,
        ease: 'power3.inOut',
      }, 1.28);

      tl.to(glyphIDot, {
        morphSVG: {
          shape: AI_LOCAL_PATHS.iDotCap,
          type: 'linear',
          shapeIndex: 0,
        },
        duration: 0.54,
        ease: 'power3.inOut',
      }, 1.28);

      tl.to(glyphIDot, {
        opacity: 0,
        duration: 0.20,
        ease: 'power2.out',
      }, 1.72);

      tl.to(scaleWrapEl, {
        scale: 1.32,
        duration: 0.80,
        ease: 'power3.inOut',
        force3D: true,
      }, 1.28);

      // Act 3.5 (1.98s -> 2.52s): Diagonal specular glass glint sweep inside 'AI'
      if (sheenLayer && sheenBar) {
        tl.set(sheenLayer, { opacity: 1 }, 1.98);
        tl.fromTo(
          sheenBar,
          { x: -100 },
          {
            x: 340,
            duration: 0.54,
            ease: 'power2.inOut',
          },
          1.98
        );
        tl.set(sheenLayer, { opacity: 0 }, 2.52);
      }

      // Act 4 (2.46s -> 3.28s): Pixel-exact flight onto #hero-ai-target (zero Hero remount!)
      tl.add(() => {
        ctx.add(() => {
          setCanSkip(false);
          startGlideOnce();

          const targetEl = document.getElementById('hero-ai-target');
          if (!targetEl) {
            gsap.to([backdropEl, stageEl], {
              opacity: 0,
              duration: 0.45,
              ease: 'power2.inOut',
              onComplete: triggerFinish,
            });
            return;
          }

          const aRect = glyphACrisp.getBoundingClientRect();
          const iRect = glyphIStem.getBoundingClientRect();
          const stageRect = stageEl.getBoundingClientRect();

          const curLeft = Math.min(aRect.left, iRect.left);
          const curTop = Math.min(aRect.top, iRect.top);
          const curRight = Math.max(aRect.right, iRect.right);
          const curBottom = Math.max(aRect.bottom, iRect.bottom);
          const curHeight = curBottom - curTop;
          const curCx = (curLeft + curRight) / 2;
          const curCy = (curTop + curBottom) / 2;

          const stageCx = stageRect.left + stageRect.width / 2;
          const stageCy = stageRect.top + stageRect.height / 2;

          const tr = targetEl.getBoundingClientRect();
          const cs = window.getComputedStyle(targetEl);
          const targetFontSize = parseFloat(cs.fontSize) || 24;
          const targetCapHeight =
            targetFontSize * (AI_CAP_METRICS.capHeight / AI_CAP_METRICS.fontSize);

          const targetScale = curHeight > 0 ? targetCapHeight / curHeight : 0.25;
          const targetCx = tr.left + tr.width / 2;
          const targetCy = tr.top + tr.height / 2;

          const tx = targetCx - stageCx - targetScale * (curCx - stageCx);
          const ty = targetCy - stageCy - targetScale * (curCy - stageCy);
          const targetColor = cs.color || '#1d1d1f';

          const act4Tl = gsap.timeline({ onComplete: triggerFinish });

          act4Tl.to(backdropEl, {
            opacity: 0,
            duration: 0.68,
            ease: 'power2.inOut',
          }, 0);

          act4Tl.to(stageEl, {
            x: tx,
            y: ty,
            scale: targetScale,
            color: targetColor,
            duration: 0.78,
            ease: 'power4.inOut',
            force3D: true,
          }, 0);

          act4Tl.to(targetEl, {
            opacity: 1,
            duration: 0.14,
            ease: 'power1.out',
          }, 0.62);

          act4Tl.to(stageEl, {
            opacity: 0,
            duration: 0.12,
            ease: 'power1.out',
          }, 0.70);
        });
      }, 2.46);
    }, rootRef);

    ctxRef.current = ctx;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      ctx.revert();
      const targetEl = document.getElementById('hero-ai-target');
      if (targetEl) {
        targetEl.style.opacity = '';
      }
      document.body.style.overflow = prevOverflowRef.current;
    };
  }, [handleSkip, startGlideOnce, triggerFinish]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden select-none pointer-events-auto"
    >
      <div
        id="splash-backdrop"
        className="absolute inset-0 bg-[#ffffff]"
      />

      <div
        id="splash-stage"
        className="relative z-10 flex items-center justify-center text-[#1d1d1f] will-change-transform"
        style={{ transformOrigin: 'center center' }}
      >
        <div
          id="splash-scale-wrap"
          className="flex items-center justify-center will-change-transform"
          style={{ transformOrigin: 'center center' }}
        >
          <svg
            viewBox={VIEWBOX}
            className="w-[min(340px,82vw)] h-auto overflow-visible block"
            fill="currentColor"
            role="img"
            aria-label="archie to AI"
          >
            <defs>
              <linearGradient id="splash-sheen-grad" x1="0%" y1="0%" x2="100%" y2="28%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="35%" stopColor="#ffffff" stopOpacity="0.18" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.72" />
                <stop offset="65%" stopColor="#ffffff" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>

              <mask id="splash-ai-sheen-mask">
                <path d={AI_TARGET_PATHS.A} fill="#ffffff" fillRule="evenodd" />
                <path d={AI_TARGET_PATHS.I} fill="#ffffff" />
              </mask>
            </defs>

            {/* Dual-Layer Optical Liquid a -> A */}
            <g id="glyph-a-group">
              <path
                id="glyph-a"
                d={ARCHIE_GLYPHS.a}
                fillRule="evenodd"
              />
              <path
                id="glyph-A-crisp"
                d={AI_LOCAL_PATHS.A}
                fillRule="evenodd"
                style={{ opacity: 0 }}
              />
            </g>

            {/* Dissolving Middle & Trailing Letters */}
            <path id="glyph-r" className="glyph-dissolve" d={ARCHIE_GLYPHS.r} />
            <path id="glyph-c" className="glyph-dissolve" d={ARCHIE_GLYPHS.c} />
            <path id="glyph-h" className="glyph-dissolve" d={ARCHIE_GLYPHS.h} fillRule="evenodd" />

            {/* Liquid Centered i -> I */}
            <g id="glyph-i-group">
              <path id="glyph-i-stem" d={ARCHIE_GLYPHS.iStem} />
              <path id="glyph-i-dot" d={ARCHIE_GLYPHS.iDot} />
            </g>

            <path id="glyph-e" className="glyph-dissolve" d={ARCHIE_GLYPHS.e} fillRule="evenodd" />

            {/* Masked Diagonal Specular Sheen Strictly Inside Final 'AI' */}
            <g id="splash-sheen-layer" mask="url(#splash-ai-sheen-mask)" style={{ opacity: 0 }}>
              <rect
                id="splash-sheen-bar"
                x="-110"
                y="-20"
                width="110"
                height="150"
                fill="url(#splash-sheen-grad)"
                transform="skewX(-22)"
              />
            </g>
          </svg>
        </div>
      </div>

      {canSkip && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed bottom-7 right-7 z-30 rounded-full border border-black/10 bg-white/80 px-3.5 py-1.5 text-[12px] font-medium tracking-[-0.01em] text-[#1d1d1f]/55 backdrop-blur-md transition-colors hover:border-black/20 hover:text-[#1d1d1f] focus:outline-none"
        >
          skip
        </button>
      )}
    </div>
  );
}
