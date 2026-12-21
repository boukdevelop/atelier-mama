/**
 * Atelier Bonoko — Site vitrine une page (React + Tailwind CSS)
 *
 * Pour votre fichier index.html (également injecté automatiquement au chargement) :
 * <html lang="fr">
 *   <head>
 *     <meta charset="UTF-8" />
 *     <meta name="viewport" content="width=device-width, initial-scale=1.0" />
 *     <title>Atelier Bonoko — Mme Bonoko, couturière sur mesure à Yaoundé</title>
 *     <meta name="description" content="Couture sur mesure à Yaoundé avec Mme Bonoko : robes, tenues de cérémonie, pièces en wax et retouches soignées." />
 *     <link rel="preconnect" href="https://fonts.googleapis.com" />
 *     <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
 *     <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&display=swap" rel="stylesheet" />
 *   </head>
 * </html>
 */

import React, { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { CATEGORIES, CRAFT_MARQUEE_ITEMS, SITE_CONFIG, type PhotoCategory, ProcessStep, TestimonialItem } from "./data";
import "./index.css";

// ============================================================================
// 1. CONFIGURATION DU CONTENU (tout le texte, les tarifs et les photos)
// ============================================================================



// ============================================================================
// 2. CONTEXTE MOTION & PRIMITIVES PHYSIQUES (transform/opacity + reduced-motion)
// ============================================================================

interface MotionConfigValue {
  reducedMotion: boolean;
}

const MotionConfigContext = createContext<MotionConfigValue>({ reducedMotion: false });

function useMotionConfig() {
  return useContext(MotionConfigContext);
}

function MotionConfigProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <MotionConfigContext.Provider value={{ reducedMotion }}>
      {children}
    </MotionConfigContext.Provider>
  );
}

/**
 * Barre de progression fil de couture en haut d'écran (scaleX GPU uniquement).
 */
function ScrollProgressThread() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-[#231F1B]/10"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[#B4532A] will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

/**
 * Révélation au scroll (once: true, threshold 0.15) : fondu + élévation 16px (transform & opacity uniquement).
 */
function useReveal(threshold = 0.15) {
  const { reducedMotion } = useMotionConfig();
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion, threshold]);

  return { ref, visible };
}

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, visible } = useReveal(0.15);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal-block ${visible ? "is-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Parallaxe douce pilotée par le scroll (transform: translate3d uniquement, désactivée si mouvement réduit).
 */
function ParallaxLayer({
  children,
  range = 18,
  className = "",
}: {
  children: React.ReactNode;
  range?: number;
  className?: string;
}) {
  const { reducedMotion } = useMotionConfig();
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      if (ref.current) ref.current.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const centerProgress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const clamped = Math.max(-1, Math.min(1, centerProgress));
      const offset = clamped * range;
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };

    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, range]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Attraction magnétique subtile sur les boutons (souris uniquement, respecte prefers-reduced-motion).
 */
function Magnetic({
  children,
  strength = 0.16,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const { reducedMotion } = useMotionConfig();
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = "translate3d(0, 0, 0)";
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-block transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Carte / division tactile : inclinaison 3D retenue + halo dégradé suivant le curseur.
 * Désactivée automatiquement sur écrans tactiles et si prefers-reduced-motion est actif.
 */
function TactileCard({
  children,
  className = "",
  maxTilt = 4,
  spotlightColor = "rgba(180, 83, 42, 0.14)",
  spotlightSize = 360,
  innerClassName = "",
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  spotlightColor?: string;
  spotlightSize?: number;
  innerClassName?: string;
}) {
  const { reducedMotion } = useMotionConfig();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canHoverRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const sync = () => {
      canHoverRef.current = mq.matches;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !canHoverRef.current || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));

    const el = cardRef.current;
    el.classList.add("is-tilting");
    el.style.setProperty("--mx", `${(px * 100).toFixed(2)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(2)}%`);
    el.style.setProperty("--spot-opacity", "1");

    if (maxTilt > 0) {
      const rx = (0.5 - py) * 2 * maxTilt;
      const ry = (px - 0.5) * 2 * maxTilt;
      el.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(
        2
      )}deg) translate3d(0, -2px, 0)`;
    }
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.classList.remove("is-tilting");
    el.style.setProperty("--spot-opacity", "0");
    if (maxTilt > 0) {
      el.style.transform = "perspective(950px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`tactile-card relative ${className}`}
    >
      <div className={`relative w-full h-full ${innerClassName}`}>
        {children}
        {/* Voile dégradé suivant le curseur (n'intercepte jamais les clics) */}
        <div
          aria-hidden="true"
          className="tactile-spotlight pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-20"
          style={{
            background: `radial-gradient(${spotlightSize}px circle at var(--mx, 50%) var(--my, 50%), ${spotlightColor}, transparent 72%)`,
          }}
        />
      </div>
    </div>
  );
}

/**
 * Curseur couture personnalisé : épingle à coudre + fils de soie animés sur canvas.
 * Au survol des liens, boutons et éléments interactifs, l'épingle devient un dé à couture.
 * Actif uniquement sur pointeur précis (souris) et hors prefers-reduced-motion.
 */
function SewingCursor() {
  const { reducedMotion } = useMotionConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const gradId = useId();
  const steelGradId = `${gradId}-steel`;
  const pearlGradId = `${gradId}-pearl`;
  const thimbleGradId = `${gradId}-thimble`;

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const sync = () => setEnabled(mq.matches && !reducedMotion);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("has-sewing-cursor");
      return;
    }

    document.documentElement.classList.add("has-sewing-cursor");
    const canvas = canvasRef.current;
    const cursorEl = cursorRef.current;
    if (!canvas || !cursorEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = {
      x: -100,
      y: -100,
      anchorX: -100,
      anchorY: -100,
      active: false,
      initialized: false,
      thimble: false,
      pressed: false,
    };

    // Définition des 3 fils de soie (terracotta, ocre doré et indigo profond)
    interface ThreadNode {
      x: number;
      y: number;
      px: number;
      py: number;
    }

    const threadSpecs = [
      { color: "180, 83, 42", width: 1.55, segments: 16, segLen: 4.8, gravity: 0.28, damp: 0.85, phase: 0.0, amp: 0.14, alpha: 0.86 },
      { color: "217, 164, 65", width: 1.15, segments: 13, segLen: 4.2, gravity: 0.21, damp: 0.86, phase: 1.9, amp: 0.18, alpha: 0.82 },
      { color: "36, 50, 74", width: 0.95, segments: 11, segLen: 3.9, gravity: 0.16, damp: 0.84, phase: 3.7, amp: 0.12, alpha: 0.62 },
    ];

    const threads: ThreadNode[][] = threadSpecs.map((spec) =>
      Array.from({ length: spec.segments }, () => ({ x: -100, y: -100, px: -100, py: -100 }))
    );

    const interactiveSelector =
      'a, button, [role="tab"], [role="button"], select, summary, input[type="submit"], input[type="button"], [data-cursor="thimble"]';

    const updateModeFromTarget = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      const isInteractive = Boolean(el && el.closest(interactiveSelector));
      pointer.thimble = isInteractive;
      cursorEl.dataset.mode = isInteractive ? "thimble" : "pin";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      cursorEl.dataset.visible = "true";

      if (!pointer.initialized) {
        pointer.initialized = true;
        pointer.anchorX = pointer.x + 22;
        pointer.anchorY = pointer.y + 22;
        threads.forEach((chain, cIdx) => {
          const segLen = threadSpecs[cIdx].segLen;
          chain.forEach((node, i) => {
            node.x = pointer.anchorX + i * segLen * 0.7;
            node.y = pointer.anchorY + i * segLen * 0.7;
            node.px = node.x;
            node.py = node.y;
          });
        });
      }

      updateModeFromTarget(e.target);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.pressed = true;
      cursorEl.dataset.pressed = "true";
    };

    const onPointerUp = () => {
      pointer.pressed = false;
      cursorEl.dataset.pressed = "false";
    };

    const onMouseLeave = () => {
      pointer.active = false;
      cursorEl.dataset.visible = "false";
    };

    const onMouseEnter = () => {
      if (pointer.initialized) {
        pointer.active = true;
        cursorEl.dataset.visible = "true";
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    document.documentElement.addEventListener("mouseenter", onMouseEnter);

    let rafId = 0;

    const tick = (time: number) => {
      const t = time * 0.001;
      ctx.clearRect(0, 0, width, height);

      if (pointer.initialized) {
        // Positionnement GPU immédiat du curseur (pointe d'épingle calée sur (x, y))
        if (pointer.thimble) {
          cursorEl.style.transform = `translate3d(${pointer.x - 13}px, ${pointer.y - 9}px, 0)`;
        } else {
          cursorEl.style.transform = `translate3d(${pointer.x - 1}px, ${pointer.y - 1}px, 0)`;
        }

        // Point d'accroche des fils : chas / tête d'épingle ou rebord du dé à couture
        const targetAx = pointer.thimble ? pointer.x + 12 : pointer.x + 22;
        const targetAy = pointer.thimble ? pointer.y + 18 : pointer.y + 22;
        pointer.anchorX += (targetAx - pointer.anchorX) * 0.42;
        pointer.anchorY += (targetAy - pointer.anchorY) * 0.42;

        // Mise à jour physique de chaque fil (Verlet + souplesse soie + légère brise)
        threads.forEach((chain, cIdx) => {
          const spec = threadSpecs[cIdx];
          const segLen = pointer.thimble ? spec.segLen * 0.8 : spec.segLen;

          chain[0].x = pointer.anchorX;
          chain[0].y = pointer.anchorY;
          chain[0].px = pointer.anchorX;
          chain[0].py = pointer.anchorY;

          for (let i = 1; i < chain.length; i++) {
            const node = chain[i];
            const vx = (node.x - node.px) * spec.damp;
            const vy = (node.y - node.py) * spec.damp;
            node.px = node.x;
            node.py = node.y;

            const wave =
              Math.sin(t * 2.2 + i * 0.48 + spec.phase) *
              spec.amp *
              (pointer.thimble ? 0.55 : 1);
            const pull = pointer.pressed ? -0.18 : spec.gravity;

            node.x += vx + wave;
            node.y += vy + pull;
          }

          // Contraintes de longueur (3 passes pour une courbe fluide et continue)
          for (let iter = 0; iter < 3; iter++) {
            for (let i = 1; i < chain.length; i++) {
              const prev = chain[i - 1];
              const curr = chain[i];
              const dx = curr.x - prev.x;
              const dy = curr.y - prev.y;
              const dist = Math.hypot(dx, dy) || 0.0001;
              const diff = (dist - segLen) / dist;

              if (i === 1) {
                curr.x -= dx * diff;
                curr.y -= dy * diff;
              } else {
                prev.x += dx * diff * 0.35;
                prev.y += dy * diff * 0.35;
                curr.x -= dx * diff * 0.65;
                curr.y -= dy * diff * 0.65;
              }
            }
          }

          if (pointer.active) {
            const tail = chain[chain.length - 1];
            const strokeGrad = ctx.createLinearGradient(
              chain[0].x,
              chain[0].y,
              tail.x,
              tail.y
            );
            strokeGrad.addColorStop(0, `rgba(${spec.color}, ${spec.alpha})`);
            strokeGrad.addColorStop(0.65, `rgba(${spec.color}, ${spec.alpha * 0.65})`);
            strokeGrad.addColorStop(1, `rgba(${spec.color}, 0.04)`);

            ctx.beginPath();
            ctx.moveTo(chain[0].x, chain[0].y);
            for (let i = 1; i < chain.length - 1; i++) {
              const midX = (chain[i].x + chain[i + 1].x) * 0.5;
              const midY = (chain[i].y + chain[i + 1].y) * 0.5;
              ctx.quadraticCurveTo(chain[i].x, chain[i].y, midX, midY);
            }
            ctx.lineTo(tail.x, tail.y);
            ctx.strokeStyle = strokeGrad;
            ctx.lineWidth = spec.width;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.stroke();
          }
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      document.documentElement.removeEventListener("mouseenter", onMouseEnter);
      document.documentElement.classList.remove("has-sewing-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[60] pointer-events-none"
      />
      <div
        ref={cursorRef}
        data-mode="pin"
        data-visible="false"
        data-pressed="false"
        aria-hidden="true"
        className="sewing-cursor fixed top-0 left-0 z-[70] pointer-events-none will-change-transform"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        <div className="sewing-cursor-inner relative w-9 h-9">
          {/* Épingle à coudre (état par défaut) */}
          <svg
            viewBox="0 0 36 36"
            className="sewing-cursor-icon cursor-pin absolute inset-0 w-9 h-9 drop-shadow-[0_1px_2px_rgba(35,31,27,0.32)]"
            fill="none"
          >
            <defs>
              <linearGradient id={steelGradId} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="50%" stopColor="#D6D2CA" />
                <stop offset="100%" stopColor="#7C776F" />
              </linearGradient>
              <radialGradient id={pearlGradId} cx="35%" cy="32%" r="65%">
                <stop offset="0%" stopColor="#E68B63" />
                <stop offset="55%" stopColor="#B4532A" />
                <stop offset="100%" stopColor="#722E14" />
              </radialGradient>
            </defs>
            {/* Contour sombre fin pour rester lisible sur papier et sur indigo */}
            <path
              d="M1.4 1.4L20.8 20.8"
              stroke="#231F1B"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Tige acier de l'épingle */}
            <path
              d="M1.6 1.6L20.6 20.6"
              stroke={`url(#${steelGradId})`}
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            {/* Collerette dorée */}
            <circle cx="21.4" cy="21.4" r="2.2" fill="#D9A441" stroke="#231F1B" strokeWidth="0.6" />
            {/* Tête ronde en perle terracotta */}
            <circle
              cx="25"
              cy="25"
              r="5.6"
              fill={`url(#${pearlGradId})`}
              stroke="#F5EFE6"
              strokeWidth="0.9"
            />
            {/* Reflet sur la tête d'épingle */}
            <ellipse cx="23.2" cy="22.8" rx="1.9" ry="1.2" fill="#F5EFE6" opacity="0.75" />
          </svg>

          {/* Dé à couture (survol des liens, boutons et éléments cliquables) */}
          <svg
            viewBox="0 0 36 36"
            className="sewing-cursor-icon cursor-thimble absolute inset-0 w-9 h-9 drop-shadow-[0_2px_4px_rgba(35,31,27,0.34)]"
            fill="none"
          >
            <defs>
              <linearGradient id={thimbleGradId} x1="6" y1="6" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F5DB8C" />
                <stop offset="48%" stopColor="#D9A441" />
                <stop offset="100%" stopColor="#946514" />
              </linearGradient>
            </defs>
            {/* Dôme du dé à couture */}
            <path
              d="M10.5 14C10.5 8.5 13.8 5 18 5C22.2 5 25.5 8.5 25.5 14L27.5 26.5C27.5 27.6 23.3 29.2 18 29.2C12.7 29.2 8.5 27.6 8.5 26.5L10.5 14Z"
              fill={`url(#${thimbleGradId})`}
              stroke="#231F1B"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            {/* Reflet vertical du métal */}
            <path
              d="M14.2 8.2C13.4 10 13.1 12.2 12.9 14.5L11.7 24.4"
              stroke="#FFF6D6"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Alvéoles du dé à couture */}
            {[
              [15, 10.5], [18, 9.8], [21, 10.5],
              [13.6, 14.2], [16.6, 13.8], [19.4, 13.8], [22.4, 14.2],
              [12.8, 18], [15.8, 17.6], [18.8, 17.6], [21.8, 17.8], [23.9, 18.2],
              [12.2, 21.8], [15.2, 21.5], [18.2, 21.5], [21.2, 21.7], [24, 22],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="0.95" fill="#6F4B0E" opacity="0.72" />
            ))}
            {/* Rebord festonné terracotta / indigo à la base */}
            <path
              d="M8.5 25.5C8.5 27 12.7 28.4 18 28.4C23.3 28.4 27.5 27 27.5 25.5L27.9 27.6C27.9 29.2 23.5 30.8 18 30.8C12.5 30.8 8.1 29.2 8.1 27.6L8.5 25.5Z"
              fill="#B4532A"
              stroke="#231F1B"
              strokeWidth="0.9"
            />
          </svg>
        </div>
      </div>
    </>
  );
}

/**
 * Ruban éditorial lent entre le Hero et À propos (en pause au survol).
 */
function AtelierCraftMarquee() {
  return (
    <div
      className="bg-[#24324A] text-[#F5EFE6]/90 py-3.5 overflow-hidden border-y border-[#D9A441]/30 select-none"
      aria-label="Savoir-faire de l'atelier"
    >
      <div className="marquee-track flex w-max items-center">
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1}
            className="flex shrink-0 items-center gap-8 pr-8"
          >
            {CRAFT_MARQUEE_ITEMS.map((item) => (
              <span
                key={`${dup}-${item}`}
                className="inline-flex items-center gap-8 text-xs sm:text-[13px] uppercase tracking-[0.2em]"
              >
                <span className="font-body">{item}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#D9A441]" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Pilules de filtres avec indicateur actif glissant (transition d'élément partagé GPU).
 */
function SharedFilterPills({
  categories,
  active,
  onSelect,
}: {
  categories: Array<"Tout" | PhotoCategory>;
  active: "Tout" | PhotoCategory;
  onSelect: (cat: "Tout" | PhotoCategory) => void;
}) {
  const { reducedMotion } = useMotionConfig();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ x: number; y: number; w: number; h: number } | null>(
    null
  );

  useEffect(() => {
    const updateIndicator = () => {
      const container = containerRef.current;
      const activeBtn = buttonRefs.current[active];
      if (!container || !activeBtn) return;
      const cRect = container.getBoundingClientRect();
      const bRect = activeBtn.getBoundingClientRect();
      setIndicator({
        x: bRect.left - cRect.left,
        y: bRect.top - cRect.top,
        w: bRect.width,
        h: bRect.height,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [active, categories]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Filtrer les créations par catégorie"
      className="relative flex flex-wrap gap-2"
    >
      {indicator && (
        <span
          aria-hidden="true"
          style={{
            width: `${indicator.w}px`,
            height: `${indicator.h}px`,
            transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
            transition: reducedMotion
              ? "none"
              : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), width 360ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="absolute top-0 left-0 bg-[#231F1B] rounded-sm pointer-events-none z-0 will-change-transform"
        />
      )}
      {categories.map((category) => {
        const isSelected = active === category;
        return (
          <button
            key={category}
            ref={(el) => {
              buttonRefs.current[category] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelect(category)}
            className={`relative z-10 px-4 py-2 text-sm rounded-sm border transition-colors duration-300 cursor-pointer min-h-[40px] ${
              isSelected
                ? "text-[#F5EFE6] border-transparent"
                : "text-[#231F1B]/80 border-[#231F1B]/18 hover:border-[#B4532A] hover:text-[#B4532A] bg-transparent"
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Image éditoriale avec chargement paresseux, fondu propre sans CLS et motif textile de secours.
 */
function EditorialImage({
  src,
  alt,
  className = "",
  eager = false,
  reveal = true,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  reveal?: boolean;
}) {
  const { reducedMotion } = useMotionConfig();
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { ref, visible } = useReveal(0.1);
  const patternId = useId();

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [src]);

  const isRevealed = !reveal || reducedMotion || (visible && loaded);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-[#DFD2C0] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden"
      >
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 w-full h-full opacity-20 text-[#B4532A]"
          aria-hidden="true"
        >
          <defs>
            <pattern id={patternId} width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M20 0L40 20L20 40L0 20Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              />
              <circle cx="20" cy="20" r="4" fill="#D9A441" />
            </pattern>
          </defs>
          <rect width="200" height="200" fill={`url(#${patternId})`} />
        </svg>
        <span className="relative font-serif-display text-sm text-[#231F1B]/80 max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative w-full h-full overflow-hidden bg-[#DFD2C0]">
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[#DFD2C0] transition-opacity duration-500 pointer-events-none ${
          loaded ? "opacity-0" : "opacity-100"
        }`}
      />
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`image-scale-stage ${isRevealed ? "is-revealed" : ""} ${className}`}
      />
    </div>
  );
}

// ============================================================================
// 3. PETITS MOTIFS & ICÔNES SVG INLINE (aucune librairie d'icônes)
// ============================================================================

/**
 * Ligne de couture pointillée qui se « coud » de gauche à droite au scroll (stroke-dashoffset sur masque SVG).
 */
function StitchDivider({ className = "" }: { className?: string }) {
  const { ref, visible } = useReveal(0.15);
  const maskId = useId();
  return (
    <div
      ref={ref}
      className={`w-full overflow-hidden leading-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 16"
        preserveAspectRatio="none"
        className="w-full h-4 block text-[#B4532A]/50"
      >
        <defs>
          <mask id={maskId}>
            <line
              x1="0"
              y1="8"
              x2="1200"
              y2="8"
              stroke="white"
              strokeWidth="12"
              pathLength={1}
              className={`stitch-sew-mask ${visible ? "is-sewn" : ""}`}
            />
          </mask>
        </defs>
        <line
          x1="0"
          y1="8"
          x2="1200"
          y2="8"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="7 7"
          strokeLinecap="round"
          mask={`url(#${maskId})`}
        />
        <circle
          cx="600"
          cy="8"
          r="2.4"
          fill="#D9A441"
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            transitionDelay: "460ms",
          }}
          className={`transition-transform duration-500 ease-out ${
            visible ? "scale-100" : "scale-0"
          }`}
        />
      </svg>
    </div>
  );
}

/**
 * Mètre ruban : graduations qui s'élèvent en cascade de gauche à droite à l'entrée dans le viewport.
 */
function TapeMeasureRule({ className = "" }: { className?: string }) {
  const { ref, visible } = useReveal(0.15);
  const ticks = Array.from({ length: 49 }, (_, i) => i);
  return (
    <div ref={ref} className={`w-full overflow-hidden select-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 480 22" className="w-full max-w-md h-5 text-[#231F1B]/35">
        <line
          x1="0"
          y1="21"
          x2="480"
          y2="21"
          stroke="currentColor"
          strokeWidth="0.9"
          style={{ transformOrigin: "left center" }}
          className={`transition-transform duration-700 ease-out ${
            visible ? "scale-x-100" : "scale-x-0"
          }`}
        />
        {ticks.map((i) => {
          const x = i * 10;
          const isMajor = i % 10 === 0;
          const isMid = i % 5 === 0 && !isMajor;
          const y1 = isMajor ? 5 : isMid ? 10 : 14;
          return (
            <line
              key={i}
              x1={x}
              y1={y1}
              x2={x}
              y2="21"
              stroke={isMajor ? "#B4532A" : "currentColor"}
              strokeWidth={isMajor ? "1.2" : "0.8"}
              style={{
                transformOrigin: `${x}px 21px`,
                transitionDelay: `${i * 12}ms`,
              }}
              className={`tape-tick ${visible ? "is-visible" : ""}`}
            />
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Soulignement main dessiné au stroke-dashoffset dès son entrée dans le viewport.
 */
function HandUnderline({ delay = 420 }: { delay?: number }) {
  const { ref, visible } = useReveal(0.15);
  return (
    <span
      ref={ref}
      className="absolute -bottom-1.5 left-0 w-full h-3.5 pointer-events-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 180 18"
        fill="none"
        preserveAspectRatio="none"
        className="w-full h-full text-[#B4532A]"
      >
        <path
          d="M3 13.5C38 6.5 112 4.5 177 10.5"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          pathLength={1}
          className={`draw-stroke ${visible ? "is-drawn" : ""}`}
          style={{ transitionDelay: `${delay}ms` }}
        />
        <path
          d="M16 15.8C62 11.2 126 10.4 166 13.4"
          stroke="#D9A441"
          strokeWidth="1.4"
          strokeLinecap="round"
          pathLength={1}
          className={`draw-stroke ${visible ? "is-drawn" : ""}`}
          style={{ transitionDelay: `${delay + 140}ms` }}
        />
      </svg>
    </span>
  );
}

/**
 * Étapes de la démarche : ligne verticale fine qui s'allonge au scroll, révélant chaque numéro atteint.
 */
function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  const { reducedMotion } = useMotionConfig();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const [reachedCount, setReachedCount] = useState(reducedMotion ? steps.length : 0);

  useEffect(() => {
    if (reducedMotion) {
      setReachedCount(steps.length);
      if (lineRef.current) lineRef.current.style.transform = "scaleY(1)";
      return;
    }

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const start = vh * 0.78;
      const progress = Math.max(
        0,
        Math.min(1, (start - rect.top) / Math.max(1, rect.height * 0.85))
      );

      if (lineRef.current) {
        lineRef.current.style.transform = `scaleY(${progress.toFixed(4)})`;
      }

      const newlyReached = steps.reduce((acc, _, idx) => {
        const threshold = idx / Math.max(1, steps.length - 0.65);
        return progress >= threshold ? idx + 1 : acc;
      }, 0);

      setReachedCount((prev) => Math.max(prev, newlyReached));
    };

    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, steps.length]);

  return (
    <div ref={containerRef} className="relative pl-12 sm:pl-16 max-w-3xl">
      <div
        className="absolute left-[19px] top-3 bottom-3 w-[1.5px] bg-[#231F1B]/12"
        aria-hidden="true"
      />
      <div
        ref={lineRef}
        className="absolute left-[19px] top-3 bottom-3 w-[1.5px] bg-[#B4532A] origin-top will-change-transform"
        style={{ transform: reducedMotion ? "scaleY(1)" : "scaleY(0)" }}
        aria-hidden="true"
      />

      <ol className="space-y-10 sm:space-y-12">
        {steps.map((step, idx) => {
          const isReached = reducedMotion || idx < reachedCount;
          return (
            <li key={step.number} className="relative">
              <span
                className={`absolute -left-12 sm:-left-16 top-0.5 inline-flex items-center justify-center w-10 h-10 bg-[#F5EFE6] border font-serif-display text-sm transition-[opacity,transform,border-color,color] duration-500 ease-out ${
                  isReached
                    ? "opacity-100 scale-100 border-[#B4532A] text-[#B4532A]"
                    : "opacity-0 scale-90 border-[#231F1B]/20 text-[#231F1B]/40"
                }`}
              >
                {step.number}
              </span>
              <div
                className={`transition-[opacity,transform] duration-700 ease-out ${
                  isReached ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                }`}
              >
                <h3 className="font-serif-display text-xl sm:text-2xl text-[#231F1B]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#231F1B]/80 max-w-xl">
                  {step.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * Témoignages : fondu enchaîné lent toutes les 6 s (pause au survol) + guillemet SVG qui se dessine.
 */
function TestimonialsRotator({ items }: { items: TestimonialItem[] }) {
  const { reducedMotion } = useMotionConfig();
  const { ref, visible } = useReveal(0.15);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || paused || items.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [reducedMotion, paused, items.length]);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="mt-10 max-w-3xl"
    >
      <svg
        key={reducedMotion ? "static-quote" : activeIdx}
        viewBox="0 0 64 42"
        fill="none"
        className="w-12 h-8 text-[#D9A441] mb-4"
        aria-hidden="true"
      >
        <path
          d="M24 6C14 10 9 18 9 29C9 34 12.5 37 17 37C21.5 37 25 33.5 25 29C25 24.8 21.8 21.5 17.5 21.5C16.2 21.5 15 21.8 14 22.3C14.8 16.5 18.8 11.8 25.5 9.2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className={`quote-draw-stroke ${visible ? "is-drawn" : ""}`}
        />
        <path
          d="M54 6C44 10 39 18 39 29C39 34 42.5 37 47 37C51.5 37 55 33.5 55 29C55 24.8 51.8 21.5 47.5 21.5C46.2 21.5 45 21.8 44 22.3C44.8 16.5 48.8 11.8 55.5 9.2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          style={{ animationDelay: "140ms" }}
          className={`quote-draw-stroke ${visible ? "is-drawn" : ""}`}
        />
      </svg>

      {/* Empilement en grille pour un crossfade sans saut de hauteur (CLS = 0) */}
      <div className="grid">
        {items.map((item, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <blockquote
              key={item.author}
              aria-hidden={!isCurrent}
              className={`col-start-1 row-start-1 pt-5 border-t border-[#231F1B]/20 transition-[opacity,transform] duration-700 ease-out ${
                isCurrent
                  ? "opacity-100 translate-y-0 z-10"
                  : "opacity-0 translate-y-2 pointer-events-none z-0"
              }`}
            >
              <p className="font-serif-display text-xl sm:text-2xl lg:text-[1.65rem] leading-relaxed text-[#231F1B]">
                {item.quote}
              </p>
              <footer className="mt-6 flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-[#231F1B]">
                  {item.author} —{" "}
                  <span className="font-normal text-[#231F1B]/70">{item.city}</span>
                </span>
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#B4532A]">
                  {item.piece}
                </span>
              </footer>
            </blockquote>
          );
        })}
      </div>

      <div
        className="mt-8 flex flex-wrap items-center gap-5"
        role="tablist"
        aria-label="Choisir un témoignage"
      >
        {items.map((item, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <button
              key={item.author}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setActiveIdx(idx)}
              className={`group inline-flex items-center gap-2 py-2 text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                isCurrent
                  ? "text-[#B4532A] font-medium"
                  : "text-[#231F1B]/55 hover:text-[#231F1B]"
              }`}
            >
              <span
                className={`block h-[2px] w-6 origin-left transition-transform duration-500 ease-out ${
                  isCurrent
                    ? "bg-[#B4532A] scale-x-100"
                    : "bg-[#231F1B]/25 scale-x-50 group-hover:scale-x-75"
                }`}
              />
              <span>{item.author}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Petites icônes SVG inline (aucune dépendance externe).
 */
function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6">
      <line x1="4" y1="7" x2="20" y2="7" strokeLinecap="round" />
      <line x1="4" y1="12" x2="20" y2="12" strokeLinecap="round" />
      <line x1="4" y1="17" x2="16" y2="17" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6">
      <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round" />
      <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round" />
    </svg>
  );
}

function ArrowIcon({ direction = "right" }: { direction?: "left" | "right" | "up" }) {
  const rotation =
    direction === "left" ? "rotate-180" : direction === "up" ? "-rotate-90" : "rotate-0";
  return (
    <svg
      viewBox="0 0 20 20"
      className={`w-4 h-4 ${rotation}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M4 10H16" strokeLinecap="round" />
      <path d="M11 5L16 10L11 15" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="w-4 h-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path
        d="M5.5 3.5H8L9.2 6.8L7.6 8C8.5 9.9 10.1 11.5 12 12.4L13.2 10.8L16.5 12V14.5C16.5 15.6 15.6 16.5 14.5 16.5C8.7 16.5 3.5 11.3 3.5 5.5C3.5 4.4 4.4 3.5 5.5 3.5Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="w-4 h-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="2.8" y="4.5" width="14.4" height="11" rx="1.2" />
      <path d="M3.5 5.5L10 10.5L16.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="w-4 h-4 shrink-0 mt-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path
        d="M10 17C10 17 15 12.6 15 8.5C15 5.7 12.8 3.5 10 3.5C7.2 3.5 5 5.7 5 8.5C5 12.6 10 17 10 17Z"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="8.5" r="1.8" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="w-4 h-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path
        d="M4 10.5L8 14.5L16 6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="check-stroke-anim"
      />
    </svg>
  );
}

/**
 * Titre héroïque cinétique : les mots s'élèvent un par un (stagger 60 ms, translateY 24px -> 0, ease-out 900 ms).
 */
function KineticHeroWords({
  text,
  baseDelay,
  started,
}: {
  text: string;
  baseDelay: number;
  started: boolean;
}) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em] mr-[0.26em] last:mr-0"
        >
          <span
            className={`inline-block kinetic-word ${started ? "is-in" : ""}`}
            style={{ transitionDelay: `${baseDelay + idx * 60}ms` }}
          >
            {word}
          </span>
        </span>
      ))}
    </>
  );
}

// ============================================================================
// 4. APPLICATION PRINCIPALE
// ============================================================================

function AtelierExperience() {
  const { reducedMotion } = useMotionConfig();
  const [heroStarted, setHeroStarted] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<"Tout" | PhotoCategory>("Tout");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxMounted, setLightboxMounted] = useState(false);
  const [lightboxVisible, setLightboxVisible] = useState(false);

  const [formState, setFormState] = useState({
    name: "",
    phone: "",
    garment: SITE_CONFIG.quoteForm.garmentOptions[0],
    date: "",
    message: "",
  });
  const [formError, setFormError] = useState("");
  const [submitStatus, setSubmitStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [toastOpen, setToastOpen] = useState(false);

  // Déclenchement immédiat de l'entrée du Hero au chargement
  useEffect(() => {
    if (reducedMotion) {
      setHeroStarted(true);
      return;
    }
    const raf = window.requestAnimationFrame(() => setHeroStarted(true));
    return () => window.cancelAnimationFrame(raf);
  }, [reducedMotion]);

  // Navbar transparente sur le Hero, puis fond papier + filet après 40 px de scroll
  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Injection des Google Fonts, langue française, titre et meta description
  useEffect(() => {
    document.documentElement.lang = "fr";
    document.title = SITE_CONFIG.metaTitle;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", SITE_CONFIG.metaDescription);

    if (!document.getElementById("atelier-bonoko-fonts")) {
      const link = document.createElement("link");
      link.id = "atelier-bonoko-fonts";
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const filteredPhotos =
    activeCategory === "Tout"
      ? SITE_CONFIG.photos
      : SITE_CONFIG.photos.filter((photo) => photo.category === activeCategory);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxMounted(true);
    window.requestAnimationFrame(() => setLightboxVisible(true));
  };

  const closeLightbox = () => {
    setLightboxVisible(false);
    window.setTimeout(() => {
      setLightboxMounted(false);
      setLightboxIndex(null);
    }, reducedMotion ? 0 : 280);
  };

  // Clavier dans la lightbox (Échap, Flèche gauche/droite) + verrouillage du scroll
  useEffect(() => {
    if (!lightboxMounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxMounted, filteredPhotos.length, reducedMotion]);

  // Fermeture automatique du toast de confirmation
  useEffect(() => {
    if (!toastOpen) return;
    const timer = window.setTimeout(() => setToastOpen(false), 6500);
    return () => window.clearTimeout(timer);
  }, [toastOpen]);

  const handleCategoryChange = (category: "Tout" | PhotoCategory) => {
    setActiveCategory(category);
    setLightboxIndex(null);
    setLightboxMounted(false);
    setLightboxVisible(false);
  };

  const handleQuoteSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.phone.trim()) {
      setFormError("Merci d'indiquer au moins votre nom et votre numéro de téléphone.");
      return;
    }
    setFormError("");
    setSubmitStatus("sending");

    const lines = [
      `Bonjour ${SITE_CONFIG.seamstressName},`,
      `Je souhaite demander un devis / rendez-vous à l'${SITE_CONFIG.brandName}.`,
      "",
      `• Nom : ${formState.name.trim()}`,
      `• Téléphone : ${formState.phone.trim()}`,
      `• Pièce souhaitée : ${formState.garment}`,
      formState.date ? `• Date souhaitée : ${formState.date}` : null,
      formState.message.trim() ? `• Détails : ${formState.message.trim()}` : null,
    ].filter(Boolean);

    const url = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
    setWhatsappUrl(url);

    window.setTimeout(() => {
      setSubmitStatus("sent");
      setToastOpen(true);
      window.open(url, "_blank", "noopener,noreferrer");
    }, reducedMotion ? 0 : 380);
  };

  const heroMainPhoto = SITE_CONFIG.photos[SITE_CONFIG.hero.mainPhotoIndex];
  const heroDetailPhoto = SITE_CONFIG.photos[SITE_CONFIG.hero.detailPhotoIndex];
  const aboutPhoto = SITE_CONFIG.photos[SITE_CONFIG.about.portraitPhotoIndex];
  const monthPhoto = SITE_CONFIG.photos[SITE_CONFIG.pieceOfTheMonth.photoIndex];

  return (
    <div
      id="haut"
      className="min-h-screen bg-[#F5EFE6] text-[#231F1B] font-body selection:bg-[#B4532A]/20 selection:text-[#231F1B] overflow-x-clip relative"
    >
      {/* Tokens de motion design, polices, grain papier et respect strict de prefers-reduced-motion */}


      {/* Barre de progression fil de couture (scaleX lié au scroll) */}
      <ScrollProgressThread />

      {/* Curseur couture (épingle + fils de soie -> dé à couture sur les liens) */}
      <SewingCursor />

      {/* Grain papier fixe et discret (~0.05) */}
      <div className="paper-grain pointer-events-none fixed inset-0 z-40" aria-hidden="true" />

      {/* ====================================================================
          1. NAVBAR — Transparente sur le Hero, fond papier + filet après 40 px
         ==================================================================== */}
      <header
        className={`sticky top-0 z-30 border-b transition-[background-color,border-color] duration-300 ease-out ${
          navScrolled || mobileNavOpen
            ? "bg-[#F5EFE6]/95 border-[#231F1B]/12"
            : "bg-transparent border-transparent"
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <a
            href="#haut"
            className="font-serif-display text-xl sm:text-2xl tracking-[-0.02em] text-[#231F1B] hover:text-[#B4532A] transition-colors duration-300"
          >
            {SITE_CONFIG.brandName}
          </a>

          <nav
            className="hidden md:flex items-center gap-8 text-sm text-[#231F1B]/80"
            aria-label="Navigation principale"
          >
            <a href="#atelier" className="nav-link-wipe hover:text-[#B4532A] transition-colors py-1">
              L'atelier
            </a>
            <a href="#services" className="nav-link-wipe hover:text-[#B4532A] transition-colors py-1">
              Services
            </a>
            <a href="#galerie" className="nav-link-wipe hover:text-[#B4532A] transition-colors py-1">
              Créations
            </a>
            <a href="#demarche" className="nav-link-wipe hover:text-[#B4532A] transition-colors py-1">
              Démarche
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Magnetic strength={0.16}>
              <a
                href="#devis"
                className="group/cmd relative overflow-hidden inline-flex items-center justify-center px-4 sm:px-5 py-2.5 text-sm font-medium bg-[#231F1B] text-[#F5EFE6] rounded-sm active:scale-[0.98] transition-transform duration-300 ease-out min-h-[42px]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#B4532A] origin-left scale-x-0 group-hover/cmd:scale-x-100 transition-transform duration-300 ease-out"
                />
                <span className="relative z-10">Commander</span>
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={() => setMobileNavOpen((open) => !open)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 border border-[#231F1B]/20 text-[#231F1B] rounded-sm active:scale-[0.98] transition-transform duration-300"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? "Fermer le menu" : "Ouvrir le menu"}
            >
              {mobileNavOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Menu mobile repliable */}
        {mobileNavOpen && (
          <nav
            aria-label="Navigation mobile"
            className="md:hidden border-t border-[#231F1B]/12 bg-[#F5EFE6] px-5 py-4 flex flex-col gap-1"
          >
            {[
              { href: "#atelier", label: "L'atelier" },
              { href: "#services", label: "Services" },
              { href: "#galerie", label: "Créations" },
              { href: "#demarche", label: "Démarche" },
              { href: "#devis", label: "Prendre rendez-vous" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="py-3 text-base text-[#231F1B] border-b border-[#231F1B]/8 last:border-b-0 hover:text-[#B4532A] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main>
        {/* ==================================================================
            2. HERO — Composition asymétrique avec chevauchement image & texte
           ================================================================== */}
        <section className="relative pt-8 pb-16 sm:pt-12 sm:pb-24 lg:pt-16 lg:pb-28">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Colonne texte qui chevauche légèrement l'image principale sur grand écran */}
              <div className="lg:col-span-7 relative z-10">
                <p
                  className={`text-xs uppercase tracking-[0.2em] text-[#B4532A] font-medium mb-5 transition-[opacity,transform] duration-700 ease-out ${
                    heroStarted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
                  }`}
                >
                  {SITE_CONFIG.hero.eyebrow} — {SITE_CONFIG.seamstressName}
                </p>

                <h1 className="font-serif-display text-[2.55rem] leading-[1.06] sm:text-6xl lg:text-[4.35rem] lg:leading-[1.03] tracking-[-0.025em] text-[#231F1B] lg:-mr-24">
                  <KineticHeroWords
                    text={SITE_CONFIG.hero.headlineBefore}
                    baseDelay={60}
                    started={heroStarted}
                  />{" "}
                  <span className="relative inline-block italic font-normal text-[#B4532A] pb-1 mr-[0.22em]">
                    <span className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
                      <span
                        className={`inline-block kinetic-word ${heroStarted ? "is-in" : ""}`}
                        style={{ transitionDelay: "240ms" }}
                      >
                        {SITE_CONFIG.hero.headlineHighlight}
                      </span>
                    </span>
                    <HandUnderline delay={460} />
                  </span>{" "}
                  <KineticHeroWords
                    text={SITE_CONFIG.hero.headlineAfter}
                    baseDelay={300}
                    started={heroStarted}
                  />
                </h1>

                <p
                  className={`mt-7 sm:mt-8 max-w-lg text-base sm:text-lg leading-relaxed text-[#231F1B]/80 transition-[opacity,transform] duration-700 ease-out delay-[520ms] ${
                    heroStarted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  }`}
                >
                  {SITE_CONFIG.hero.intro}
                </p>

                <div
                  className={`mt-8 sm:mt-10 flex flex-wrap items-center gap-4 transition-[opacity,transform] duration-700 ease-out delay-[640ms] ${
                    heroStarted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  }`}
                >
                  <Magnetic strength={0.16}>
                    <a
                      href="#galerie"
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#B4532A] text-[#F5EFE6] text-sm font-medium rounded-sm hover:bg-[#994320] active:scale-[0.98] transition-[background-color,transform] duration-300 ease-out min-h-[48px]"
                    >
                      <span>{SITE_CONFIG.hero.primaryCta}</span>
                      <ArrowIcon />
                    </a>
                  </Magnetic>
                  <Magnetic strength={0.16}>
                    <a
                      href="#devis"
                      className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#231F1B]/30 text-[#231F1B] text-sm font-medium rounded-sm hover:border-[#B4532A] hover:text-[#B4532A] active:scale-[0.98] transition-[border-color,color,transform] duration-300 ease-out min-h-[48px]"
                    >
                      {SITE_CONFIG.hero.secondaryCta}
                    </a>
                  </Magnetic>
                </div>

                <div
                  className={`mt-10 pt-5 border-t border-[#231F1B]/12 flex flex-wrap items-center gap-x-8 gap-y-2 text-xs text-[#231F1B]/65 transition-opacity duration-700 ease-out delay-[760ms] ${
                    heroStarted ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <span>{SITE_CONFIG.city}</span>
                  <span>Sur rendez-vous — {SITE_CONFIG.phone}</span>
                </div>
              </div>

              {/* Composition photographique asymétrique */}
              <div className="lg:col-span-5 relative">
                <ParallaxLayer range={16}>
                  <div className="relative ml-auto max-w-md lg:max-w-none">
                    <TactileCard
                      maxTilt={4.5}
                      spotlightColor="rgba(217, 164, 65, 0.16)"
                      spotlightSize={420}
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-[#DFD2C0] group">
                        <EditorialImage
                          src={heroMainPhoto.src}
                          alt={heroMainPhoto.alt}
                          eager
                          className="w-full h-full object-cover editorial-img"
                        />
                      </div>
                    </TactileCard>

                    {/* Vignette superposée détail couture */}
                    <div className="hidden sm:block absolute -left-10 -bottom-8 w-44 z-20">
                      <TactileCard
                        maxTilt={5.5}
                        spotlightColor="rgba(180, 83, 42, 0.15)"
                        spotlightSize={220}
                        className="bg-[#F5EFE6] p-2.5 border border-[#231F1B]/12"
                      >
                        <div className="aspect-square overflow-hidden bg-[#DFD2C0] group">
                          <EditorialImage
                            src={heroDetailPhoto.src}
                            alt={heroDetailPhoto.alt}
                            eager
                            className="w-full h-full object-cover editorial-img"
                          />
                        </div>
                        <p className="mt-2 font-hand text-base leading-tight text-[#24324A]">
                          {SITE_CONFIG.hero.detailNote}
                        </p>
                      </TactileCard>
                    </div>
                  </div>
                </ParallaxLayer>
              </div>
            </div>
          </div>
        </section>

        {/* Ruban éditorial lent (pause au survol) */}
        <AtelierCraftMarquee />

        {/* ==================================================================
            3. À PROPOS — Portrait, récit personnel et signature manuscrite
           ================================================================== */}
        <section id="atelier" className="bg-[#EDE3D5] py-16 sm:py-24 lg:py-28">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Portrait éditorial avec parallaxe douce */}
              <Reveal className="lg:col-span-5">
                <ParallaxLayer range={18}>
                  <div className="relative max-w-md mx-auto lg:mx-0">
                    <TactileCard
                      maxTilt={4}
                      spotlightColor="rgba(180, 83, 42, 0.14)"
                      spotlightSize={380}
                    >
                      <div className="aspect-[4/5] overflow-hidden bg-[#DFD2C0] group">
                        <EditorialImage
                          src={aboutPhoto.src}
                          alt={aboutPhoto.alt}
                          className="w-full h-full object-cover editorial-img"
                        />
                      </div>
                    </TactileCard>
                    <div className="mt-3 flex items-center justify-between text-xs text-[#231F1B]/65">
                      <span>
                        {SITE_CONFIG.seamstressName}, {SITE_CONFIG.city}
                      </span>
                      <span className="font-hand text-lg text-[#B4532A]">
                        {SITE_CONFIG.about.signatureNote}
                      </span>
                    </div>
                  </div>
                </ParallaxLayer>
              </Reveal>

              {/* Récit à la première personne */}
              <Reveal delay={80} className="lg:col-span-7 lg:pl-4">
                <p className="text-xs uppercase tracking-[0.18em] text-[#B4532A] font-medium">
                  {SITE_CONFIG.about.eyebrow}
                </p>
                <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.12] tracking-[-0.02em] text-[#231F1B]">
                  {SITE_CONFIG.about.title}
                </h2>

                <TapeMeasureRule className="my-6" />

                <div className="space-y-4 text-base leading-relaxed text-[#231F1B]/82 max-w-2xl">
                  {SITE_CONFIG.about.paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                  ))}
                </div>

                <dl className="mt-8 pt-6 border-t border-[#231F1B]/15 grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {SITE_CONFIG.about.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-[#231F1B]/60">
                        {fact.label}
                      </dt>
                      <dd className="mt-1 font-serif-display text-lg text-[#231F1B]">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-8 flex items-baseline gap-4">
                  <span className="font-hand text-4xl text-[#24324A] leading-none">
                    {SITE_CONFIG.about.signature}
                  </span>
                  <span className="text-xs text-[#231F1B]/60">
                    — {SITE_CONFIG.brandName}, {SITE_CONFIG.city}
                  </span>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <StitchDivider />

        {/* ==================================================================
            4. SERVICES — Liste éditoriale (5 prestations avec tarifs FCFA)
           ================================================================== */}
        <section id="services" className="bg-[#F5EFE6] py-16 sm:py-24 lg:py-28">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Colonne gauche fixe sur desktop */}
              <Reveal className="lg:col-span-4 lg:sticky lg:top-28">
                <p className="text-xs uppercase tracking-[0.18em] text-[#B4532A] font-medium">
                  Prestations & tarifs indicatifs
                </p>
                <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl leading-[1.12] tracking-[-0.02em] text-[#231F1B]">
                  Ce que je couds pour vous
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#231F1B]/75">
                  Les tarifs ci-dessous concernent la façon (hors tissu, sauf demande particulière).
                  Un devis précis est établi ensemble avant la coupe.
                </p>
                <p className="mt-6 font-hand text-2xl text-[#24324A]">
                  Tissu fourni par vous ou choisi ensemble.
                </p>
              </Reveal>

              {/* Liste éditoriale des 5 services */}
              <div className="lg:col-span-8 border-t border-[#231F1B]/20">
                {SITE_CONFIG.services.map((service, idx) => (
                  <Reveal key={service.number} delay={idx * 80}>
                    <TactileCard
                      maxTilt={1.6}
                      spotlightColor="rgba(180, 83, 42, 0.11)"
                      spotlightSize={440}
                      className="rounded-sm"
                    >
                      <article className="px-3 -mx-3 py-7 sm:py-8 border-b border-[#231F1B]/15 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-baseline group">
                        <span className="sm:col-span-1 font-serif-display text-sm text-[#B4532A]">
                          {service.number}
                        </span>

                        <div className="sm:col-span-7">
                          <h3 className="font-serif-display text-2xl text-[#231F1B] group-hover:text-[#B4532A] transition-colors duration-300">
                            {service.name}
                          </h3>
                          <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#231F1B]/80">
                            {service.description}
                          </p>
                        </div>

                        <div className="sm:col-span-4 sm:text-right flex sm:flex-col items-baseline sm:items-end justify-between gap-2 pt-1">
                          <span className="font-medium text-sm sm:text-base text-[#231F1B]">
                            {service.priceFrom}
                          </span>
                          <span className="text-xs uppercase tracking-[0.12em] text-[#231F1B]/60">
                            Délai : {service.leadTime}
                          </span>
                        </div>
                      </article>
                    </TactileCard>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <StitchDivider />

        {/* ==================================================================
            5. GALERIE — Pièce du mois, filtres, masonry 12 photos & lightbox
           ================================================================== */}
        <section id="galerie" className="bg-[#EDE3D5] py-16 sm:py-24 lg:py-28">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#B4532A] font-medium">
                    Carnet de réalisations
                  </p>
                  <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] tracking-[-0.02em] text-[#231F1B]">
                    Quelques pièces sorties de l'atelier
                  </h2>
                </div>
                <p className="text-sm text-[#231F1B]/70 max-w-xs">
                  Touchez une photographie pour observer la coupe, le tissu et les finitions en grand
                  format.
                </p>
              </div>
            </Reveal>

            {/* Mise en avant : Pièce du mois */}
            <Reveal delay={80}>
              <TactileCard
                maxTilt={3.5}
                spotlightColor="rgba(180, 83, 42, 0.15)"
                spotlightSize={480}
                className="mt-10 sm:mt-14 bg-[#F5EFE6] border border-[#231F1B]/12 p-5 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
                  <div className="lg:col-span-5">
                    <div className="aspect-[4/5] overflow-hidden bg-[#DFD2C0] group">
                      <EditorialImage
                        src={monthPhoto.src}
                        alt={monthPhoto.alt}
                        className="w-full h-full object-cover editorial-img"
                      />
                    </div>
                  </div>
                  <div className="lg:col-span-7">
                    <span className="inline-block text-[11px] uppercase tracking-[0.18em] text-[#24324A] border border-[#24324A]/30 px-3 py-1">
                      {SITE_CONFIG.pieceOfTheMonth.label}
                    </span>
                    <h3 className="mt-4 font-serif-display text-2xl sm:text-3xl leading-snug text-[#231F1B]">
                      {SITE_CONFIG.pieceOfTheMonth.title}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-[#231F1B]/80 max-w-xl">
                      {SITE_CONFIG.pieceOfTheMonth.story}
                    </p>
                    <p className="mt-5 text-xs uppercase tracking-[0.14em] text-[#B4532A]">
                      {SITE_CONFIG.pieceOfTheMonth.meta}
                    </p>
                  </div>
                </div>
              </TactileCard>
            </Reveal>

            {/* Filtres de catégories */}
            <Reveal delay={100} className="mt-12 flex flex-wrap items-center justify-between gap-4">
              <SharedFilterPills
                categories={CATEGORIES}
                active={activeCategory}
                onSelect={handleCategoryChange}
              />
              <span className="text-xs text-[#231F1B]/60">
                {filteredPhotos.length}{" "}
                {filteredPhotos.length > 1 ? "photographies" : "photographie"}
              </span>
            </Reveal>

            {/* Grille masonry à formats variés (stagger 80 ms, zoom 1.04 & légende qui glisse au survol) */}
            <div
              key={activeCategory}
              className="mt-8 columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6"
            >
              {filteredPhotos.map((photo, index) => (
                <Reveal
                  key={photo.src}
                  delay={Math.min(index * 80, 480)}
                  className="break-inside-avoid"
                >
                  <TactileCard
                    maxTilt={3.5}
                    spotlightColor="rgba(217, 164, 65, 0.16)"
                    spotlightSize={320}
                    className="rounded-sm"
                  >
                    <figure className="group gallery-card-enter">
                      <button
                        type="button"
                        onClick={() => openLightbox(index)}
                        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B4532A] cursor-pointer"
                        aria-label={`Voir en grand : ${photo.alt}`}
                      >
                        <div className={`w-full overflow-hidden bg-[#DFD2C0] ${photo.crop}`}>
                          <EditorialImage
                            src={photo.src}
                            alt={photo.alt}
                            className="w-full h-full object-cover editorial-img"
                          />
                        </div>
                      </button>
                      <figcaption className="mt-2.5 flex items-baseline justify-between gap-3 transition-transform duration-300 ease-out group-hover:-translate-y-1">
                        <span className="text-sm text-[#231F1B]/85 leading-snug group-hover:text-[#231F1B] transition-colors duration-300">
                          {photo.caption}
                        </span>
                        <span className="shrink-0 text-[11px] uppercase tracking-[0.14em] text-[#B4532A]">
                          {photo.category}
                        </span>
                      </figcaption>
                    </figure>
                  </TactileCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <StitchDivider />

        {/* ==================================================================
            6. DÉMARCHE — Ligne verticale au scroll & numéros révélés au passage
           ================================================================== */}
        <section id="demarche" className="bg-[#F5EFE6] py-16 sm:py-24 lg:py-28">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#B4532A] font-medium">
                    Comment se passe une commande
                  </p>
                  <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] tracking-[-0.02em]">
                    Du tissu plié à la pièce finie
                  </h2>
                </div>
                <p className="font-hand text-2xl text-[#24324A]">
                  Quatre temps, sans précipitation.
                </p>
              </div>
            </Reveal>

            <ProcessTimeline steps={SITE_CONFIG.process} />
          </div>
        </section>

        <StitchDivider />

        {/* ==================================================================
            7. TÉMOIGNAGES — Crossfade lent (6 s, pause au survol) + guillemet SVG
           ================================================================== */}
        <section className="bg-[#EDE3D5] py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal>
              <p className="text-xs uppercase tracking-[0.18em] text-[#B4532A] font-medium">
                Elles portent mes pièces
              </p>
              <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl leading-[1.15] tracking-[-0.02em] max-w-xl">
                Ce qui reste après la livraison
              </h2>
            </Reveal>

            <TestimonialsRotator items={SITE_CONFIG.testimonials} />
          </div>
        </section>

        <StitchDivider />

        {/* ==================================================================
            8. FORMULAIRE DE DEVIS WHATSAPP & COORDONNÉES
           ================================================================== */}
        <section id="devis" className="bg-[#F5EFE6] py-16 sm:py-24 lg:py-28">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
              {/* Formulaire */}
              <Reveal className="lg:col-span-7">
                <p className="text-xs uppercase tracking-[0.18em] text-[#B4532A] font-medium">
                  {SITE_CONFIG.quoteForm.eyebrow}
                </p>
                <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl leading-[1.12] tracking-[-0.02em]">
                  {SITE_CONFIG.quoteForm.title}
                </h2>
                <p className="mt-3 text-base text-[#231F1B]/78 max-w-xl">
                  {SITE_CONFIG.quoteForm.intro}
                </p>

                <form onSubmit={handleQuoteSubmit} noValidate className="mt-8 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="quote-name"
                        className="block text-xs uppercase tracking-[0.14em] text-[#231F1B]/75 mb-2"
                      >
                        Votre nom *
                      </label>
                      <input
                        id="quote-name"
                        type="text"
                        required
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        placeholder="Ex. Sandrine Mballa"
                        className="w-full px-4 py-3 bg-[#EDE3D5]/55 border border-[#231F1B]/20 text-[#231F1B] placeholder:text-[#231F1B]/40 text-sm rounded-sm focus:outline-none focus:border-[#B4532A] transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="quote-phone"
                        className="block text-xs uppercase tracking-[0.14em] text-[#231F1B]/75 mb-2"
                      >
                        Téléphone / WhatsApp *
                      </label>
                      <input
                        id="quote-phone"
                        type="tel"
                        required
                        value={formState.phone}
                        onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                        placeholder="Ex. 6 95 13 95 16"
                        className="w-full px-4 py-3 bg-[#EDE3D5]/55 border border-[#231F1B]/20 text-[#231F1B] placeholder:text-[#231F1B]/40 text-sm rounded-sm focus:outline-none focus:border-[#B4532A] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="quote-garment"
                        className="block text-xs uppercase tracking-[0.14em] text-[#231F1B]/75 mb-2"
                      >
                        Type de vêtement
                      </label>
                      <select
                        id="quote-garment"
                        value={formState.garment}
                        onChange={(e) => setFormState({ ...formState, garment: e.target.value })}
                        className="w-full px-4 py-3 bg-[#EDE3D5]/55 border border-[#231F1B]/20 text-[#231F1B] text-sm rounded-sm focus:outline-none focus:border-[#B4532A] transition-colors"
                      >
                        {SITE_CONFIG.quoteForm.garmentOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="quote-date"
                        className="block text-xs uppercase tracking-[0.14em] text-[#231F1B]/75 mb-2"
                      >
                        Date souhaitée
                      </label>
                      <input
                        id="quote-date"
                        type="date"
                        value={formState.date}
                        onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                        className="w-full px-4 py-3 bg-[#EDE3D5]/55 border border-[#231F1B]/20 text-[#231F1B] text-sm rounded-sm focus:outline-none focus:border-[#B4532A] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-message"
                      className="block text-xs uppercase tracking-[0.14em] text-[#231F1B]/75 mb-2"
                    >
                      Votre tissu, vos envies ou précisions
                    </label>
                    <textarea
                      id="quote-message"
                      rows={4}
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      placeholder="Ex. J'ai 6 yards de wax pour une robe midi à manches courtes, disponible samedi matin pour les mesures."
                      className="w-full px-4 py-3 bg-[#EDE3D5]/55 border border-[#231F1B]/20 text-[#231F1B] placeholder:text-[#231F1B]/40 text-sm rounded-sm focus:outline-none focus:border-[#B4532A] transition-colors resize-y"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-sm text-[#B4532A] font-medium">
                      {formError}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <Magnetic strength={0.16}>
                      <button
                        type="submit"
                        disabled={submitStatus === "sending"}
                        className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#B4532A] text-[#F5EFE6] text-sm font-medium rounded-sm hover:bg-[#994320] active:scale-[0.98] disabled:opacity-75 transition-[background-color,transform] duration-300 ease-out cursor-pointer min-h-[48px]"
                      >
                        {submitStatus === "sending" ? (
                          <>
                            <span
                              className="w-4 h-4 border-2 border-[#F5EFE6]/40 border-t-[#F5EFE6] rounded-full animate-spin"
                              aria-hidden="true"
                            />
                            <span>Préparation sur WhatsApp…</span>
                          </>
                        ) : submitStatus === "sent" ? (
                          <>
                            <CheckIcon />
                            <span>Demande prête sur WhatsApp</span>
                          </>
                        ) : (
                          <>
                            <span>Envoyer sur WhatsApp</span>
                            <ArrowIcon />
                          </>
                        )}
                      </button>
                    </Magnetic>

                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm underline underline-offset-4 text-[#24324A] hover:text-[#B4532A] transition-colors"
                      >
                        Ouvrir WhatsApp manuellement
                      </a>
                    )}
                  </div>
                </form>
              </Reveal>

              {/* Coordonnées de l'atelier */}
              <Reveal delay={80} className="lg:col-span-5">
                <TactileCard
                  maxTilt={4.5}
                  spotlightColor="rgba(217, 164, 65, 0.22)"
                  spotlightSize={420}
                  className="bg-[#24324A] text-[#F5EFE6] p-7 sm:p-9"
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-[#D9A441]">
                    Passer à l'atelier
                  </p>
                  <h3 className="mt-2 font-serif-display text-2xl sm:text-3xl">
                    {SITE_CONFIG.brandName}
                  </h3>
                  <p className="mt-1 font-hand text-xl text-[#F5EFE6]/85">
                    {SITE_CONFIG.seamstressName} — {SITE_CONFIG.tagline}
                  </p>

                  <ul className="mt-7 space-y-4 text-sm text-[#F5EFE6]/90">
                    <li className="flex items-start gap-3">
                      <PinIcon />
                      <span>{SITE_CONFIG.address}</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <PhoneIcon />
                      <a
                        href={`tel:${SITE_CONFIG.phone.replace(/\s+/g, "")}`}
                        className="hover:text-[#D9A441] transition-colors"
                      >
                        {SITE_CONFIG.phone}
                      </a>
                    </li>
                    <li className="flex items-center gap-3">
                      <MailIcon />
                      <a
                        href={`mailto:${SITE_CONFIG.email}`}
                        className="hover:text-[#D9A441] transition-colors break-all"
                      >
                        {SITE_CONFIG.email}
                      </a>
                    </li>
                  </ul>

                  <div className="mt-7 pt-6 border-t border-[#F5EFE6]/15">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#D9A441] mb-3">
                      Horaires d'ouverture
                    </p>
                    <ul className="space-y-1.5 text-sm text-[#F5EFE6]/85">
                      {SITE_CONFIG.openingHours.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-6 border-t border-[#F5EFE6]/15 flex flex-wrap gap-5 text-xs uppercase tracking-[0.16em]">
                    {SITE_CONFIG.socials.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#F5EFE6]/85 hover:text-[#D9A441] transition-colors py-1"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                </TactileCard>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      {/* ====================================================================
          9. FOOTER — Note sobre et retour en haut de page
         ==================================================================== */}
      <footer className="bg-[#EDE3D5] border-t border-[#231F1B]/12 py-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <p className="font-serif-display text-lg text-[#231F1B]">
              {SITE_CONFIG.brandName} — {SITE_CONFIG.seamstressName}
            </p>
            <p className="mt-1 text-sm text-[#231F1B]/70 max-w-md">{SITE_CONFIG.footerNote}</p>
          </div>
          <a
            href="#haut"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#231F1B] hover:text-[#B4532A] transition-colors py-2"
          >
            <span>Haut de page</span>
            <ArrowIcon direction="up" />
          </a>
        </div>
      </footer>

      {/* ====================================================================
          LIGHTBOX GALERIE (fondu + scale 0.97, léger flou d'arrière-plan, Esc)
         ==================================================================== */}
      {lightboxMounted && lightboxIndex !== null && filteredPhotos[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Aperçu de la création"
          onClick={closeLightbox}
          className={`fixed inset-0 z-50 bg-[#231F1B]/85 backdrop-blur-[3px] p-4 sm:p-8 flex items-center justify-center transition-opacity duration-300 ease-out ${
            lightboxVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-3xl bg-[#F5EFE6] p-3 sm:p-5 transition-[transform,opacity] duration-300 ease-out ${
              lightboxVisible ? "scale-100 opacity-100" : "scale-[0.97] opacity-0"
            }`}
          >
            <div className="flex items-center justify-between gap-4 pb-3">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#B4532A]">
                {filteredPhotos[lightboxIndex].category} — {lightboxIndex + 1}/
                {filteredPhotos.length}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                className="inline-flex items-center justify-center w-10 h-10 text-[#231F1B] hover:text-[#B4532A] transition-colors cursor-pointer"
                aria-label="Fermer l'aperçu"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="aspect-[4/5] sm:aspect-[4/3] max-h-[70vh] mx-auto overflow-hidden bg-[#DFD2C0]">
              <EditorialImage
                src={filteredPhotos[lightboxIndex].src}
                alt={filteredPhotos[lightboxIndex].alt}
                eager
                reveal={false}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm sm:text-base text-[#231F1B]">
                {filteredPhotos[lightboxIndex].caption}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                    )
                  }
                  className="inline-flex items-center justify-center w-10 h-10 border border-[#231F1B]/20 text-[#231F1B] hover:border-[#B4532A] hover:text-[#B4532A] transition-colors cursor-pointer"
                  aria-label="Création précédente"
                >
                  <ArrowIcon direction="left" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)}
                  className="inline-flex items-center justify-center w-10 h-10 border border-[#231F1B]/20 text-[#231F1B] hover:border-[#B4532A] hover:text-[#B4532A] transition-colors cursor-pointer"
                  aria-label="Création suivante"
                >
                  <ArrowIcon direction="right" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TOAST DE CONFIRMATION WHATSAPP
         ==================================================================== */}
      {toastOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#231F1B] text-[#F5EFE6] px-5 py-4 border border-[#D9A441]/40 shadow-lg overflow-hidden"
        >
          <div className="flex items-start gap-3">
            <span className="text-[#D9A441] mt-0.5">
              <CheckIcon />
            </span>
            <div className="text-sm leading-snug">
              <p className="font-medium">Message prêt pour {SITE_CONFIG.seamstressName}</p>
              <p className="mt-1 text-[#F5EFE6]/75 text-xs">
                WhatsApp s'ouvre dans un nouvel onglet avec votre demande préremplie.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setToastOpen(false)}
              className="text-[#F5EFE6]/60 hover:text-[#F5EFE6] transition-colors cursor-pointer"
              aria-label="Fermer la notification"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="toast-timer absolute bottom-0 left-0 right-0 h-[2px] bg-[#D9A441]" />
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfigProvider>
      <AtelierExperience />
    </MotionConfigProvider>
  );
}