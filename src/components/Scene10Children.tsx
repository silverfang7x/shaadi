import { useEffect, useRef } from 'react';
import { CONTENT } from '../content';
import { EASE_SETTLE, gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../motion/gsapSetup';

/**
 * S10 — Children's Wish (compact natural flow, no pinning or extra scroll height):
 * Rhyme appears within 1 second; painted baby elephant & kites sit cleanly below,
 * clear of all text. Calls ScrollTrigger.refresh() on mount.
 */
export function Scene10Children() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(id);
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;

      gsap.fromTo(
        '.s10-rhyme-line',
        { opacity: 0.25, y: 8 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.09,
          duration: 0.55,
          ease: EASE_SETTLE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        },
      );

      gsap.fromTo(
        '.s10-painted-elephant',
        { y: 14, opacity: 0.45 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: EASE_SETTLE,
          scrollTrigger: {
            trigger: '.s10-painted-elephant',
            start: 'top 92%',
            toggleActions: 'play none none none',
          },
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="s10-track s10-compact tone-dark" aria-label="Children's Wish">
      <img
        src="/assets/scenes/s9-s10-pavilion.webp"
        alt=""
        className="painted-scene-bg"
        loading="lazy"
      />
      <div
        className="scene-mist-top"
        style={{ background: 'linear-gradient(180deg, #102e33 0%, transparent 100%)' }}
        aria-hidden="true"
      />

      {/* Chamfered octagonal taq niche framing the rhyme */}
      <div className="s10-niche">
        <p className="s10-heading">{CONTENT.childrensWish.heading}</p>
        <p className="s10-names">{CONTENT.childrensWish.names}</p>

        <div className="s10-rhyme">
          {CONTENT.childrensWish.lines.map((line, i) => (
            <p key={line} className={`s10-rhyme-line s10-rhyme-line--${i}`}>
              {line}
            </p>
          ))}
        </div>
      </div>

      {/* Painted baby elephant with two kites placed cleanly below, clear of the text */}
      <img
        src="/art/baby-elephant-kites.webp"
        alt="Playful baby elephant with two kites"
        className="s10-painted-elephant s10-elephant-below"
        loading="lazy"
      />
    </section>
  );
}
