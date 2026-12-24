import { useRef } from 'react';
import { DEFAULT_SCRUB, gsap, prefersReducedMotion, useGSAP } from '../motion/gsapSetup';

/**
 * S2 — Invocation V2 inside the carved marble jharokha arch
 * with hanging canopy above and lotus band below on warm ivory.
 */
export function Scene2Invocation() {
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !trackRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: trackRef.current,
          start: 'top 82%',
          end: 'bottom 35%',
          scrub: DEFAULT_SCRUB,
        },
      });

      tl.fromTo(
        '.s2-painted-bg',
        { scale: 1.05 },
        { scale: 1, ease: 'none', duration: 1 },
        0,
      )
        .fromTo(
          '.s2-verse-line--1',
          { opacity: 0.35, y: 6 },
          { opacity: 1, y: 0, ease: 'power2.out', duration: 0.18 },
          0.1,
        )
        .fromTo(
          '.s2-verse-line--2',
          { opacity: 0.35, y: 6 },
          { opacity: 1, y: 0, ease: 'power2.out', duration: 0.18 },
          0.24,
        )
        .fromTo(
          '.s2-lotus-band',
          { y: 18 },
          { y: -14, ease: 'none', duration: 1 },
          0,
        );
    },
    { scope: trackRef },
  );

  return (
    <div ref={trackRef} className="s2-track" aria-label="Sanskrit Invocation">
      <section className="s2-sticky">
        <div className="s2-canopy-wrap" aria-hidden="true">
          <img
            src="/art/hanging-canopy.webp"
            alt=""
            className="s2-canopy-img art-canopy-sway"
          />
        </div>

        <div className="s2-arch-frame">
          <img
            src="/art/jharokha-arch.webp"
            alt=""
            className="s2-arch-img s2-painted-bg"
            aria-hidden="true"
          />
          <div className="s2-verses">
            <img
              src="/art/ganesha-motif.webp"
              alt=""
              className="s2-ganesha"
              loading="lazy"
              aria-hidden="true"
            />
            <div className="s2-verse-row">
              <p className="s2-verse-line s2-verse-line--1">
                मंगलम् भगवान विष्णुः
                <br />
                मंगलम् गरुडध्वजः।
              </p>
            </div>
            <div className="s2-verse-row">
              <p className="s2-verse-line s2-verse-line--2">
                मंगलम् पुण्डरीकाक्षः
                <br />
                मंगलाय तनो हरिः॥
              </p>
            </div>
          </div>

          {/* Painted row of lit brass diyas with lotuses at the base of the arch */}
          <div className="s2-diyas-base" aria-hidden="true">
            <img
              src="/art/diyas-lotus-row.webp"
              alt=""
              className="s2-diyas-row-img s2-flame-flicker"
              loading="lazy"
            />
          </div>
        </div>

        <div className="s2-lotus-wrap" aria-hidden="true">
          <img
            src="/art/floral-band.webp"
            alt=""
            className="s2-lotus-band"
          />
        </div>
      </section>
    </div>
  );
}
