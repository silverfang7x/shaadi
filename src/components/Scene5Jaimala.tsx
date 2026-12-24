import { useRef } from 'react';
import { CONTENT } from '../content';
import { DEFAULT_SCRUB, gsap, prefersReducedMotion, useGSAP } from '../motion/gsapSetup';
import { LineReveal } from '../motion/primitives';

/**
 * S5 — Jaimala featuring the painted marble garden arch & real
 * hand-painted rose & jasmine Jaimala garland cutout (b1-jaimala.webp).
 */
export function Scene5Jaimala() {
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !trackRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: trackRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: DEFAULT_SCRUB,
        },
      });

      tl.fromTo(
        '.s5-jaimala-wrap',
        { y: -24, scale: 0.94, opacity: 0.6 },
        { y: 0, scale: 1, opacity: 1, ease: 'power2.out', duration: 0.4 },
        0,
      );

      // Invitation text becomes solid #1F4A48 and fully visible within 1 second of appearing
      gsap.fromTo(
        '.s5-copy-wrap',
        { opacity: 0.25, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.s5-copy-wrap',
            start: 'top 92%',
            toggleActions: 'play none none none',
          },
        },
      );
    },
    { scope: trackRef },
  );

  return (
    <div ref={trackRef} className="s5-track" aria-label="Jaimala and Invitation">
      <section className="s5-sticky">
        <img
          src="/assets/scenes/s4-s5-arch-garden.webp"
          alt=""
          className="painted-scene-bg painted-scene-bg--bottom"
          loading="lazy"
        />
        <div className="text-calm-veil" aria-hidden="true" />
        <div
          className="scene-mist-top"
          style={{ background: 'linear-gradient(180deg, #f3e0b6 0%, transparent 100%)' }}
          aria-hidden="true"
        />

        {/* Decorative flower-laden branches holding two garlands — clipped, behind text, ignore taps */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
            zIndex: 1,
          }}
          aria-hidden="true"
        >
          <img
            src="/art/floral-branch.webp"
            alt=""
            loading="lazy"
            style={{
              position: 'absolute',
              top: '1%',
              left: '-4px',
              width: '52%',
              maxWidth: '220px',
              height: 'auto',
              zIndex: 2,
            }}
          />
          <img
            src="/assets/cutouts/b1-jaimala.webp"
            alt=""
            loading="lazy"
            style={{
              position: 'absolute',
              top: '10%',
              left: '16%',
              width: '86px',
              height: 'auto',
              zIndex: 1,
            }}
          />
          <img
            src="/art/floral-branch.webp"
            alt=""
            loading="lazy"
            style={{
              position: 'absolute',
              top: '1%',
              right: '-4px',
              width: '52%',
              maxWidth: '220px',
              height: 'auto',
              transform: 'scaleX(-1)',
              zIndex: 2,
            }}
          />
          <img
            src="/assets/cutouts/b1-jaimala.webp"
            alt=""
            loading="lazy"
            style={{
              position: 'absolute',
              top: '10%',
              right: '16%',
              width: '86px',
              height: 'auto',
              zIndex: 1,
            }}
          />
        </div>

        <div className="s5-jaimala-wrap s5-kalash-trio" aria-hidden="true">
          <img
            src="/art/brass-diya.webp"
            alt=""
            className="s5-lamp-img"
            loading="lazy"
          />
          <img
            src="/art/mangal-kalash.webp"
            alt=""
            className="s5-kalash-img"
            loading="lazy"
          />
          <img
            src="/art/brass-diya.webp"
            alt=""
            className="s5-lamp-img s5-lamp-img--right"
            loading="lazy"
          />
        </div>

        <div className="s5-copy-wrap">
          <LineReveal type="lines" className="s5-invitation-text">
            {CONTENT.invitation}
          </LineReveal>
        </div>
      </section>
    </div>
  );
}
