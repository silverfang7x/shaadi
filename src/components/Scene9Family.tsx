import { useRef } from 'react';
import { CONTENT } from '../content';
import { EASE_SETTLE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsapSetup';
import { LineReveal } from '../motion/primitives';

function JasmineBud() {
  return (
    <svg className="s9-jasmine-bud" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <g transform="translate(9 9)" stroke="#A8843F" strokeWidth="0.7">
        <path d="M0 -6.5 C2.2 -3.4, 2.2 -1, 0 0 C-2.2 -1, -2.2 -3.4, 0 -6.5 Z" fill="#F7F2E7" fillOpacity="0.92" />
        <path d="M-6 -2 C-3.2 -2.4, -1.2 -1.2, 0 0 C-1.6 1, -4.4 0.8, -6 -2 Z" fill="#F7F2E7" fillOpacity="0.82" />
        <path d="M6 -2 C3.2 -2.4, 1.2 -1.2, 0 0 C1.6 1, 4.4 0.8, 6 -2 Z" fill="#F7F2E7" fillOpacity="0.82" />
        <path d="M-4 4.5 C-3 1.8, -1.4 0.5, 0 0 C0.2 1.8, -1.4 4, -4 4.5 Z" fill="#A9C4BC" fillOpacity="0.72" />
        <path d="M4 4.5 C3 1.8, 1.4 0.5, 0 0 C-0.2 1.8, 1.4 4, 4 4.5 Z" fill="#A9C4BC" fillOpacity="0.72" />
        <circle r="1.3" fill="#A8843F" stroke="none" />
      </g>
    </svg>
  );
}

/**
 * S9 — Family (Moonlight sky #102E33, crisp marble #F7F2E7 text, NO boxes):
 * Two carved pillars at edges; couples appear one by one with opening jasmine buds.
 */
export function Scene9Family() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !sectionRef.current) return;

      const items = sectionRef.current.querySelectorAll('.s9-host-row');
      items.forEach((row, i) => {
        const bud = row.querySelector('.s9-jasmine-bud');
        gsap.fromTo(
          row,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            delay: i * 0.06,
            ease: EASE_SETTLE,
            scrollTrigger: {
              trigger: row,
              start: 'top 92%',
              toggleActions: 'play none none none',
            },
          },
        );
        if (bud) {
          gsap.fromTo(
            bud,
            { scale: 0.25, opacity: 0, rotate: -18 },
            {
              scale: 1,
              opacity: 1,
              rotate: 0,
              duration: 0.85,
              delay: i * 0.06 + 0.14,
              ease: EASE_SETTLE,
              scrollTrigger: {
                trigger: row,
                start: 'top 92%',
                toggleActions: 'play none none none',
              },
            },
          );
        }
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="s9-scene plate-9-16"
      aria-label="Families welcoming you"
    >
      <img
        src="/art/day-pavilion-arch.webp"
        alt=""
        className="plate-img"
        loading="lazy"
      />

      {/* Arch-shaped ivory panel (80% opacity) with thin gold double border & corner flower clusters */}
      <div className="s9-safe-box">
        <div className="s9-ivory-panel">
          <img src="/art/lotus-cutout.webp" alt="" className="s9-corner s9-corner--tl" loading="lazy" aria-hidden="true" />
          <img src="/art/lotus-cutout.webp" alt="" className="s9-corner s9-corner--tr" loading="lazy" aria-hidden="true" />
          <img src="/art/lotus-cutout.webp" alt="" className="s9-corner s9-corner--bl" loading="lazy" aria-hidden="true" />
          <img src="/art/lotus-cutout.webp" alt="" className="s9-corner s9-corner--br" loading="lazy" aria-hidden="true" />

          <p className="s9-heading">{CONTENT.welcome.heading}</p>
          <span className="s9-heading-rule" aria-hidden="true" />

          <ul className="s9-hosts">
            {CONTENT.welcome.hosts.map((host) => (
              <li key={host} className="s9-host-row">
                <JasmineBud />
                <span className="s9-host-name">{host}</span>
              </li>
            ))}
          </ul>

          <div className="s9-divider" aria-hidden="true">
            <span className="s9-div-line" />
            <span className="s9-div-gem" />
            <span className="s9-div-line" />
          </div>

          <p className="s9-heading">{CONTENT.awaiting.heading}</p>
          <span className="s9-heading-rule" aria-hidden="true" />
          <LineReveal type="lines" className="s9-awaiting">
            {CONTENT.awaiting.text}
          </LineReveal>
        </div>
      </div>
    </section>
  );
}
