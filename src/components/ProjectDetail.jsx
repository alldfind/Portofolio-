import {
  ArrowLeft,
  ExternalLink,
  Code2,
  Layers,
  Star,
} from "lucide-react";

import useScrollReveal from "../hooks/useScrollReveal";

/* ------------------------------------------------------------------ */
/* ANIMATED BACKGROUND                                                 */
/* Hanya memakai warna tema: #101B32, #263F60, #A9C8DC, #C6A66B.       */
/* Memakai position: fixed sehingga selalu menutupi layar, berapa pun  */
/* panjang konten (data proyek bisa bertambah dari admin) dan tidak    */
/* bergantung pada struktur scroll/overflow di app.                    */
/* Tanpa JavaScript dan tanpa interaksi kursor; animasi hanya          */
/* transform/opacity agar ringan di GPU.                               */
/* ------------------------------------------------------------------ */

const PARTICLES = [
  { left: 5, size: 4, duration: 28, delay: -6, drift: 28, shape: "dot", tone: "gold" },
  { left: 12, size: 7, duration: 34, delay: -19, drift: -34, shape: "diamond", tone: "gold" },
  { left: 19, size: 3, duration: 24, delay: -2, drift: 20, shape: "dot", tone: "ice" },
  { left: 27, size: 5, duration: 31, delay: -13, drift: -22, shape: "dot", tone: "gold" },
  { left: 34, size: 8, duration: 38, delay: -25, drift: 40, shape: "diamond", tone: "ice" },
  { left: 41, size: 3, duration: 26, delay: -9, drift: -16, shape: "dot", tone: "ice" },
  { left: 48, size: 5, duration: 33, delay: -17, drift: 24, shape: "dot", tone: "gold" },
  { left: 55, size: 6, duration: 36, delay: -4, drift: -30, shape: "diamond", tone: "gold" },
  { left: 62, size: 4, duration: 27, delay: -21, drift: 18, shape: "dot", tone: "ice" },
  { left: 69, size: 3, duration: 30, delay: -11, drift: -26, shape: "dot", tone: "gold" },
  { left: 76, size: 7, duration: 40, delay: -28, drift: 32, shape: "diamond", tone: "ice" },
  { left: 83, size: 4, duration: 25, delay: -7, drift: -18, shape: "dot", tone: "gold" },
  { left: 90, size: 5, duration: 32, delay: -15, drift: 22, shape: "dot", tone: "ice" },
  { left: 95, size: 6, duration: 37, delay: -23, drift: -28, shape: "diamond", tone: "gold" },
  { left: 23, size: 4, duration: 29, delay: -31, drift: 26, shape: "dot", tone: "ice" },
  { left: 72, size: 3, duration: 35, delay: -1, drift: -20, shape: "dot", tone: "gold" },
];

function ProjectBackground() {
  return (
    <div className="pd-bg" aria-hidden="true">
      <style>{`
        .pd-bg {
          position: fixed;
          inset: 0;
          z-index: -10;
          overflow: hidden;
          pointer-events: none;
          animation: pdFadeIn 1.4s ease both;
        }

        .pd-grid {
          position: absolute;
          top: -64px;
          left: 0;
          right: 0;
          bottom: 0;
          background-image:
            linear-gradient(rgba(169,200,220,.055) 1px, transparent 1px),
            linear-gradient(90deg, rgba(169,200,220,.055) 1px, transparent 1px);
          background-size: 64px 64px;
          -webkit-mask-image: radial-gradient(ellipse at 50% 35%, #000 15%, transparent 72%);
          mask-image: radial-gradient(ellipse at 50% 35%, #000 15%, transparent 72%);
          animation: pdGrid 28s linear infinite;
          will-change: transform;
        }

        .pd-orb {
          position: absolute;
          aspect-ratio: 1;
          border-radius: 50%;
          will-change: transform;
        }
        .pd-orb--blue {
          width: min(62vw, 760px);
          top: -18%;
          left: -14%;
          background: radial-gradient(circle, rgba(76,139,190,.26) 0%, rgba(38,63,96,.14) 42%, transparent 70%);
          animation: pdOrbA 26s ease-in-out infinite alternate;
        }
        .pd-orb--gold {
          width: min(46vw, 560px);
          right: -10%;
          top: 34%;
          background: radial-gradient(circle, rgba(198,166,107,.16) 0%, rgba(198,166,107,.05) 45%, transparent 70%);
          animation: pdOrbB 32s ease-in-out infinite alternate;
        }
        .pd-orb--ice {
          width: min(54vw, 640px);
          left: 18%;
          bottom: -26%;
          background: radial-gradient(circle, rgba(169,200,220,.14) 0%, rgba(38,63,96,.10) 48%, transparent 72%);
          animation: pdOrbC 38s ease-in-out infinite alternate;
        }

        .pd-beam {
          position: absolute;
          top: -20%;
          left: -30%;
          width: 26vw;
          height: 140%;
          background: linear-gradient(90deg, transparent, rgba(169,200,220,.05), transparent);
          transform: translate3d(0, 0, 0) rotate(18deg);
          animation: pdBeam 24s ease-in-out infinite alternate;
          will-change: transform;
        }

        .pd-ring {
          position: absolute;
          top: 6%;
          right: -12%;
          width: min(72vmin, 640px);
          aspect-ratio: 1;
          border: 1px solid rgba(169,200,220,.10);
          border-radius: 50%;
          animation: pdSpin 140s linear infinite;
          will-change: transform;
        }
        .pd-ring::before {
          content: "";
          position: absolute;
          inset: 9%;
          border: 1px dashed rgba(198,166,107,.16);
          border-radius: 50%;
          animation: pdSpinReverse 100s linear infinite;
        }
        .pd-ring::after {
          content: "";
          position: absolute;
          top: -4px;
          left: 50%;
          width: 8px;
          height: 8px;
          margin-left: -4px;
          border: 1px solid rgba(198,166,107,.55);
          background: rgba(198,166,107,.15);
          transform: rotate(45deg);
        }
        .pd-ring--b {
          top: auto;
          right: auto;
          bottom: -8%;
          left: -14%;
          width: min(54vmin, 480px);
          animation-direction: reverse;
          animation-duration: 180s;
        }

        .pd-particle {
          position: absolute;
          bottom: -16px;
          left: calc(var(--pd-left) * 1%);
          width: calc(var(--pd-size) * 1px);
          height: calc(var(--pd-size) * 1px);
          opacity: 0;
          animation: pdRise calc(var(--pd-duration) * 1s) linear calc(var(--pd-delay) * 1s) infinite;
          will-change: transform, opacity;
        }
        .pd-particle--dot { border-radius: 50%; background: currentColor; }
        .pd-particle--diamond { rotate: 45deg; border: 1px solid currentColor; }
        .pd-particle--gold { color: rgba(198,166,107,.75); }
        .pd-particle--ice { color: rgba(169,200,220,.65); }

        .pd-vignette {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at 50% 40%, transparent 60%, rgba(16,27,50,.3) 100%);
        }

        @keyframes pdFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pdGrid { to { transform: translate3d(0, 64px, 0); } }
        @keyframes pdSpin { to { transform: rotate(360deg); } }
        @keyframes pdSpinReverse { to { transform: rotate(-360deg); } }
        @keyframes pdOrbA {
          0% { transform: translate3d(0, 0, 0) scale(1); }
          100% { transform: translate3d(14%, 10%, 0) scale(1.12); }
        }
        @keyframes pdOrbB {
          0% { transform: translate3d(0, 0, 0) scale(1.05); }
          100% { transform: translate3d(-18%, -12%, 0) scale(.92); }
        }
        @keyframes pdOrbC {
          0% { transform: translate3d(0, 0, 0) scale(.95); }
          100% { transform: translate3d(16%, -14%, 0) scale(1.1); }
        }
        @keyframes pdBeam {
          0% { transform: translate3d(0, 0, 0) rotate(18deg); }
          100% { transform: translate3d(440%, 0, 0) rotate(18deg); }
        }
        @keyframes pdRise {
          0% { transform: translate3d(0, 0, 0); opacity: 0; }
          10% { opacity: .7; }
          90% { opacity: .5; }
          100% { transform: translate3d(var(--pd-drift), -105vh, 0); opacity: 0; }
        }

        @media (max-width: 767px) {
          .pd-particles .pd-particle:nth-child(n+9),
          .pd-ring--b { display: none; }
          .pd-orb--blue { width: 92vw; }
        }

        @media (prefers-reduced-motion: reduce) {
          .pd-bg,
          .pd-grid,
          .pd-orb,
          .pd-beam,
          .pd-ring,
          .pd-ring::before { animation: none !important; }
          .pd-particles { display: none; }
        }
      `}</style>

      <div className="pd-grid" />
      <span className="pd-orb pd-orb--blue" />
      <span className="pd-orb pd-orb--gold" />
      <span className="pd-orb pd-orb--ice" />
      <div className="pd-beam" />
      <div className="pd-ring" />
      <div className="pd-ring pd-ring--b" />

      <div className="pd-particles">
        {PARTICLES.map((particle, index) => (
          <span
            key={index}
            className={`pd-particle pd-particle--${particle.shape} pd-particle--${particle.tone}`}
            style={{
              "--pd-left": particle.left,
              "--pd-size": particle.size,
              "--pd-duration": particle.duration,
              "--pd-delay": particle.delay,
              "--pd-drift": `${particle.drift}px`,
            }}
          />
        ))}
      </div>

      <div className="pd-vignette" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PROJECT DETAIL                                                      */
/* ------------------------------------------------------------------ */

export default function ProjectDetail({ project, onBack }) {
  const breadcrumbReveal = useScrollReveal({
    direction: "top",
    duration: 750,
    distance: 25,
    threshold: 0.1,
  });

  const titleReveal = useScrollReveal({
    direction: "left",
    duration: 850,
    distance: 45,
    threshold: 0.1,
  });

  const descriptionReveal = useScrollReveal({
    direction: "bottom",
    duration: 850,
    delay: 100,
    distance: 35,
    threshold: 0.1,
  });

  const statsReveal = useScrollReveal({
    direction: "left",
    duration: 850,
    delay: 120,
    distance: 35,
    threshold: 0.1,
  });

  const actionsReveal = useScrollReveal({
    direction: "bottom",
    duration: 800,
    delay: 100,
    distance: 30,
    threshold: 0.1,
  });

  const technologiesReveal = useScrollReveal({
    direction: "bottom",
    duration: 850,
    distance: 35,
    threshold: 0.1,
  });

  const imageReveal = useScrollReveal({
    direction: "right",
    duration: 950,
    distance: 55,
    threshold: 0.1,
  });

  const featuresReveal = useScrollReveal({
    direction: "bottom",
    duration: 850,
    delay: 120,
    distance: 40,
    threshold: 0.1,
  });

  if (!project) return null;

  const technologies = project.technologies || [];
  const features = project.features || [];

  return (
    <section className="relative z-10 min-h-screen px-6 md:px-10 lg:px-16 pt-10 md:pt-14 pb-20">
      <ProjectBackground />

      <div className="max-w-7xl mx-auto">

        {/* BREADCRUMB */}
        <div
          ref={breadcrumbReveal}
          className="flex flex-wrap items-center gap-3 mb-10 text-sm"
        >
          <button
            onClick={onBack}
            className="
              flex items-center gap-2
              px-4 py-2 rounded-lg
              border border-[#A9C8DC]/20
              bg-[#263F60]/25
              text-[#B9C7D5]
              hover:text-[#C6A66B]
              hover:border-[#C6A66B]/50
              hover:bg-[#263F60]/50
              transition-all duration-300
            "
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <span className="text-[#8296AA]">Projects</span>
          <span className="text-[#C6A66B]/60">›</span>

          <span className="text-[#C6A66B] truncate max-w-[200px] md:max-w-none">
            {project.title}
          </span>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-start">

          {/* LEFT COLUMN */}
          <div>

            {/* TITLE */}
            <div ref={titleReveal}>
              <p className="flex items-center gap-2 mb-4 text-xs font-semibold tracking-[0.2em] uppercase text-[#C6A66B]">
                <span className="w-7 h-px bg-[#C6A66B]" />
                Project Overview
              </p>

              <h1 className="
                text-4xl md:text-5xl lg:text-6xl
                font-semibold tracking-tight
                leading-[1.1]
                text-[#E8E8E3]
                break-words
              ">
                {project.title}
              </h1>

              <div className="flex items-center gap-2 mt-6 mb-7">
                <span className="w-12 h-[2px] bg-[#C6A66B]" />
                <span className="w-2 h-2 rotate-45 border border-[#C6A66B]" />
                <span className="w-7 h-px bg-[#A9C8DC]/35" />
              </div>
            </div>

            {/* DESCRIPTION */}
            <div ref={descriptionReveal}>
              <p className="
                text-[#B9C7D5]
                text-base
                leading-[1.9]
                whitespace-pre-line
              ">
                {project.long_description ||
                  project.description ||
                  "Belum ada deskripsi proyek."}
              </p>
            </div>

            {/* STATISTICS */}
            <div
              ref={statsReveal}
              className="
                grid grid-cols-2 gap-3
                mt-8 p-3
                rounded-xl
                border border-[#A9C8DC]/15
                bg-[#263F60]/20
              "
            >
              <div className="
                flex items-center gap-3
                p-3 rounded-lg
                bg-[#101B32]/80
                border border-[#A9C8DC]/10
              ">
                <div className="
                  p-2 rounded-lg
                  bg-[#263F60]/60
                  text-[#C6A66B]
                  border border-[#C6A66B]/15
                ">
                  <Code2 size={20} />
                </div>

                <div>
                  <p className="text-xl font-semibold text-[#E8E8E3]">
                    {technologies.length}
                  </p>
                  <p className="text-xs text-[#8296AA]">
                    Total Teknologi
                  </p>
                </div>
              </div>

              <div className="
                flex items-center gap-3
                p-3 rounded-lg
                bg-[#101B32]/80
                border border-[#A9C8DC]/10
              ">
                <div className="
                  p-2 rounded-lg
                  bg-[#263F60]/60
                  text-[#A9C8DC]
                  border border-[#A9C8DC]/15
                ">
                  <Layers size={20} />
                </div>

                <div>
                  <p className="text-xl font-semibold text-[#E8E8E3]">
                    {features.length}
                  </p>
                  <p className="text-xs text-[#8296AA]">
                    Fitur Utama
                  </p>
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div ref={actionsReveal} className="flex flex-wrap gap-3 mt-7">

              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    flex items-center gap-2
                    px-6 py-3 rounded-lg
                    bg-[#C6A66B]
                    text-[#101B32]
                    font-semibold text-sm
                    hover:bg-[#D6BB89]
                    hover:-translate-y-0.5
                    transition-all duration-300
                  "
                >
                  <ExternalLink size={17} />
                  Live Demo
                </a>
              )}

              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    flex items-center gap-2
                    px-6 py-3 rounded-lg
                    border border-[#A9C8DC]/25
                    bg-[#263F60]/25
                    text-[#E8E8E3]
                    font-semibold text-sm
                    hover:border-[#C6A66B]/55
                    hover:text-[#C6A66B]
                    hover:bg-[#263F60]/50
                    hover:-translate-y-0.5
                    transition-all duration-300
                  "
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-[18px] w-[18px]"
                    aria-hidden="true"
                  >
                    <path
                      fill="currentColor"
                      d="M12 1.4a10.6 10.6 0 0 0-3.35 20.66c.53.1.72-.23.72-.51v-1.82c-2.94.64-3.56-1.25-3.56-1.25-.48-1.22-1.17-1.55-1.17-1.55-.96-.66.07-.65.07-.65 1.06.08 1.62 1.09 1.62 1.09.94 1.61 2.47 1.15 3.07.88.1-.68.37-1.15.67-1.42-2.35-.27-4.82-1.18-4.82-5.23 0-1.15.41-2.1 1.09-2.84-.11-.27-.47-1.35.1-2.8 0 0 .89-.29 2.91 1.08a10.1 10.1 0 0 1 5.3 0c2.02-1.37 2.91-1.08 2.91-1.08.57 1.45.21 2.53.1 2.8.68.74 1.09 1.69 1.09 2.84 0 4.06-2.47 4.95-4.83 5.22.38.33.72.97.72 1.96v2.91c0 .28.19.61.73.51A10.6 10.6 0 0 0 12 1.4z"
                    />
                  </svg>
                  GitHub
                </a>
              )}
            </div>

            {/* TECHNOLOGIES */}
            <div ref={technologiesReveal} className="mt-10">
              <h2 className="
                flex items-center gap-3
                text-lg font-semibold
                text-[#E8E8E3] mb-5
              ">
                <Code2 size={19} className="text-[#C6A66B]" />
                Technologies Used
              </h2>

              <div className="flex flex-wrap gap-2">
                {technologies.map((tech, index) => (
                  <span
                    key={index}
                    className="
                      flex items-center gap-2
                      px-3 py-2 rounded-lg
                      border border-[#A9C8DC]/15
                      bg-[#263F60]/30
                      text-sm text-[#B9C7D5]
                      transition-colors duration-300
                      hover:border-[#C6A66B]/45
                      hover:text-[#C6A66B]
                    "
                  >
                    <Layers size={14} className="text-[#C6A66B]" />
                    {tech}
                  </span>
                ))}

                {technologies.length === 0 && (
                  <p className="text-sm text-[#8296AA]">
                    Belum ada teknologi.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-7">

            {/* PROJECT IMAGE */}
            <div
              ref={imageReveal}
              className="
                overflow-hidden rounded-xl
                border border-[#A9C8DC]/20
                bg-[#101B32]
                shadow-[0_16px_45px_rgba(0,0,0,0.22)]
              "
            >
              {project.image_url ? (
                <img
                  src={project.image_url}
                  alt={project.title}
                  loading="eager"
                  className="
                    block w-full aspect-video
                    object-cover
                    transition-transform duration-700
                    hover:scale-[1.025]
                  "
                />
              ) : (
                <div className="
                  w-full aspect-video
                  flex items-center justify-center
                  text-[#A9C8DC]/40
                ">
                  <Code2 size={55} />
                </div>
              )}
            </div>

            {/* KEY FEATURES */}
            <div
              ref={featuresReveal}
              className="
                rounded-xl
                border border-[#A9C8DC]/15
                bg-[#263F60]/25
                p-6 md:p-7
              "
            >
              <div className="flex items-center gap-3 mb-7">
                <div className="
                  flex items-center justify-center
                  w-9 h-9 rounded-lg
                  border border-[#C6A66B]/20
                  bg-[#101B32]/70
                  text-[#C6A66B]
                ">
                  <Star size={18} />
                </div>

                <h2 className="text-lg font-semibold text-[#E8E8E3]">
                  Key Features
                </h2>
              </div>

              <div className="space-y-5">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="
                      flex items-start gap-3
                      text-sm leading-relaxed
                      text-[#B9C7D5]
                    "
                  >
                    <span className="
                      w-1.5 h-1.5 mt-[7px]
                      rounded-full
                      bg-[#C6A66B]
                      shrink-0
                    " />
                    {feature}
                  </div>
                ))}

                {features.length === 0 && (
                  <p className="text-sm text-[#8296AA]">
                    Belum ada fitur yang ditambahkan.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}