import { useEffect, useRef } from "react";

/**
 * ScrollAtmosphereBackground
 * Background alternatif selain BubbleBackground.
 *
 * Pasang satu kali di layout public (App.jsx), bukan di setiap section.
 * Lapisan-lapisannya bergerak dengan kecepatan berbeda mengikuti scroll.
 */
export default function ScrollAtmosphereBackground() {
  const backgroundRef = useRef(null);

  useEffect(() => {
    const element = backgroundRef.current;
    if (!element) return;

    let frameId = null;

    const updateParallax = () => {
      if (frameId !== null) return;

      frameId = window.requestAnimationFrame(() => {
        const scrollY = window.scrollY || 0;

        // Gerakan dibatasi agar background tetap halus dan tidak menjauh.
        const slow = Math.min(scrollY * 0.055, 150);
        const medium = Math.min(scrollY * 0.105, 280);
        const fast = Math.min(scrollY * 0.16, 420);

        element.style.setProperty("--parallax-slow", `${slow}px`);
        element.style.setProperty("--parallax-medium", `${medium}px`);
        element.style.setProperty("--parallax-fast", `${fast}px`);

        frameId = null;
      });
    };

    updateParallax();
    window.addEventListener("scroll", updateParallax, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateParallax);
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  return (
    <div
      ref={backgroundRef}
      aria-hidden="true"
      className="scroll-atmosphere fixed inset-0 z-0 overflow-hidden pointer-events-none"
    >
      <style>{`
        .scroll-atmosphere {
          --parallax-slow: 0px;
          --parallax-medium: 0px;
          --parallax-fast: 0px;
          background: #101B32;
          contain: paint;
        }

        .scroll-atmosphere__glow {
          position: absolute;
          border-radius: 9999px;
          filter: blur(90px);
          will-change: transform;
        }

        .scroll-atmosphere__glow--one {
          width: min(58vw, 760px);
          height: min(58vw, 760px);
          top: -34%;
          left: -18%;
          opacity: .48;
          background: radial-gradient(
            circle,
            rgba(55, 91, 130, .48) 0%,
            rgba(38, 63, 96, .20) 42%,
            transparent 72%
          );
          transform: translate3d(0, calc(var(--parallax-slow) * -1), 0);
        }

        .scroll-atmosphere__glow--two {
          width: min(62vw, 820px);
          height: min(62vw, 820px);
          top: 24%;
          right: -28%;
          opacity: .38;
          background: radial-gradient(
            circle,
            rgba(169, 200, 220, .24) 0%,
            rgba(87, 119, 151, .10) 42%,
            transparent 72%
          );
          transform: translate3d(0, calc(var(--parallax-medium) * -1), 0);
        }

        .scroll-atmosphere__glow--three {
          width: min(52vw, 700px);
          height: min(52vw, 700px);
          bottom: -40%;
          left: 24%;
          opacity: .32;
          background: radial-gradient(
            circle,
            rgba(198, 166, 107, .19) 0%,
            rgba(198, 166, 107, .055) 44%,
            transparent 72%
          );
          transform: translate3d(0, calc(var(--parallax-fast) * -1), 0);
        }

        .scroll-atmosphere__mist {
          position: absolute;
          inset: -18%;
          opacity: .16;
          background:
            radial-gradient(ellipse at 18% 38%, rgba(169, 200, 220, .12), transparent 34%),
            radial-gradient(ellipse at 76% 68%, rgba(198, 166, 107, .075), transparent 32%);
          filter: blur(44px);
          transform: translate3d(0, calc(var(--parallax-slow) * .45), 0);
          will-change: transform;
        }

        .scroll-atmosphere__light {
          position: absolute;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(220, 231, 239, .58);
          box-shadow: 0 0 16px rgba(169, 200, 220, .32);
          will-change: transform;
          animation: atmosphereTwinkle 6s ease-in-out infinite;
        }

        .scroll-atmosphere__light--one {
          top: 22%;
          left: 17%;
          transform: translate3d(0, calc(var(--parallax-medium) * -.34), 0);
        }

        .scroll-atmosphere__light--two {
          top: 48%;
          right: 18%;
          width: 4px;
          height: 4px;
          background: rgba(198, 166, 107, .66);
          box-shadow: 0 0 15px rgba(198, 166, 107, .28);
          transform: translate3d(0, calc(var(--parallax-fast) * -.24), 0);
          animation-delay: -2s;
        }

        .scroll-atmosphere__light--three {
          bottom: 18%;
          left: 43%;
          width: 3px;
          height: 3px;
          transform: translate3d(0, calc(var(--parallax-slow) * -.7), 0);
          animation-delay: -4s;
        }

        .scroll-atmosphere__light--four {
          top: 72%;
          right: 39%;
          width: 3px;
          height: 3px;
          background: rgba(198, 166, 107, .5);
          transform: translate3d(0, calc(var(--parallax-medium) * -.55), 0);
          animation-delay: -1s;
        }

        @keyframes atmosphereTwinkle {
          0%, 100% { opacity: .22; }
          50% { opacity: .8; }
        }

        @media (prefers-reduced-motion: reduce) {
          .scroll-atmosphere__light {
            animation: none !important;
          }

          .scroll-atmosphere__glow,
          .scroll-atmosphere__mist,
          .scroll-atmosphere__light {
            transform: none !important;
          }
        }
      `}</style>

      <div className="scroll-atmosphere__mist" />

      <div className="scroll-atmosphere__glow scroll-atmosphere__glow--one" />
      <div className="scroll-atmosphere__glow scroll-atmosphere__glow--two" />
      <div className="scroll-atmosphere__glow scroll-atmosphere__glow--three" />

      <span className="scroll-atmosphere__light scroll-atmosphere__light--one" />
      <span className="scroll-atmosphere__light scroll-atmosphere__light--two" />
      <span className="scroll-atmosphere__light scroll-atmosphere__light--three" />
      <span className="scroll-atmosphere__light scroll-atmosphere__light--four" />
    </div>
  );
}
