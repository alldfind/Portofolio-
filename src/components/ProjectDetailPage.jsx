
import { useEffect, useLayoutEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { supabase } from "../lib/supabase";
import ProjectDetail from "./ProjectDetail";

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================
  // RESET SCROLL POSITION
  // =========================================

  useLayoutEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [slug]);

  // =========================================
  // FETCH PROJECT DATA
  // =========================================

  useEffect(() => {
    let isActive = true;

    async function fetchProject() {
      setLoading(true);
      setError("");
      setProject(null);

      const { data, error: fetchError } = await supabase
        .from("projects")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .single();

      if (!isActive) return;

      if (fetchError) {
        setError(
          fetchError.code === "PGRST116"
            ? "Proyek tidak ditemukan atau belum dipublikasikan."
            : fetchError.message
        );
      } else {
        setProject(data);
      }

      setLoading(false);
    }

    fetchProject();

    return () => {
      isActive = false;
    };
  }, [slug]);

  // =========================================
  // BACK TO PORTFOLIO
  // =========================================

  const handleBack = () => {
    navigate("/", {
      state: {
        restorePortfolioScroll: true,
      },
    });
  };

  // =========================================
  // RENDER PAGE
  // =========================================

  return (
    <main className="project-detail-page relative isolate min-h-screen overflow-hidden bg-[#101B32]">

      {/* =====================================
          ANIMATED BACKGROUND
      ===================================== */}

      <div
        aria-hidden="true"
        className="project-page-atmosphere absolute inset-0 z-0 overflow-hidden pointer-events-none"
      >
        {/* BLUE GLOW */}
        <div className="project-page-light project-page-light-blue" />

        {/* GOLD GLOW */}
        <div className="project-page-light project-page-light-gold" />

        {/* MIST GLOW */}
        <div className="project-page-light project-page-light-mist" />

        {/* EXTRA BLUE ACCENT */}
        <div className="project-page-light project-page-light-cyan" />
      </div>

      {/* =====================================
          BACKGROUND ANIMATION STYLES
      ===================================== */}

      <style>{`
        .project-detail-page {
          background:
            linear-gradient(
              180deg,
              #101B32 0%,
              #111E36 48%,
              #101B32 100%
            );
        }

        /* BASE ATMOSPHERE */

        .project-page-atmosphere {
          background:
            radial-gradient(
              ellipse 85% 32% at 90% 3%,
              rgba(72, 119, 169, 0.19) 0%,
              transparent 74%
            ),
            radial-gradient(
              ellipse 75% 30% at 0% 42%,
              rgba(198, 166, 107, 0.11) 0%,
              transparent 72%
            ),
            radial-gradient(
              ellipse 90% 35% at 90% 96%,
              rgba(169, 200, 220, 0.13) 0%,
              transparent 74%
            );
        }

        /* BASE LIGHT */

        .project-page-light {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          will-change: transform, opacity;
          filter: blur(28px);
          mix-blend-mode: screen;
        }

        /* BLUE LIGHT */

        .project-page-light-blue {
          width: clamp(25rem, 65vw, 58rem);
          height: clamp(25rem, 65vw, 58rem);

          top: -13rem;
          right: -12rem;

          opacity: 0.85;

          background: radial-gradient(
            circle,
            rgba(74, 139, 202, 0.43) 0%,
            rgba(54, 103, 157, 0.25) 36%,
            rgba(38, 63, 96, 0.09) 58%,
            transparent 74%
          );

          animation: projectBlueFloat 17s ease-in-out infinite alternate;
        }

        /* GOLD LIGHT */

        .project-page-light-gold {
          width: clamp(22rem, 48vw, 44rem);
          height: clamp(22rem, 48vw, 44rem);

          top: 35%;
          left: -12rem;

          opacity: 0.8;

          background: radial-gradient(
            circle,
            rgba(198, 166, 107, 0.29) 0%,
            rgba(198, 166, 107, 0.15) 38%,
            rgba(198, 166, 107, 0.05) 58%,
            transparent 74%
          );

          animation: projectGoldFloat 21s ease-in-out infinite alternate;
        }

        /* MIST LIGHT */

        .project-page-light-mist {
          width: clamp(25rem, 58vw, 50rem);
          height: clamp(25rem, 58vw, 50rem);

          right: -12rem;
          bottom: -12rem;

          opacity: 0.85;

          background: radial-gradient(
            circle,
            rgba(169, 200, 220, 0.30) 0%,
            rgba(122, 169, 198, 0.16) 38%,
            rgba(169, 200, 220, 0.05) 58%,
            transparent 74%
          );

          animation: projectMistFloat 24s ease-in-out infinite alternate;
        }

        /* CYAN ACCENT */

        .project-page-light-cyan {
          width: 25rem;
          height: 25rem;

          top: 66%;
          right: -13rem;

          opacity: 0.55;

          background: radial-gradient(
            circle,
            rgba(68, 155, 205, 0.23) 0%,
            rgba(68, 155, 205, 0.08) 45%,
            transparent 72%
          );

          animation: projectCyanFloat 19s ease-in-out infinite alternate;
        }

        /* =====================================
           ANIMATION
        ===================================== */

        @keyframes projectBlueFloat {
          from {
            transform: translate3d(0, 0, 0) scale(0.94);
            opacity: 0.68;
          }

          to {
            transform: translate3d(-5vw, 7vh, 0) scale(1.13);
            opacity: 1;
          }
        }

        @keyframes projectGoldFloat {
          from {
            transform: translate3d(0, 0, 0) scale(0.96);
            opacity: 0.65;
          }

          to {
            transform: translate3d(7vw, -5vh, 0) scale(1.16);
            opacity: 0.95;
          }
        }

        @keyframes projectMistFloat {
          from {
            transform: translate3d(0, 0, 0) scale(1.08);
            opacity: 0.65;
          }

          to {
            transform: translate3d(-6vw, -7vh, 0) scale(0.94);
            opacity: 1;
          }
        }

        @keyframes projectCyanFloat {
          from {
            transform: translate3d(0, 0, 0) scale(0.92);
          }

          to {
            transform: translate3d(-5vw, -4vh, 0) scale(1.15);
          }
        }

        /* =====================================
           MOBILE RESPONSIVE
        ===================================== */

        @media (max-width: 640px) {

          .project-page-atmosphere {
            background:
              radial-gradient(
                ellipse 110% 28% at 90% 4%,
                rgba(72, 135, 195, 0.24) 0%,
                transparent 76%
              ),
              radial-gradient(
                ellipse 100% 27% at 0% 43%,
                rgba(198, 166, 107, 0.15) 0%,
                transparent 76%
              ),
              radial-gradient(
                ellipse 115% 30% at 100% 96%,
                rgba(169, 200, 220, 0.18) 0%,
                transparent 76%
              );
          }

          .project-page-light {
            filter: blur(21px);
          }

          .project-page-light-blue {
            width: 27rem;
            height: 27rem;

            top: -10rem;
            right: -13rem;

            opacity: 1;
          }

          .project-page-light-gold {
            width: 22rem;
            height: 22rem;

            top: 37%;
            left: -12rem;

            opacity: 0.95;
          }

          .project-page-light-mist {
            width: 26rem;
            height: 26rem;

            right: -14rem;
            bottom: -8rem;

            opacity: 1;
          }

          .project-page-light-cyan {
            width: 20rem;
            height: 20rem;

            top: 68%;
            right: -11rem;

            opacity: 0.75;
          }

          @keyframes projectBlueFloat {
            from {
              transform: translate3d(0, 0, 0) scale(0.96);
              opacity: 0.75;
            }

            to {
              transform: translate3d(-4vw, 4vh, 0) scale(1.12);
              opacity: 1;
            }
          }

          @keyframes projectGoldFloat {
            from {
              transform: translate3d(0, 0, 0) scale(0.95);
              opacity: 0.72;
            }

            to {
              transform: translate3d(5vw, -3vh, 0) scale(1.13);
              opacity: 1;
            }
          }

          @keyframes projectMistFloat {
            from {
              transform: translate3d(0, 0, 0) scale(1.04);
              opacity: 0.72;
            }

            to {
              transform: translate3d(-4vw, -4vh, 0) scale(0.94);
              opacity: 1;
            }
          }

          @keyframes projectCyanFloat {
            from {
              transform: translate3d(0, 0, 0) scale(0.95);
            }

            to {
              transform: translate3d(-4vw, -3vh, 0) scale(1.12);
            }
          }
        }

        /* =====================================
           TABLET
        ===================================== */

        @media (min-width: 641px) and (max-width: 1024px) {
          .project-page-light-blue {
            right: -15rem;
            top: -10rem;
          }

          .project-page-light-gold {
            left: -13rem;
          }

          .project-page-light-mist {
            right: -14rem;
            bottom: -10rem;
          }
        }

        /* =====================================
           ACCESSIBILITY
        ===================================== */

        @media (prefers-reduced-motion: reduce) {
          .project-page-light {
            animation: none !important;
          }
        }
      `}</style>

      {/* =====================================
          FOREGROUND CONTENT
      ===================================== */}

      <div className="relative z-10">

        {/* LOADING */}

        {loading ? (
          <div className="flex min-h-[70vh] items-center justify-center px-6">
            <p className="text-cyan-200">
              Loading project...
            </p>
          </div>

        ) : error || !project ? (

          /* PROJECT NOT FOUND */

          <div className="flex min-h-[70vh] items-center justify-center px-6 py-20">
            <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#0B1B2B]/90 p-8 text-center">

              <h1 className="text-2xl font-bold text-white">
                Project Not Found
              </h1>

              <p className="mt-3 text-sm text-slate-400">
                {error || "Data proyek tidak tersedia."}
              </p>

              <button
                type="button"
                onClick={handleBack}
                className="mt-6 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3 text-sm font-semibold text-[#061321] transition hover:brightness-110"
              >
                Back to Projects
              </button>

            </div>
          </div>

        ) : (

          /* PROJECT DETAIL */

          <ProjectDetail
            project={project}
            onBack={handleBack}
          />

        )}
      </div>
    </main>
  );
}
