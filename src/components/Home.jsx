
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const roles = [
  "Tech Enthusiast",
  "Creative Coder",
  "Web Developer",
];

const skills = ["React", "Javascript", "Node.js", "Tailwind"];

const floatingTech = [
  { label: "React", position: "top-[12%] left-[8%]" },
  { label: "JS", position: "top-[17%] right-[8%]" },
  { label: "HTML", position: "bottom-[24%] left-[3%]" },
  { label: "CSS", position: "bottom-[15%] right-[5%]" },
];

const defaultSettings = {
  full_name: "",
  profession: "",
  home_bio: "",
  github_url: "",
  linkedin_url: "",
  instagram_url: "",
};

export default function Home() {
  const [settings, setSettings] = useState(defaultSettings);
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [isWorkspaceHovered, setIsWorkspaceHovered] = useState(false);
  const [activeTech, setActiveTech] = useState("");

  // Home menunggu sinyal selesai dari WelcomeIntro.
  // Data attribute menjaga status tetap terbaca jika Home baru dipasang
  // setelah pengunjung berpindah route di dalam aplikasi.
  const [welcomeComplete, setWelcomeComplete] = useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.dataset.portfolioWelcomeComplete === "true"
  );

  useEffect(() => {
    const handleWelcomeComplete = () => setWelcomeComplete(true);

    window.addEventListener(
      "portfolio:welcome-complete",
      handleWelcomeComplete
    );

    // Menangani kasus Home baru di-mount setelah intro selesai,
    // misalnya pengunjung pertama kali membuka halaman detail proyek.
    if (
      document.documentElement.dataset.portfolioWelcomeComplete === "true"
    ) {
      setWelcomeComplete(true);
    }

    return () => {
      window.removeEventListener(
        "portfolio:welcome-complete",
        handleWelcomeComplete
      );
    };
  }, []);

  // FETCH SETTINGS DARI SUPABASE
  useEffect(() => {
    let isMounted = true;

    async function fetchSettings() {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        console.error("Gagal mengambil settings:", error.message);
        return;
      }

      if (isMounted && data) {
        setSettings({
          ...defaultSettings,
          ...data,
          // Fallback ke kolom bio lama untuk data sebelum migrasi.
          home_bio: data.home_bio || data.bio || "",
        });
      }
    }

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  // TYPING EFFECT
  useEffect(() => {
    const currentRole = roles[roleIndex];

    const timeout = setTimeout(() => {
      if (!deleting) {
        if (displayText.length < currentRole.length) {
          setDisplayText(
            currentRole.substring(0, displayText.length + 1)
          );
        } else {
          setDeleting(true);
        }
      } else {
        if (displayText.length > 0) {
          setDisplayText(
            currentRole.substring(0, displayText.length - 1)
          );
        } else {
          setDeleting(false);
          setRoleIndex((prev) => (prev + 1) % roles.length);
        }
      }
    }, deleting ? 45 : displayText === currentRole ? 1400 : 90);

    return () => clearTimeout(timeout);
  }, [displayText, deleting, roleIndex]);

  // WORKSPACE INTERACTION
  const handleWorkspaceMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    setPointer({
      x: (0.5 - y) * 9,
      y: (x - 0.5) * 11,
    });
  };

  const resetWorkspacePointer = () => {
    setPointer({ x: 0, y: 0 });
    setIsWorkspaceHovered(false);
    setActiveTech("");
  };

  const professionWords = (
    settings.profession || "Frontend Developer"
  ).trim().split(/\s+/);

  const firstProfession = professionWords[0];
  const remainingProfession = professionWords.slice(1).join(" ");

  return (
    <section
      id="home"
      className={`relative z-10 min-h-screen max-w-7xl mx-auto px-6 md:px-10 lg:px-16 pt-28 pb-16 flex items-center scroll-mt-20 ${
        welcomeComplete ? "home-reveal-ready" : "home-reveal-pending"
      }`}
    >
      <style>{`
        @keyframes workspaceFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -10px, 0); }
        }

        @keyframes techBob {
          0%, 100% { translate: 0 0; }
          50% { translate: 0 -6px; }
        }

        @keyframes cursorBlink {
          0%, 45%, 100% { opacity: 1; }
          50%, 95% { opacity: 0; }
        }

        /* Home baru diperlihatkan setelah WelcomeIntro selesai. */
        .home-reveal-pending .home-reveal-left,
        .home-reveal-pending .home-reveal-right {
          visibility: hidden;
          opacity: 0;
        }

        .home-reveal-ready .home-reveal-left {
          animation: homeRevealFromLeft 950ms cubic-bezier(.16, 1, .3, 1) 80ms both;
        }

        .home-reveal-ready .home-reveal-right {
          animation: homeRevealFromRight 1100ms cubic-bezier(.16, 1, .3, 1) 230ms both;
        }

        @keyframes homeRevealFromLeft {
          from {
            opacity: 0;
            visibility: visible;
            transform: translate3d(-48px, 0, 0);
            filter: blur(10px);
          }
          to {
            opacity: 1;
            visibility: visible;
            transform: translate3d(0, 0, 0);
            filter: blur(0);
          }
        }

        @keyframes homeRevealFromRight {
          from {
            opacity: 0;
            visibility: visible;
            transform: translate3d(48px, 12px, 0) scale(.97);
            filter: blur(10px);
          }
          to {
            opacity: 1;
            visibility: visible;
            transform: translate3d(0, 0, 0) scale(1);
            filter: blur(0);
          }
        }

        .workspace-float {
          animation: workspaceFloat 7s ease-in-out infinite;
        }

        .workspace-tech {
          animation: techBob 5s ease-in-out infinite;
        }

        .workspace-tech:nth-of-type(2) {
          animation-delay: .7s;
        }

        .workspace-tech:nth-of-type(3) {
          animation-delay: 1.3s;
        }

        .workspace-tech:nth-of-type(4) {
          animation-delay: 1.9s;
        }

        .home-cursor {
          animation: cursorBlink 1s step-end infinite;
        }

        .home-social {
          transition: all .3s ease;
        }

        .home-social:hover {
          color: #C6A66B;
          border-color: #C6A66B;
          transform: translateY(-3px);
        }

        .home-social:focus-visible {
          outline: 2px solid #C6A66B;
          outline-offset: 3px;
          color: #C6A66B;
          border-color: #C6A66B;
        }

        @media (prefers-reduced-motion: reduce) {
          .workspace-float,
          .workspace-tech,
          .home-cursor {
            animation: none !important;
          }

          .home-reveal-ready .home-reveal-left,
          .home-reveal-ready .home-reveal-right {
            animation: none !important;
            opacity: 1;
            visibility: visible;
            filter: none;
            transform: none;
          }
        }
      `}</style>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-6 w-full items-center">

        {/* LEFT CONTENT */}
        <div className="home-reveal-left max-w-xl relative z-10">

          {/* INTRO LABEL */}
          <div className="inline-flex items-center gap-3 text-[#C6A66B] text-xs md:text-sm tracking-[0.2em] uppercase">
            <span className="w-8 h-px bg-[#C6A66B]" />
            Digital Craft & Development
          </div>

          {/* MAIN HEADING */}
          <h1 className="mt-7 text-5xl md:text-6xl lg:text-7xl font-semibold leading-[1.08] tracking-tight text-[#E8E8E3]">
            {firstProfession}

            {remainingProfession && (
              <span className="block mt-2 text-[#A9C8DC]">
                {remainingProfession}
              </span>
            )}
          </h1>

          {/* TYPING ROLE */}
          <div className="mt-7 flex items-center gap-3 text-lg md:text-xl font-medium text-[#C6A66B] min-h-9">
            <span className="w-6 h-px bg-[#C6A66B]/70" />

            <span>{displayText}</span>

            <span className="home-cursor inline-block w-px h-6 bg-[#C6A66B]" />
          </div>

          {/* BIO */}
          <p className="mt-6 max-w-lg text-[#AAB8C7] text-base md:text-lg leading-[1.9]">
            {settings.home_bio || "Building digital experiences through creativity, technology, and continuous learning."}
          </p>

          {/* SKILLS */}
          <div className="flex flex-wrap gap-2.5 mt-7">
            {skills.map((skill) => (
              <span
                key={skill}
                className="px-4 py-2 rounded-md text-xs md:text-sm tracking-wide text-[#C9D5DF] border border-[#A9C8DC]/20 bg-[#263F60]/25 hover:border-[#C6A66B]/60 hover:text-[#E8E8E3] transition-all duration-300 cursor-default"
              >
                {skill}
              </span>
            ))}
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap gap-4 mt-9">
            <a
              href="#portfolio"
              className="group flex items-center gap-4 px-7 py-3.5 rounded-md bg-[#C6A66B] text-[#101B32] border border-[#C6A66B] text-sm font-semibold tracking-wide hover:bg-[#D6BB89] hover:border-[#D6BB89] transition-all duration-300"
            >
              Explore Projects

              <span className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                ↗
              </span>
            </a>

            <a
              href="#contact"
              className="group flex items-center gap-4 px-7 py-3.5 rounded-md border border-[#A9C8DC]/30 text-[#E8E8E3] text-sm font-medium tracking-wide hover:border-[#C6A66B] hover:text-[#C6A66B] transition-all duration-300"
            >
              Contact Me

              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </a>
          </div>

          {/* SOCIAL LINKS */}
          <div className="flex items-center gap-3 mt-10">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#8296AA] mr-2">
              Find me
            </span>

            {settings.github_url && (
              <a
                href={settings.github_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="home-social w-10 h-10 flex items-center justify-center rounded-md border border-[#A9C8DC]/20 text-[#B9C7D5]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[19px] h-[19px]"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M12 1.4a10.6 10.6 0 0 0-3.35 20.66c.53.1.72-.23.72-.51v-1.82c-2.94.64-3.56-1.25-3.56-1.25-.48-1.22-1.17-1.55-1.17-1.55-.96-.66.07-.65.07-.65 1.06.08 1.62 1.09 1.62 1.09.94 1.61 2.47 1.15 3.07.88.1-.68.37-1.15.67-1.42-2.35-.27-4.82-1.18-4.82-5.23 0-1.15.41-2.1 1.09-2.84-.11-.27-.47-1.35.1-2.8 0 0 .89-.29 2.91 1.08a10.1 10.1 0 0 1 5.3 0c2.02-1.37 2.91-1.08 2.91-1.08.57 1.45.21 2.53.1 2.8.68.74 1.09 1.69 1.09 2.84 0 4.06-2.47 4.95-4.83 5.22.38.33.72.97.72 1.96v2.91c0 .28.19.61.73.51A10.6 10.6 0 0 0 12 1.4z"
                  />
                </svg>
              </a>
            )}

            {settings.linkedin_url && (
              <a
                href={settings.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="home-social w-10 h-10 flex items-center justify-center rounded-md border border-[#A9C8DC]/20 text-[#B9C7D5]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[18px] h-[18px]"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5ZM7.1 20.45H3.55V9H7.1v11.45ZM5.33 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM20.45 20.45H16.9v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.37V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.59 0 4.26 2.36 4.26 5.43v6.31Z"
                  />
                </svg>
              </a>
            )}

            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="home-social w-10 h-10 flex items-center justify-center rounded-md border border-[#A9C8DC]/20 text-[#B9C7D5]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[19px] h-[19px]"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="3"
                    width="18"
                    height="18"
                    rx="5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="4.1"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* RIGHT SIDE - DEVELOPER WORKSPACE */}
        <div
          className="home-reveal-right relative hidden md:flex min-h-[420px] lg:min-h-[570px] items-center justify-center [perspective:1200px]"
          aria-label="Interactive developer workspace illustration"
          onMouseEnter={() => setIsWorkspaceHovered(true)}
          onMouseMove={handleWorkspaceMove}
          onMouseLeave={resetWorkspacePointer}
        >
          {/* SUBTLE BACKGROUND DECORATION */}
          <div className="absolute inset-[15%] rounded-full bg-[#263F60]/25 blur-[80px]" />

          <div className="absolute w-[72%] aspect-square rounded-full border border-[#A9C8DC]/10" />
          <div className="absolute w-[58%] aspect-square rounded-full border border-[#C6A66B]/10" />

          {/* WORKSPACE IMAGE */}
          <div
            className="workspace-float relative z-10 w-full max-w-[680px] cursor-pointer"
            style={{
              transform: `rotateX(${pointer.x}deg) rotateY(${pointer.y}deg) scale(${isWorkspaceHovered ? 1.025 : 1})`,
              transition: isWorkspaceHovered
                ? "transform 150ms ease-out, filter 350ms ease"
                : "transform 650ms cubic-bezier(.2,.8,.2,1), filter 350ms ease",
              filter: isWorkspaceHovered
                ? "drop-shadow(0 24px 45px rgba(16,27,50,.35))"
                : "drop-shadow(0 18px 35px rgba(16,27,50,.2))",
              transformStyle: "preserve-3d",
            }}
          >
            <img
              src="/images/developer-workspace.png"
              alt="Ilustrasi ruang kerja developer"
              className="w-full h-auto select-none object-contain"
              draggable="false"
              loading="eager"
              fetchPriority="high"
            />
          </div>

          {/* FLOATING TECH LABELS */}
          {floatingTech.map((tech) => (
            <button
              key={tech.label}
              type="button"
              onMouseEnter={() => setActiveTech(tech.label)}
              onMouseLeave={() => setActiveTech("")}
              onFocus={() => setActiveTech(tech.label)}
              onBlur={() => setActiveTech("")}
              onClick={() =>
                setActiveTech((current) =>
                  current === tech.label ? "" : tech.label
                )
              }
              className={`workspace-tech absolute ${tech.position} z-20 rounded-md border px-3 py-2 text-xs font-semibold tracking-wide backdrop-blur-xl transition-all duration-300 ${
                activeTech === tech.label
                  ? "border-[#C6A66B] bg-[#263F60] text-[#E8E8E3] shadow-[0_8px_24px_rgba(0,0,0,.2)] scale-105"
                  : "border-[#A9C8DC]/25 bg-[#101B32]/90 text-[#C9D5DF] hover:border-[#C6A66B]/60"
              }`}
              aria-pressed={activeTech === tech.label}
            >
              {tech.label}
            </button>
          ))}

          {/* SMALL DECORATIVE DETAILS */}
          <div className="absolute top-[10%] right-[22%] w-2 h-2 rounded-full bg-[#C6A66B]/70" />
          <div className="absolute bottom-[18%] left-[20%] w-1.5 h-1.5 rounded-full bg-[#A9C8DC]/70" />
          <div className="absolute top-[38%] left-[12%] w-1 h-1 rounded-full bg-[#C6A66B]/60" />
        </div>
      </div>
    </section>
  );
}
