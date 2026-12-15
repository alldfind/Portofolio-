import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import FurinaCompanion2D from "./FurinaCompanion2D";

const roles = [
  "Tech Enthusiast",
  "Creative Coder",
  "Web Developer",
];

const skills = ["React", "Javascript", "Node.js", "Tailwind"];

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

  // Home menunggu sinyal selesai dari WelcomeIntro.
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

    // Menangani kasus Home baru di-mount setelah intro selesai.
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
          setDisplayText(currentRole.substring(0, displayText.length + 1));
        } else {
          setDeleting(true);
        }
      } else if (displayText.length > 0) {
        setDisplayText(currentRole.substring(0, displayText.length - 1));
      } else {
        setDeleting(false);
        setRoleIndex((prev) => (prev + 1) % roles.length);
      }
    }, deleting ? 45 : displayText === currentRole ? 1400 : 90);

    return () => clearTimeout(timeout);
  }, [displayText, deleting, roleIndex]);

  const professionWords = (
    settings.profession || "Frontend Developer"
  )
    .trim()
    .split(/\s+/);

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-8 w-full items-center">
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
            {settings.home_bio ||
              "Building digital experiences through creativity, technology, and continuous learning."}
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
                <svg viewBox="0 0 24 24" className="w-[19px] h-[19px]" aria-hidden="true">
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
                <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" aria-hidden="true">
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
                <svg viewBox="0 0 24 24" className="w-[19px] h-[19px]" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
                  <circle cx="12" cy="12" r="4.1" stroke="currentColor" strokeWidth="1.8" />
                  <circle cx="17.5" cy="6.5" r="1.15" fill="currentColor" />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* RIGHT SIDE - 2D FURINA COMPANION */}
        <div className="home-reveal-right relative flex min-h-[390px] items-center justify-center md:min-h-[500px] lg:min-h-[540px]">
          <FurinaCompanion2D active={welcomeComplete} />
        </div>
      </div>
    </section>
  );
}
