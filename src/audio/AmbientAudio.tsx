import { useCallback, useEffect, useRef, useState } from 'react';

const TARGET_GAIN = 0.35;
const FADE_SECONDS = 3.0;

/**
 * Web Audio controller for /audio/theme.mp3.
 * - Starts synchronously inside the user tap handler (NO await before play/resume).
 * - Fades in over 3s via GainNode to 0.35 (iOS ignores audio.volume).
 * - Pauses automatically on tab hide, resumes on return.
 * - Fails silently if /audio/theme.mp3 is absent or blocked.
 */
export function useAmbientAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const startedRef = useRef(false);
  const userMutedRef = useRef(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const audio = new Audio('/audio/theme.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';
    audioRef.current = audio;

    const onError = () => {
      setAvailable(false);
    };
    audio.addEventListener('error', onError);

    const onVisibility = () => {
      if (!startedRef.current || userMutedRef.current) return;
      const el = audioRef.current;
      const ctx = ctxRef.current;
      if (!el) return;
      if (document.hidden) {
        el.pause();
        setIsPlaying(false);
      } else {
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        el.play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      audio.removeEventListener('error', onError);
      document.removeEventListener('visibilitychange', onVisibility);
      audio.pause();
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  // MUST be called synchronously inside a tap/click handler — NO await before play/resume
  const startFromTap = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !available) return;

    try {
      if (!ctxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaElementSource(audio);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, ctx.currentTime);
          source.connect(gain);
          gain.connect(ctx.destination);
          ctxRef.current = ctx;
          gainRef.current = gain;
        }
      }

      const ctx = ctxRef.current;
      const gain = gainRef.current;

      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const playPromise = audio.play();
      startedRef.current = true;
      userMutedRef.current = false;
      setIsMuted(false);

      if (ctx && gain) {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(TARGET_GAIN, now + FADE_SECONDS);
      }

      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => {
            setIsPlaying(false);
          });
      }
    } catch {
      // Carry on silently if Web Audio fails or file missing
      setIsPlaying(false);
    }
  }, [available]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    const ctx = ctxRef.current;
    const gain = gainRef.current;
    if (!audio) return;

    const nextMuted = !userMutedRef.current;
    userMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (nextMuted) {
      if (ctx && gain) {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }
      window.setTimeout(() => {
        if (userMutedRef.current) {
          audio.pause();
          setIsPlaying(false);
        }
      }, 360);
    } else {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const p = audio.play();
      if (ctx && gain) {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(TARGET_GAIN, now + 0.8);
      }
      if (p && typeof p.then === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }
  }, []);

  const setVolume = useCallback((target: number, seconds = 1.4) => {
    const ctx = ctxRef.current;
    const gain = gainRef.current;
    if (!ctx || !gain || !startedRef.current || userMutedRef.current) return;
    const clamped = Math.max(0.0001, Math.min(0.6, target));
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(clamped, now + seconds);
  }, []);

  return { startFromTap, toggleMute, setVolume, isMuted, isPlaying, available };
}

/**
 * Round antique-brass mute button with subtle animated sound-wave lines.
 * Positioned top-right inside mobile safe-area insets.
 */
export function AudioMuteButton({
  isMuted,
  isPlaying,
  visible,
  onToggle,
}: {
  isMuted: boolean;
  isPlaying: boolean;
  visible: boolean;
  onToggle: () => void;
}) {
  if (!visible) return null;

  return (
    <button
      type="button"
      className={`brass-mute-btn ${isPlaying && !isMuted ? 'is-active' : ''}`}
      onClick={onToggle}
      aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
      title={isMuted ? 'Unmute music' : 'Mute music'}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <line className="wave-bar wave-bar--1" x1="6" y1="10" x2="6" y2="14" />
        <line className="wave-bar wave-bar--2" x1="10" y1="7" x2="10" y2="17" />
        <line className="wave-bar wave-bar--3" x1="14" y1="9" x2="14" y2="15" />
        <line className="wave-bar wave-bar--4" x1="18" y1="11" x2="18" y2="13" />
        {isMuted && <line className="mute-slash" x1="4" y1="4" x2="20" y2="20" />}
      </svg>
    </button>
  );
}
