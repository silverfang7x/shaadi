import { useRef } from 'react';
import { CONTENT } from '../content';
import { EASE_SETTLE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsapSetup';

/**
 * S4 — Bride & Groom as two stacked 9:16 painted marble garden arches.
 * Full verbatim family lines from PROJECT.md inside each arch's plain sky safe box.
 * No extra moving swans (painted swans inside the plate stay serene).
 */
export function Scene4Couple() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!rootRef.current || prefersReducedMotion()) return;

      const panels = rootRef.current.querySelectorAll('.s4-arch-plate');
      panels.forEach((panel) => {
        const lines = panel.querySelectorAll('.s4-reveal-line');
        gsap.fromTo(
          lines,
          { opacity: 0.25, y: 10 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            duration: 0.8,
            ease: EASE_SETTLE,
            scrollTrigger: {
              trigger: panel,
              start: 'top 78%',
              toggleActions: 'play none none none',
            },
          },
        );
      });
    },
    { scope: rootRef },
  );

  const formatLine = (line: string) =>
    line
      .replace(/^Granddaughter\b/, 'Grand Daughter')
      .replace(/^Grandson\b/, 'Grand Son');

  return (
    <div ref={rootRef} className="s4-arches-wrap" aria-label="Bride and Groom">
      {/* Arch 1: Bride */}
      <section className="s4-arch-plate plate-9-16" aria-label="Bride">
        <img
          src="/assets/scenes/s4-s5-arch-garden.webp"
          alt=""
          className="plate-img"
          loading="lazy"
        />
        <div className="s4-safe-box">
          <p className="s4-role s4-reveal-line">{CONTENT.bride.label}</p>
          <h2 className="s4-name s4-reveal-line">{CONTENT.bride.name}</h2>
          {CONTENT.bride.lineage.map((line, i) => (
            <p
              key={line}
              className={`s4-line s4-reveal-line ${i === 1 ? 's4-line--spaced' : ''}`}
            >
              {formatLine(line)}
            </p>
          ))}
          <p className="s4-residence s4-reveal-line">{CONTENT.bride.residence}</p>
        </div>
      </section>

      {/* Arch 2: Groom */}
      <section className="s4-arch-plate plate-9-16" aria-label="Groom">
        <img
          src="/assets/scenes/s4-s5-arch-garden.webp"
          alt=""
          className="plate-img"
          loading="lazy"
        />
        <div className="s4-safe-box">
          <p className="s4-role s4-reveal-line">{CONTENT.groom.label}</p>
          <h2 className="s4-name s4-reveal-line">{CONTENT.groom.name}</h2>
          {CONTENT.groom.lineage.map((line, i) => (
            <p
              key={line}
              className={`s4-line s4-reveal-line ${i === 1 ? 's4-line--spaced' : ''}`}
            >
              {formatLine(line)}
            </p>
          ))}
          <p className="s4-residence s4-reveal-line">{CONTENT.groom.residence}</p>
        </div>
      </section>

      {/* Invitation sentence moved directly below the groom's details with painted kalash */}
      <section className="s4-invitation-strip" aria-label="Wedding Invitation">
        <img
          src="/art/mangal-kalash.webp"
          alt=""
          className="s4-invitation-kalash"
          loading="lazy"
          aria-hidden="true"
        />
        <p className="s4-invitation-copy">{CONTENT.invitation}</p>
      </section>
    </div>
  );
}
