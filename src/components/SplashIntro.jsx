import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { sounds } from '../utils/audio';
import {
  AI_CAP_METRICS,
  AI_DOT_MERGE,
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
      const glyphA = rootRef.current?.querySelector('#glyph-a');
      const glyphIGroup = rootRef.current?.querySelector('#glyph-i-group');
      const glyphIStem = rootRef.current?.querySelector('#glyph-i-stem');
      const glyphIDot = rootRef.current?.querySelector('#glyph-i-dot');
      const dissolveGlyphs = rootRef.current?.querySelectorAll('.glyph-dissolve');

      if (!stageEl || !scaleWrapEl || !backdropEl || !glyphA || !glyphIGroup || !glyphIStem || !glyphIDot) {
        startGlideOnce();
        triggerFinish();
        return;
      }

      gsap.set(stageEl, { opacity: 0, scale: 0.985, transformOrigin: 'center center' });
      gsap.set(scaleWrapEl, { scale: 1, transformOrigin: 'center center' });
      gsap.set(glyphA, { transformOrigin: 'center center' });
      gsap.set(glyphIGroup, { transformOrigin: 'center center' });
      gsap.set(glyphIStem, { transformOrigin: 'center center' });
      gsap.set(glyphIDot, { transformOrigin: '50% 50%' });
      if (dissolveGlyphs?.length) {
        gsap.set(dissolveGlyphs, { transformOrigin: 'center center' });
      }

      const tl = gsap.timeline();

      // Act 1 (0.00s -> 0.44s): Quiet, clean wordmark entrance
      tl.to(stageEl, {
        opacity: 1,
        scale: 1,
        duration: 0.44,
        ease: 'power2.out',
      }, 0);

      // Act 2 (0.46s -> 1.06s): Erase 'r c h e' upward and center 'ai'
      tl.add(() => {
        sounds.play('tick');
      }, 0.46);

      if (dissolveGlyphs?.length) {
        tl.to(dissolveGlyphs, {
          opacity: 0,
          y: -16,
          scale: 0.92,
          duration: 0.28,
          stagger: 0.025,
          ease: 'power3.inOut',
        }, 0.46);
      }

      tl.to(glyphA, {
        x: AI_SLIDE_DELTAS.deltaA,
        duration: 0.46,
        ease: 'expo.inOut',
      }, 0.60);

      tl.to(glyphIGroup, {
        x: AI_SLIDE_DELTAS.deltaI,
        duration: 0.46,
        ease: 'expo.inOut',
      }, 0.60);

      // Act 3 (1.06s -> 1.88s): Continuous vector morph 'ai' -> 'AI' with synchronized scale-up
      tl.add(() => {
        sounds.play('chime');
      }, 1.06);

      tl.to(glyphA, {
        morphSVG: {
          shape: AI_TARGET_PATHS.A,
          type: 'rotational',
          shapeIndex: 'auto',
        },
        x: 0,
        duration: 0.82,
        ease: 'expo.inOut',
      }, 1.06);

      tl.to(glyphIGroup, {
        x: 0,
        duration: 0.82,
        ease: 'expo.inOut',
      }, 1.06);

      tl.to(glyphIStem, {
        morphSVG: {
          shape: AI_TARGET_PATHS.I,
          type: 'linear',
        },
        duration: 0.82,
        ease: 'expo.inOut',
      }, 1.06);

      tl.to(glyphIDot, {
        x: AI_DOT_MERGE.dx,
        y: AI_DOT_MERGE.dy,
        scaleY: 1.45,
        opacity: 0,
        duration: 0.48,
        ease: 'power3.inOut',
      }, 1.06);

      tl.to(scaleWrapEl, {
        scale: 1.34,
        duration: 0.82,
        ease: 'expo.inOut',
      }, 1.06);

      // Act 4 (1.92s -> 2.80s): Pixel-exact flight onto #hero-ai-target & clean cross-handoff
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

          const aRect = glyphA.getBoundingClientRect();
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
            duration: 0.66,
            ease: 'power2.inOut',
          }, 0);

          act4Tl.to(stageEl, {
            x: tx,
            y: ty,
            scale: targetScale,
            color: targetColor,
            duration: 0.76,
            ease: 'expo.inOut',
          }, 0);

          act4Tl.to(targetEl, {
            opacity: 1,
            duration: 0.14,
            ease: 'power1.out',
          }, 0.68);

          act4Tl.to(stageEl, {
            opacity: 0,
            duration: 0.14,
            ease: 'power1.out',
          }, 0.74);
        });
      }, 1.92);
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
            <path
              id="glyph-a"
              d={ARCHIE_GLYPHS.a}
              fillRule="evenodd"
            />
            <path id="glyph-r" className="glyph-dissolve" d={ARCHIE_GLYPHS.r} />
            <path id="glyph-c" className="glyph-dissolve" d={ARCHIE_GLYPHS.c} />
            <path id="glyph-h" className="glyph-dissolve" d={ARCHIE_GLYPHS.h} fillRule="evenodd" />

            <g id="glyph-i-group">
              <path id="glyph-i-stem" d={ARCHIE_GLYPHS.iStem} />
              <path id="glyph-i-dot" d={ARCHIE_GLYPHS.iDot} />
            </g>

            <path id="glyph-e" className="glyph-dissolve" d={ARCHIE_GLYPHS.e} fillRule="evenodd" />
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
