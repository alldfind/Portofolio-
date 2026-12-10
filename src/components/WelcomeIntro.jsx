
import { useEffect, useLayoutEffect, useState } from "react";
export default function WelcomeIntro() {
  // Intro selalu tampil ketika aplikasi pertama kali dimuat.
  // Navigasi React Router tidak me-mount ulang komponen ini selama
  // WelcomeIntro tetap dipasang di luar <Routes> pada App.jsx.
  const [visible, setVisible] = useState(true);
  const [burning, setBurning] = useState(false);

  // =========================================
  // LOCK PAGE SCROLL WHILE INTRO IS VISIBLE
  // =========================================

  useLayoutEffect(() => {
    if (!visible) return;

    const body = document.body;
    const html = document.documentElement;
    const scrollY = window.scrollY;
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      paddingRight: body.style.paddingRight,
      touchAction: body.style.touchAction,
      overscrollBehavior: body.style.overscrollBehavior,
    };

    const previousHtmlStyles = {
      overflow: html.style.overflow,
      overscrollBehavior: html.style.overscrollBehavior,
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";
    body.style.overscrollBehavior = "none";

    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";

    const preventScroll = (event) => event.preventDefault();
    const scrollKeys = new Set([
      "ArrowUp",
      "ArrowDown",
      "PageUp",
      "PageDown",
      "Home",
      "End",
      " ",
    ]);

    const preventKeyboardScroll = (event) => {
      if (scrollKeys.has(event.key)) event.preventDefault();
    };

    document.addEventListener("wheel", preventScroll, { passive: false });
    document.addEventListener("touchmove", preventScroll, { passive: false });
    document.addEventListener("keydown", preventKeyboardScroll);

    return () => {
      document.removeEventListener("wheel", preventScroll);
      document.removeEventListener("touchmove", preventScroll);
      document.removeEventListener("keydown", preventKeyboardScroll);

      Object.assign(body.style, previousBodyStyles);
      Object.assign(html.style, previousHtmlStyles);

      window.scrollTo({ top: scrollY, left: 0, behavior: "instant" });
    };
  }, [visible]);

  // =========================================
  // INTRO TIMELINE
  // =========================================

  useEffect(() => {
    if (!visible) return;

    // Tampilkan intro selama 2,6 detik.
    const burnTimer = window.setTimeout(() => {
      setBurning(true);
    }, 2600);

    // Hapus intro setelah animasi terbakar selesai.
    const closeTimer = window.setTimeout(() => {
      // Tandai intro selesai agar Home dapat memulai animasi reveal.
      // Event memberi sinyal langsung; data attribute menangani Home
      // yang baru di-mount setelah navigasi React Router.
      document.documentElement.dataset.portfolioWelcomeComplete = "true";
      window.dispatchEvent(new Event("portfolio:welcome-complete"));
      setVisible(false);
    }, 3800);

    return () => {
      window.clearTimeout(burnTimer);
      window.clearTimeout(closeTimer);
    };
  }, [visible]);

  if (!visible) return null;

  // =========================================
  // PARTICLES
  // =========================================

  const particles = Array.from({ length: 22 }, (_, i) => ({
    id: i,
    left: `${3 + (i * 94) / 21}%`,
    delay: `${(i % 6) * 35}ms`,
    drift: `${(i % 2 === 0 ? -1 : 1) * (15 + (i % 5) * 12)}px`,
    size: `${2 + (i % 3)}px`,
  }));



  return (
    <div
      className={`welcome-overlay ${burning ? "is-burning" : ""}`}
      role="status"
      aria-label="Welcome to my portfolio"
    >
      {/* =====================================
          WELCOME BACKGROUND
      ===================================== */}

      <div className="welcome-surface">

        {/* Background grid */}
        <div className="welcome-grid" />

        {/* Ambient lights */}
        <div className="welcome-glow welcome-glow-blue" />
        <div className="welcome-glow welcome-glow-gold" />
        <div className="welcome-glow welcome-glow-mist" />

        {/* Decorative rings */}
        <div className="welcome-orbit welcome-orbit-one" />
        <div className="welcome-orbit welcome-orbit-two" />

        {/* =====================================
            MAIN CONTENT
        ===================================== */}

        <div className="welcome-content">

          <div className="welcome-top-label">
            <span className="welcome-label-line" />
            <span>PERSONAL PORTFOLIO</span>
            <span className="welcome-label-line" />
          </div>

          {/* Central emblem */}
          <div className="welcome-emblem">
            <div className="welcome-emblem-ring" />
            <div className="welcome-emblem-diamond">
              <span>✦</span>
            </div>
          </div>

          <p className="welcome-eyebrow">
            A NEW EXPERIENCE BEGINS
          </p>

          <h1 className="welcome-title">
            WEL<span>COME</span>
          </h1>

          <p className="welcome-description">
            Step into my digital space
            <br />
            Explore ideas, creativity, and projects
          </p>

          {/* Bottom decorative information */}
          <div className="welcome-footer">
            <span>FIRST PROJECT</span>

            <span className="welcome-footer-dot" />

            <span>CREATIVE PORTFOLIO</span>
          </div>
        </div>

        {/* Bottom light */}
        <div className="welcome-bottom-glow" />
      </div>

      {/* =====================================
          FIRE TRANSITION
      ===================================== */}

      <div className="welcome-fire-edge" aria-hidden="true" />

      {/* Fire particles */}
      <div className="welcome-embers" aria-hidden="true">
        {particles.map((particle) => (
          <span
            key={particle.id}
            style={{
              left: particle.left,
              animationDelay: particle.delay,
              "--drift": particle.drift,
              "--particle-size": particle.size,
            }}
          />
        ))}
      </div>

      {/* =====================================
          ANIMATIONS & STYLES
      ===================================== */}

      <style>{`
        /* =====================================
           OVERLAY
        ===================================== */

        .welcome-overlay {
          position: fixed;
          inset: 0;
          z-index: 99999;
          overflow: hidden;
          pointer-events: auto;
          background: #101B32;
          isolation: isolate;
          touch-action: none;
          overscroll-behavior: none;
          user-select: none;
        }

        .welcome-surface {
          position: absolute;
          inset: 0;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;

          background:
            radial-gradient(
              ellipse at 50% 48%,
              rgba(38, 63, 96, 0.42),
              transparent 58%
            ),
            linear-gradient(
              145deg,
              #101B32 0%,
              #13243D 50%,
              #101B32 100%
            );

          clip-path: inset(0 0 0 0);
        }

        /* =====================================
           BACKGROUND GRID
        ===================================== */

        .welcome-grid {
          position: absolute;
          inset: 0;

          background-image:
            linear-gradient(
              rgba(169, 200, 220, 0.035) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(169, 200, 220, 0.035) 1px,
              transparent 1px
            );

          background-size: 55px 55px;

          mask-image: radial-gradient(
            ellipse at center,
            black 0%,
            transparent 78%
          );

          opacity: 0.75;
        }

        /* =====================================
           AMBIENT LIGHTS
        ===================================== */

        .welcome-glow {
          position: absolute;
          width: min(65vw, 650px);
          aspect-ratio: 1;
          border-radius: 50%;
          filter: blur(65px);
          pointer-events: none;
          will-change: transform;
        }

        .welcome-glow-blue {
          top: -35%;
          right: -15%;

          background: radial-gradient(
            circle,
            rgba(74, 139, 202, 0.26),
            transparent 70%
          );

          animation: welcomeBlue 8s ease-in-out infinite alternate;
        }

        .welcome-glow-gold {
          bottom: -40%;
          left: -15%;

          background: radial-gradient(
            circle,
            rgba(198, 166, 107, 0.20),
            transparent 70%
          );

          animation: welcomeGold 9s ease-in-out infinite alternate;
        }

        .welcome-glow-mist {
          width: min(45vw, 450px);
          top: 30%;
          left: 50%;
          transform: translateX(-50%);

          background: radial-gradient(
            circle,
            rgba(169, 200, 220, 0.13),
            transparent 70%
          );
        }

        @keyframes welcomeBlue {
          from {
            transform: translate3d(0, 0, 0) scale(0.9);
          }
          to {
            transform: translate3d(-8vw, 8vh, 0) scale(1.2);
          }
        }

        @keyframes welcomeGold {
          from {
            transform: translate3d(0, 0, 0) scale(1.1);
          }
          to {
            transform: translate3d(10vw, -8vh, 0) scale(0.9);
          }
        }

        /* =====================================
           ORBIT DECORATION
        ===================================== */

        .welcome-orbit {
          position: absolute;
          width: min(75vw, 600px);
          height: min(75vw, 600px);
          border: 1px solid rgba(169, 200, 220, 0.07);
          border-radius: 50%;
          pointer-events: none;
        }

        .welcome-orbit-one {
          transform: scaleY(0.42) rotate(-25deg);
          animation: orbitRotate 28s linear infinite;
        }

        .welcome-orbit-two {
          width: min(90vw, 740px);
          height: min(90vw, 740px);
          transform: scaleY(0.42) rotate(35deg);
          border-color: rgba(198, 166, 107, 0.09);
          animation: orbitRotateReverse 34s linear infinite;
        }

        @keyframes orbitRotate {
          from {
            rotate: 0deg;
          }
          to {
            rotate: 360deg;
          }
        }

        @keyframes orbitRotateReverse {
          from {
            rotate: 0deg;
          }
          to {
            rotate: -360deg;
          }
        }

        /* =====================================
           CONTENT
        ===================================== */

        .welcome-content {
          position: relative;
          z-index: 5;

          display: flex;
          flex-direction: column;
          align-items: center;

          width: 100%;
          padding: 30px 24px;

          text-align: center;

          animation: welcomeEnter 900ms
            cubic-bezier(.16, 1, .3, 1) both;
        }

        @keyframes welcomeEnter {
          from {
            opacity: 0;
            transform: translateY(28px) scale(0.96);
            filter: blur(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
        }

        .welcome-top-label {
          display: flex;
          align-items: center;
          gap: 13px;

          color: #A9C8DC;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 4px;
        }

        .welcome-label-line {
          width: 35px;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            #C6A66B
          );
        }

        .welcome-label-line:last-child {
          transform: rotate(180deg);
        }

        /* =====================================
           EMBLEM
        ===================================== */

        .welcome-emblem {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;

          width: 100px;
          height: 100px;

          margin-top: 35px;
          margin-bottom: 28px;
        }

        .welcome-emblem-ring {
          position: absolute;
          inset: 0;

          border: 1px solid rgba(198, 166, 107, 0.48);
          border-radius: 50%;

          box-shadow:
            0 0 25px rgba(198, 166, 107, 0.12),
            inset 0 0 25px rgba(198, 166, 107, 0.08);

          animation: emblemRotate 12s linear infinite;
        }

        .welcome-emblem-ring::before,
        .welcome-emblem-ring::after {
          content: "";
          position: absolute;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #C6A66B;
          box-shadow: 0 0 14px #C6A66B;
        }

        .welcome-emblem-ring::before {
          top: 6px;
          left: 50%;
        }

        .welcome-emblem-ring::after {
          bottom: 6px;
          right: 50%;
        }

        .welcome-emblem-diamond {
          display: grid;
          place-items: center;

          width: 56px;
          height: 56px;

          transform: rotate(45deg);

          border: 1px solid rgba(169, 200, 220, 0.55);

          background: linear-gradient(
            145deg,
            rgba(38, 63, 96, 0.75),
            rgba(16, 27, 50, 0.9)
          );

          box-shadow:
            0 0 30px rgba(72, 139, 202, 0.23),
            inset 0 0 20px rgba(169, 200, 220, 0.1);
        }

        .welcome-emblem-diamond span {
          transform: rotate(-45deg);
          color: #C6A66B;
          font-size: 26px;
          text-shadow: 0 0 15px rgba(198, 166, 107, 0.8);
        }

        @keyframes emblemRotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        /* =====================================
           TYPOGRAPHY
        ===================================== */

        .welcome-eyebrow {
          margin: 0 0 12px;

          color: #A9C8DC;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 5px;
        }

        .welcome-title {
          margin: 0;

          color: #E8E8E3;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(44px, 10vw, 88px);
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: 8px;

          text-shadow: 0 0 40px rgba(169, 200, 220, 0.17);
        }

        .welcome-title span {
          color: #C6A66B;
          text-shadow: 0 0 25px rgba(198, 166, 107, 0.45);
        }

        .welcome-description {
          margin: 20px 0 0;

          color: rgba(232, 232, 227, 0.66);
          font-size: 13px;
          font-weight: 400;
          line-height: 1.9;
          letter-spacing: 1px;
        }

        /* =====================================
           FOOTER LABEL
        ===================================== */

        .welcome-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;

          margin-top: 48px;

          color: rgba(169, 200, 220, 0.62);
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 2px;
        }

        .welcome-footer-dot {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: #C6A66B;
          box-shadow: 0 0 8px #C6A66B;
        }

        /* =====================================
           BOTTOM GLOW
        ===================================== */

        .welcome-bottom-glow {
          position: absolute;
          bottom: 0;
          left: 50%;

          width: 70%;
          height: 1px;

          transform: translateX(-50%);

          background: linear-gradient(
            90deg,
            transparent,
            rgba(198, 166, 107, 0.7),
            rgba(169, 200, 220, 0.45),
            transparent
          );

          box-shadow: 0 0 25px rgba(198, 166, 107, 0.35);
        }

        /* =====================================
           BURN TRANSITION
        ===================================== */

        .welcome-overlay.is-burning .welcome-surface {
          animation: welcomeBurnAway 1.2s
            cubic-bezier(.75, 0, .25, 1) forwards;
        }

        .welcome-overlay.is-burning .welcome-content {
          animation: welcomeTextBurn 1.05s ease-in forwards;
        }

        @keyframes welcomeBurnAway {
          0% {
            clip-path: inset(0 0 0 0);
            filter: brightness(1);
          }

          38% {
            filter: brightness(1.5) sepia(0.25);
          }

          100% {
            clip-path: inset(0 0 100% 0);
            filter: brightness(2.3) sepia(0.6);
          }
        }

        @keyframes welcomeTextBurn {
          0% {
            opacity: 1;
            filter: blur(0) brightness(1);
            transform: scale(1);
          }

          55% {
            opacity: 0.9;
            filter: blur(2px) brightness(2);
            transform: scale(1.025);
          }

          100% {
            opacity: 0;
            filter: blur(15px) brightness(2.5);
            transform: translateY(-18px) scale(1.08);
          }
        }

        /* =====================================
           FIRE EDGE
        ===================================== */

        .welcome-fire-edge {
          position: absolute;

          left: -10%;
          bottom: -85px;

          width: 120%;
          height: 170px;

          border-radius: 50%;

          opacity: 0;

          background: radial-gradient(
            ellipse at center,
            rgba(255, 246, 205, 0.95) 0%,
            rgba(255, 177, 92, 0.85) 12%,
            rgba(250, 92, 46, 0.65) 30%,
            rgba(198, 87, 49, 0.18) 53%,
            transparent 73%
          );

          filter: blur(12px);
          pointer-events: none;
        }

        .welcome-overlay.is-burning .welcome-fire-edge {
          animation: fireEdgeRise 1.2s ease-in forwards;
        }

        @keyframes fireEdgeRise {
          0% {
            opacity: 0;
            transform: translateY(0) scaleY(0.7);
          }

          15% {
            opacity: 1;
          }

          75% {
            opacity: 0.9;
          }

          100% {
            opacity: 0;
            transform: translateY(-110vh) scaleY(1.1);
          }
        }

        /* =====================================
           EMBERS
        ===================================== */

        .welcome-embers {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .welcome-embers span {
          position: absolute;
          bottom: -15px;

          width: var(--particle-size);
          height: calc(var(--particle-size) * 2.4);

          border-radius: 50%;

          background: #FFD49A;

          box-shadow:
            0 0 8px rgba(255, 153, 65, 0.95),
            0 0 18px rgba(255, 90, 35, 0.65);

          opacity: 0;
        }

        .welcome-overlay.is-burning .welcome-embers span {
          animation: emberRise 1.15s ease-out forwards;
        }

        @keyframes emberRise {
          0% {
            opacity: 0;
            transform: translate3d(0, 0, 0) scale(0.5);
          }

          15% {
            opacity: 1;
          }

          100% {
            opacity: 0;
            transform:
              translate3d(var(--drift), -105vh, 0)
              rotate(400deg)
              scale(0.15);
          }
        }

        /* =====================================
           MOBILE
        ===================================== */

        @media (max-width: 640px) {
          .welcome-glow {
            filter: blur(42px);
          }

          .welcome-glow-blue {
            width: 85vw;
            top: -15%;
            right: -35%;
          }

          .welcome-glow-gold {
            width: 75vw;
            bottom: -15%;
            left: -35%;
          }

          .welcome-glow-mist {
            width: 60vw;
          }

          .welcome-orbit-one {
            width: 85vw;
            height: 85vw;
          }

          .welcome-orbit-two {
            width: 110vw;
            height: 110vw;
          }

          .welcome-emblem {
            width: 82px;
            height: 82px;
            margin-top: 30px;
            margin-bottom: 25px;
          }

          .welcome-emblem-diamond {
            width: 47px;
            height: 47px;
          }

          .welcome-title {
            letter-spacing: 5px;
          }

          .welcome-description {
            font-size: 12px;
          }

          .welcome-footer {
            gap: 8px;
            font-size: 8px;
            letter-spacing: 1.4px;
          }

          .welcome-top-label {
            font-size: 8px;
            letter-spacing: 3px;
          }

        }

        /* =====================================
           REDUCED MOTION
        ===================================== */

        @media (prefers-reduced-motion: reduce) {
          .welcome-glow,
          .welcome-orbit,
          .welcome-emblem-ring {
            animation: none !important;
          }

          .welcome-overlay.is-burning .welcome-surface {
            animation: welcomeFadeAway 500ms ease-out forwards;
          }

          .welcome-overlay.is-burning .welcome-content {
            animation: welcomeTextBurn 500ms ease-out forwards;
          }

          .welcome-overlay.is-burning .welcome-fire-edge,
          .welcome-overlay.is-burning .welcome-embers span {
            animation: none !important;
          }

          @keyframes welcomeFadeAway {
            to {
              opacity: 0;
            }
          }
        }
      `}</style>
    </div>
  );
}
