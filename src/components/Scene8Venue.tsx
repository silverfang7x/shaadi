import { useRef, useState } from 'react';
import { CONTENT } from '../content';
import { LineReveal } from '../motion/primitives';

const MAP_EMBED_URL = 'https://maps.google.com/maps?q=Taj+Khema,+Tajganj,+Agra&output=embed';
const MAP_OPEN_URL = 'https://www.google.com/maps/search/?api=1&query=Taj+Khema+Tajganj+Agra';

/**
 * S8 — Seamless daytime Venue section:
 * Sunlit Taj Mahal plate -> "Taj Khema" & address on warm ivory ->
 * live Google Map inside a carved arch frame (tap to unlock scroll).
 */
export function Scene8Venue() {
  const sectionRef = useRef<HTMLElement>(null);
  const [exploring, setExploring] = useState(false);

  return (
    <section ref={sectionRef} className="s8-scene" aria-label="Venue">
      {/* Bright daytime Taj Mahal plate */}
      <div className="s8-plate plate-9-16">
        <img
          src="/art/day-taj-pond.webp"
          alt="Sunlit Taj Mahal reflected in a turquoise lotus pond"
          className="plate-img"
          loading="lazy"
        />
        <div className="s8-bottom-ivory-fade" aria-hidden="true" />
      </div>

      {/* Taj Khema, address, carved-arch mini map & Maps button on seamless ivory */}
      <div className="s8-ivory-body">
        <p className="s8-eyebrow">{CONTENT.venue.heading}</p>
        <h2 className="s8-venue-name">{CONTENT.venue.name}</h2>
        <LineReveal type="lines" className="s8-address">
          {CONTENT.venue.address}
        </LineReveal>

        <div className="s8-map-arch-frame">
          <div className="s8-map-arch-inner">
            <iframe
              src={MAP_EMBED_URL}
              title="Taj Khema location map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="s8-map-iframe"
              style={{ pointerEvents: exploring ? 'auto' : 'none' }}
            />
            {!exploring && (
              <button
                type="button"
                className="s8-explore-cover"
                onClick={() => setExploring(true)}
              >
                <span>Tap to explore map</span>
              </button>
            )}
          </div>
        </div>

        <a
          className="s8-maps-btn"
          href={MAP_OPEN_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open in Google Maps
        </a>
      </div>
    </section>
  );
}
