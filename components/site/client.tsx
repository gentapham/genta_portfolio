'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Page-wide progressive enhancements, mounted once:
 *  - scroll reveal for `.reveal`
 *  - pointer spotlight on `.hud-frame` cards
 *  - highlights the nav link of the section currently in view
 */
export function Effects() {
  useEffect(() => {
    // ---- scroll reveal ----
    const targets = document.querySelectorAll<HTMLElement>('.reveal');
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            reveal.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    targets.forEach((el) => reveal.observe(el));

    // ---- spotlight ----
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const frame = (event.target as HTMLElement).closest?.<HTMLElement>('.hud-frame');
      if (!frame) return;
      const rect = frame.getBoundingClientRect();
      frame.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      frame.style.setProperty('--my', `${event.clientY - rect.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });

    // ---- scroll spy ----
    const links = document.querySelectorAll<HTMLAnchorElement>('[data-nav]');
    const sections = document.querySelectorAll<HTMLElement>('main section[id]');
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          links.forEach((link) => {
            const active = link.dataset.nav === entry.target.id;
            link.classList.toggle('text-accent', active);
            if (active) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
          });
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((section) => spy.observe(section));

    return () => {
      reveal.disconnect();
      spy.disconnect();
      document.removeEventListener('pointermove', onMove);
    };
  }, []);

  return null;
}

/** True when the visitor switched effects off with the header button. */
function motionOff(): boolean {
  return document.documentElement.classList.contains('no-motion');
}

export function MotionToggle({ label }: { label: string }) {
  const toggle = () => {
    const off = document.documentElement.classList.toggle('no-motion');
    try {
      localStorage.setItem('genta.motion', off ? 'off' : 'on');
    } catch {
      /* storage may be blocked; the toggle still works for this visit */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      data-sfx="toggle"
      aria-label={label}
      title={label}
      className="inline-flex size-9 cursor-pointer items-center justify-center text-muted transition hover:bg-accent/10 hover:text-accent"
    >
      {/* sparkles; struck through while effects are off */}
      <svg className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z" />
        <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
        <path className="motion-off-mark" d="M3 3l18 18" />
      </svg>
    </button>
  );
}

export function ThemeToggle({ label }: { label: string }) {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.classList.contains('dark') ? 'light' : 'dark';
    root.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('genta.theme', next);
    } catch {
      /* storage may be blocked; the toggle still works for this visit */
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#0b0705' : '#fbf5ee');
  };

  return (
    <button
      type="button"
      onClick={toggle}
      data-sfx="toggle"
      aria-label={label}
      title={label}
      className="inline-flex size-9 cursor-pointer items-center justify-center text-muted transition hover:bg-accent/10 hover:text-accent"
    >
      {/* sun (shown in dark mode) */}
      <svg className="hidden size-[18px] dark:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      {/* moon (shown in light mode) */}
      <svg className="size-[18px] dark:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    </button>
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for contexts without the async clipboard API
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export function CopyButton({ value, label, copiedLabel, track: trackLabel }: { value: string; label: string; copiedLabel: string; track?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    if (!(await copyText(value))) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button type="button" className="btn-ghost" onClick={onClick} data-sfx="success" data-track={trackLabel} aria-live="polite">
      {copied ? copiedLabel : label}
    </button>
  );
}

/** Subtle 3D tilt that follows the mouse. No-op for touch and when effects are off. */
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || event.pointerType !== 'mouse') return;
    if (motionOff()) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
  };
  const onLeave = () => {
    ref.current?.style.setProperty('--rx', '0deg');
    ref.current?.style.setProperty('--ry', '0deg');
  };

  return (
    <div ref={ref} className={`tilt ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </div>
  );
}

/** Portrait with a shimmer skeleton until the image has loaded. */
export function AvatarImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // the image may already be complete (cache) before React attaches onLoad
  useEffect(() => {
    if (ref.current?.complete) setLoaded(true);
  }, []);

  return (
    <>
      {!loaded && <div className="skeleton absolute inset-0" aria-hidden="true" />}
      {/* eslint-disable-next-line @next/next/no-img-element -- already resized and encoded as WebP on upload */}
      <img
        ref={ref}
        src={src}
        alt={alt}
        width={900}
        height={1205}
        fetchPriority="high"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`size-full object-cover object-top transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  );
}

/**
 * Counts up to `value` once on load. The server renders the final number, so
 * the page is correct without JavaScript and for crawlers.
 */
export function CountUp({ value, delay = 700, duration = 1300 }: { value: number; delay?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || motionOff()) return;

    let frame = 0;
    el.textContent = '0';
    const timer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(value * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, delay);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      el.textContent = String(value);
    };
  }, [value, delay, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

const INTERACTIVE = 'a, button, [role="button"], summary, label, select, input';

/**
 * Mouse effects for the public site: a glowing ring that trails the pointer,
 * grows over clickable things, and a burst of sparks on click.
 * Only runs for real mice, and not while the visitor has switched effects off.
 */
export function CursorFx() {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let targetX = -100;
    let targetY = -100;
    let x = targetX;
    let y = targetY;
    let frame = 0;
    let running = false;

    const loop = () => {
      // ease towards the pointer so the ring lags slightly behind
      x += (targetX - x) * 0.2;
      y += (targetY - y) * 0.2;
      ring.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      if (Math.abs(targetX - x) > 0.1 || Math.abs(targetY - y) > 0.1) {
        frame = requestAnimationFrame(loop);
      } else {
        running = false; // idle: stop burning frames until the mouse moves again
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || motionOff()) return;
      targetX = event.clientX;
      targetY = event.clientY;
      ring.classList.add('is-on');
      ring.classList.toggle('is-hot', !!(event.target as HTMLElement).closest?.(INTERACTIVE));
      if (!running) {
        running = true;
        frame = requestAnimationFrame(loop);
      }
    };
    const onLeave = () => ring.classList.remove('is-on');

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || motionOff()) return;
      for (let i = 0; i < 8; i++) {
        const spark = document.createElement('span');
        spark.className = 'cursor-spark';
        spark.style.left = `${event.clientX}px`;
        spark.style.top = `${event.clientY}px`;
        document.body.appendChild(spark);
        const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.6;
        const distance = 26 + Math.random() * 34;
        spark
          .animate(
            [
              { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
              {
                transform: `translate(calc(-50% + ${Math.cos(angle) * distance}px), calc(-50% + ${Math.sin(angle) * distance - 14}px)) scale(0.2)`,
                opacity: 0,
              },
            ],
            { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
          )
          .finished.finally(() => spark.remove());
      }
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <div ref={ringRef} className="cursor-ring" aria-hidden="true" />;
}

// ---------------------------------------------------------------------------
// Sound: background music + synthesized UI sounds, muted with one button.
// ---------------------------------------------------------------------------
const MUSIC_SRC = '/audio/background.mp3';
const MUSIC_VOLUME = 0.22;
const MUSIC_POSITION_KEY = 'genta.musicTime';

function soundOff(): boolean {
  return document.documentElement.classList.contains('sound-off');
}

let audioContext: AudioContext | null = null;

/** Lazily created; browsers only allow audio after the visitor has interacted with the page. */
function getAudioContext(): AudioContext | null {
  if (soundOff() || !navigator.userActivation?.hasBeenActive) return null;
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') void audioContext.resume();
    return audioContext;
  } catch {
    return null;
  }
}

/** One short synthesized tone that glides from `from` to `to` Hz. */
function tone(from: number, to: number, duration: number, volume: number, type: OscillatorType = 'triangle', delay = 0): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  // quick attack and exponential decay, so the tone never clicks or pops
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

const sfx = {
  click: () => tone(720, 360, 0.07, 0.09),
  hover: () => tone(1500, 1250, 0.03, 0.022, 'sine'),
  toggle: () => {
    tone(520, 780, 0.08, 0.07, 'sine');
  },
  success: () => {
    tone(880, 880, 0.09, 0.07, 'sine');
    tone(1320, 1320, 0.14, 0.07, 'sine', 0.08);
  },
};

/**
 * Mounted once on the public page. Starts the music on the visitor's first
 * click or key press (browsers forbid sound before that) and plays the UI sounds.
 */
export function SoundFx() {
  useEffect(() => {
    let music: HTMLAudioElement | null = null;
    let fade = 0;

    const fadeTo = (target: number, then?: () => void) => {
      cancelAnimationFrame(fade);
      const step = () => {
        if (!music) return;
        const next = music.volume + Math.sign(target - music.volume) * 0.012;
        if (Math.abs(target - next) < 0.013) {
          music.volume = target;
          then?.();
          return;
        }
        music.volume = Math.min(1, Math.max(0, next));
        fade = requestAnimationFrame(step);
      };
      fade = requestAnimationFrame(step);
    };

    const playMusic = () => {
      if (soundOff() || document.hidden) return;
      if (!music) {
        music = new Audio(MUSIC_SRC);
        music.loop = true;
        music.preload = 'auto';
        music.volume = 0;
        // carry on from where the previous page left off (e.g. after switching language)
        try {
          const saved = Number(sessionStorage.getItem(MUSIC_POSITION_KEY));
          if (saved > 0) music.currentTime = saved;
        } catch {
          /* ignore */
        }
      }
      if (!music.paused) return;
      music
        .play()
        .then(() => fadeTo(MUSIC_VOLUME))
        .catch(() => {
          /* not allowed yet; the next interaction tries again */
        });
    };

    const pauseMusic = () => {
      if (!music || music.paused) return;
      fadeTo(0, () => music?.pause());
    };

    const onPointerDown = (event: PointerEvent) => {
      playMusic();
      const target = (event.target as HTMLElement).closest?.<HTMLElement>(INTERACTIVE);
      if (!target) return;
      const kind = target.dataset.sfx;
      if (kind === 'none') return;
      if (kind === 'success') sfx.success();
      else if (kind === 'toggle') sfx.toggle();
      else sfx.click();
    };

    let lastHover: Element | null = null;
    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const target = (event.target as HTMLElement).closest?.('a, button, [role="button"]') ?? null;
      if (target === lastHover) return;
      lastHover = target;
      if (target) sfx.hover();
    };

    const onKeyDown = () => playMusic();
    const onSoundChange = () => (soundOff() ? pauseMusic() : playMusic());
    const onVisibility = () => (document.hidden ? pauseMusic() : playMusic());
    const onPageHide = () => {
      try {
        if (music) sessionStorage.setItem(MUSIC_POSITION_KEY, String(music.currentTime));
      } catch {
        /* ignore */
      }
    };

    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('keydown', onKeyDown);
    // on touch screens pointerdown does not count as a user gesture yet, click does
    document.addEventListener('click', playMusic);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('genta:sound', onSoundChange);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      cancelAnimationFrame(fade);
      onPageHide();
      music?.pause();
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', playMusic);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('genta:sound', onSoundChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  return null;
}

export function SoundToggle({ label }: { label: string }) {
  const toggle = () => {
    const off = document.documentElement.classList.toggle('sound-off');
    try {
      localStorage.setItem('genta.sound', off ? 'off' : 'on');
    } catch {
      /* storage may be blocked; the toggle still works for this visit */
    }
    window.dispatchEvent(new Event('genta:sound'));
    if (!off) sfx.toggle();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      data-sfx="none"
      aria-label={label}
      title={label}
      className="inline-flex size-9 cursor-pointer items-center justify-center text-muted transition hover:bg-accent/10 hover:text-accent"
    >
      <svg className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
        {/* waves while sound is on, a cross while it is muted */}
        <g className="sound-on-mark">
          <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />
          <path d="M18.2 6.5a8 8 0 0 1 0 11" />
        </g>
        <path className="sound-off-mark" d="M16 9.5l5 5M21 9.5l-5 5" />
      </svg>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Visit statistics: one "view" per page load, plus clicks on [data-track] links.
// ---------------------------------------------------------------------------
function track(payload: { type: 'view' | 'click'; label?: string; ref?: string }): void {
  try {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    const body = JSON.stringify({ ...payload, path });
    // sendBeacon survives the page being left (e.g. clicking an outgoing link)
    if (!navigator.sendBeacon?.('/api/track', new Blob([body], { type: 'application/json' }))) {
      void fetch('/api/track', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true });
    }
  } catch {
    /* statistics must never break the page */
  }
}

export function Analytics() {
  useEffect(() => {
    track({ type: 'view', ref: document.referrer });

    const onClick = (event: MouseEvent) => {
      const label = (event.target as HTMLElement).closest?.<HTMLElement>('[data-track]')?.dataset.track;
      if (label) track({ type: 'click', label });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
