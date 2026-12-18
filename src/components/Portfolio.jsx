
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Code2,
  Award,
  Boxes,
  ExternalLink,
  RefreshCw,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import useScrollReveal from "../hooks/useScrollReveal";

const tabs = [
  { id: "projects", label: "Projects", icon: Code2 },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "tech", label: "Tech Stack", icon: Boxes },
];

function RevealItem({ children, index = 0, direction = "bottom" }) {
  const revealRef = useScrollReveal({
    direction,
    duration: 850,
    delay: (index % 3) * 130,
    distance: 45,
    threshold: 0.12,
  });

  return (
    <div ref={revealRef} className="h-full">
      {children}
    </div>
  );
}

export default function Portfolio() {
  const headerReveal = useScrollReveal({
    direction: "bottom",
    duration: 900,
    distance: 40,
  });

  const tabsReveal = useScrollReveal({
    direction: "top",
    duration: 850,
    distance: 35,
  });

  const [activeTab, setActiveTab] = useState(() => {
    const savedTab = sessionStorage.getItem("portfolioActiveTab");

    return ["projects", "certificates", "tech"].includes(savedTab)
      ? savedTab
      : "projects";
  });

  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [techStack, setTechStack] = useState([]);

  // Only certificates with an image can be opened in the lightbox.
  const imageCertificates = certificates.filter(
    (certificate) => Boolean(certificate.image_url)
  );

  const [selectedCertificateIndex, setSelectedCertificateIndex] = useState(null);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [showAllCertificates, setShowAllCertificates] = useState(false);

  const visibleProjects = showAllProjects ? projects : projects.slice(0, 6);
  const visibleCertificates = showAllCertificates ? certificates : certificates.slice(0, 6);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH PORTFOLIO DATA
  useEffect(() => {
    async function fetchPortfolio() {
      setLoading(true);
      setError("");

      const [
        projectResult,
        certificateResult,
        techResult,
      ] = await Promise.all([
        supabase
          .from("projects")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true }),

        supabase
          .from("certificates")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true }),

        supabase
          .from("tech_stack")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true }),
      ]);

      const firstError =
        projectResult.error ||
        certificateResult.error ||
        techResult.error;

      if (firstError) {
        setError(firstError.message);
        setLoading(false);
        return;
      }

      setProjects(projectResult.data || []);
      setCertificates(certificateResult.data || []);
      setTechStack(techResult.data || []);

      setLoading(false);
    }

    fetchPortfolio();
  }, []);

  // Hide the site navbar while the certificate viewer is open.
  useEffect(() => {
    if (selectedCertificateIndex === null) return;

    document.body.classList.add("certificate-viewer-open");
    return () => {
      document.body.classList.remove("certificate-viewer-open");
    };
  }, [selectedCertificateIndex]);

  // Keyboard navigation and scroll lock for certificate image viewer.
  useEffect(() => {
    if (selectedCertificateIndex === null) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setSelectedCertificateIndex(null);

      if (event.key === "ArrowRight" && imageCertificates.length > 0) {
        setSelectedCertificateIndex((current) => (current + 1) % imageCertificates.length);
      }

      if (event.key === "ArrowLeft" && imageCertificates.length > 0) {
        setSelectedCertificateIndex((current) =>
          (current - 1 + imageCertificates.length) % imageCertificates.length
        );
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedCertificateIndex, imageCertificates.length]);

  // EMPTY STATE
  const EmptyState = ({ message }) => (
    <div className="col-span-full py-24 text-center">
      <div className="w-16 h-16 mx-auto mb-5 flex items-center justify-center rounded-full border border-[#A9C8DC]/20 bg-[#263F60]/30">
        <Boxes size={30} className="text-[#A9C8DC]/70" />
      </div>

      <p className="text-[#AAB8C7] text-sm md:text-base">
        {message}
      </p>
    </div>
  );

  return (
    <section
      id="portfolio"
      className="relative z-10 min-h-screen px-6 md:px-10 lg:px-16 py-28 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div ref={headerReveal} className="text-center mb-12 md:mb-14">

          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-9 h-px bg-[#C6A66B]" />

            <span className="text-[#C6A66B] text-xs tracking-[0.25em] uppercase">
              Selected Works
            </span>

            <span className="w-9 h-px bg-[#C6A66B]" />
          </div>

          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#E8E8E3]">
            Portfolio Showcase
          </h2>

          <p className="mt-4 max-w-2xl mx-auto text-[#AAB8C7] text-sm md:text-base leading-relaxed">
            Explore my journey through projects, certifications,
            and technical expertise. Each section represents a
            milestone in my continuous learning path.
          </p>
        </div>

        {/* TAB NAVIGATION */}
        <div
          ref={tabsReveal}
          className="grid grid-cols-3 gap-2 md:gap-4 p-2 mb-8 rounded-xl border border-[#A9C8DC]/15 bg-[#101B32]/80 backdrop-blur-xl"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  sessionStorage.setItem("portfolioActiveTab", tab.id);
                }}
                aria-pressed={isActive}
                className={`relative z-10 flex flex-col items-center justify-center gap-2 py-4 px-2 rounded-lg transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? "bg-[#263F60] text-[#E8E8E3] shadow-[inset_0_0_0_1px_rgba(198,166,107,0.35)]"
                    : "text-[#8296AA] hover:text-[#E8E8E3] hover:bg-white/[0.04]"
                }`}
              >
                <Icon
                  size={21}
                  strokeWidth={1.7}
                  className={isActive ? "text-[#C6A66B]" : ""}
                />

                <span className="text-xs md:text-sm font-semibold tracking-wide">
                  {tab.label}
                </span>

                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-[#C6A66B]" />
                )}
              </button>
            );
          })}
        </div>

        {/* CONTENT */}
        <div className="min-h-[350px]">

          {loading ? (
            <div className="flex min-h-[350px] items-center justify-center text-[#A9C8DC]">
              <RefreshCw size={22} className="mr-3 animate-spin" />
              Loading portfolio...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-300/20 bg-red-400/[0.06] p-5 text-center text-red-300">
              Gagal memuat portfolio: {error}
            </div>
          ) : (
            <div key={activeTab} className="portfolio-tab-enter">

              {/* PROJECTS */}
              {activeTab === "projects" && (
                <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">

                  {projects.length === 0 ? (
                    <EmptyState message="Belum ada project yang dipublikasikan." />
                  ) : (
                    visibleProjects.map((project, index) => (
                      <RevealItem key={project.id} index={index}>
                        <article className="group h-full overflow-hidden rounded-xl border border-[#A9C8DC]/15 bg-[#101B32]/90 hover:border-[#C6A66B]/50 hover:-translate-y-1 transition-all duration-300">

                          {/* PROJECT IMAGE */}
                          <div className="p-3 pb-0">
                            <div className="overflow-hidden rounded-lg bg-[#263F60]/40 aspect-video border border-white/[0.05]">
                              {project.image_url ? (
                                <img
                                  src={project.image_url}
                                  alt={project.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[#A9C8DC]/50">
                                  <Code2 size={45} strokeWidth={1.4} />
                                </div>
                              )}
                            </div>
                          </div>

                          {/* PROJECT DETAILS */}
                          <div className="p-5">

                            <div className="flex items-start justify-between gap-3">
                              <h3 className="text-lg font-semibold text-[#E8E8E3] leading-snug line-clamp-2">
                                {project.title}
                              </h3>

                              <span className="w-2 h-2 mt-2 shrink-0 rotate-45 border border-[#C6A66B]" />
                            </div>

                            <p className="mt-3 text-sm text-[#AAB8C7] leading-relaxed line-clamp-3">
                              {project.description}
                            </p>

                            {/* TECHNOLOGIES */}
                            <div className="flex flex-wrap gap-2 mt-5">
                              {(project.technologies || []).map((tech, index) => (
                                <span
                                  key={`${tech}-${index}`}
                                  className="px-2.5 py-1 rounded-md text-xs text-[#A9C8DC] bg-[#263F60]/35 border border-[#A9C8DC]/15"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>

                            {/* ACTIONS */}
                            <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-white/[0.07]">

                              <div className="flex flex-wrap items-center gap-4">

                                {project.live_url && (
                                  <a
                                    href={project.live_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 text-sm font-medium text-[#C6A66B] hover:text-[#E8E8E3] transition-colors"
                                  >
                                    Live Demo
                                    <ExternalLink size={14} />
                                  </a>
                                )}

                                {project.github_url && (
                                  <a
                                    href={project.github_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="GitHub project"
                                    title="GitHub project"
                                    className="text-[#8296AA] hover:text-[#E8E8E3] transition-colors"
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
                              </div>

                              {/* DETAILS BUTTON */}
                              {project.slug ? (
                                <Link
                                  to={`/projects/${encodeURIComponent(project.slug)}`}
                                  onClick={() => {
                                    sessionStorage.setItem(
                                      "portfolioScrollPosition",
                                      String(window.scrollY)
                                    );

                                    sessionStorage.setItem(
                                      "portfolioActiveTab",
                                      activeTab
                                    );
                                  }}
                                  className="flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#263F60]/50 border border-[#A9C8DC]/15 text-[#E8E8E3] text-xs md:text-sm font-semibold hover:bg-[#C6A66B] hover:text-[#101B32] hover:border-[#C6A66B] transition-all duration-300"
                                >
                                  Details
                                  <ArrowRight size={15} />
                                </Link>
                              ) : (
                                <span
                                  title="Slug proyek belum diisi di database"
                                  className="flex items-center gap-2 px-3.5 py-2 rounded-md bg-white/[0.03] text-[#8296AA]/50 text-xs md:text-sm font-semibold cursor-not-allowed"
                                >
                                  Details
                                  <ArrowRight size={15} />
                                </span>
                              )}
                            </div>
                          </div>
                        </article>
                      </RevealItem>
                    ))
                  )}
                </div>
                {projects.length > 6 && (
                  <div className="mt-9 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllProjects((current) => !current)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#C6A66B]/45 bg-[#263F60]/35 px-6 py-3 text-sm font-semibold text-[#E8E8E3] transition-all duration-300 hover:border-[#C6A66B] hover:bg-[#C6A66B] hover:text-[#101B32] focus:outline-none focus:ring-2 focus:ring-[#C6A66B] focus:ring-offset-2 focus:ring-offset-[#101B32]"
                    >
                      {showAllProjects ? "Show Less" : `Show More (${projects.length - 6})`}
                      <ArrowRight size={16} className={showAllProjects ? "-rotate-90" : "rotate-90"} />
                    </button>
                  </div>
                )}
                </>
              )}

              {/* CERTIFICATES */}
              {activeTab === "certificates" && (
                <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">

                  {certificates.length === 0 ? (
                    <EmptyState message="Belum ada sertifikat yang dipublikasikan." />
                  ) : (
                    visibleCertificates.map((certificate, index) => (
                      <RevealItem key={certificate.id} index={index}>
                        <article className="group h-full overflow-hidden rounded-xl border border-[#A9C8DC]/15 bg-[#101B32]/90 hover:border-[#C6A66B]/50 hover:-translate-y-1 transition-all duration-300">

                          <div className="p-3 pb-0">
                            <div className="overflow-hidden rounded-lg bg-[#263F60]/40 aspect-video border border-white/[0.05]">
                              {certificate.image_url ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedCertificateIndex(imageCertificates.findIndex((item) => item.id === certificate.id))}
                                  aria-label={`Perbesar sertifikat ${certificate.title}`}
                                  className="group/certificate relative block h-full w-full cursor-zoom-in"
                                >
                                  <img
                                    src={certificate.image_url}
                                    alt={certificate.title}
                                    loading="lazy"
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover/certificate:scale-[1.04]"
                                  />
                                  <span className="absolute inset-0 flex items-center justify-center bg-[#050B15]/0 text-white opacity-0 transition-all duration-300 group-hover/certificate:bg-[#050B15]/35 group-hover/certificate:opacity-100">
                                    <span className="rounded-full border border-white/25 bg-[#101B32]/75 px-4 py-2 text-xs font-semibold backdrop-blur-sm">
                                      Click to enlarge
                                    </span>
                                  </span>
                                </button>
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[#C6A66B]/60">
                                  <Award size={45} strokeWidth={1.4} />
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="p-5">

                            <div className="flex items-start gap-3">
                              <div className="shrink-0 mt-1 text-[#C6A66B]">
                                <Award size={18} strokeWidth={1.6} />
                              </div>

                              <h3 className="text-lg font-semibold text-[#E8E8E3] leading-snug">
                                {certificate.title}
                              </h3>
                            </div>

                            <p className="mt-3 text-sm text-[#C6A66B]">
                              {certificate.issuer}
                            </p>

                            <p className="mt-3 text-sm text-[#AAB8C7] leading-relaxed line-clamp-3">
                              {certificate.description}
                            </p>

                            <div className="flex justify-between items-center gap-3 mt-5 pt-4 border-t border-white/[0.07]">

                              <span className="text-xs text-[#8296AA]">
                                {certificate.issued_at || ""}
                              </span>

                              {certificate.certificate_url && (
                                <a
                                  href={certificate.certificate_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 text-sm font-semibold text-[#C6A66B] hover:text-[#E8E8E3] transition-colors"
                                >
                                  View Certificate
                                  <ExternalLink size={14} />
                                </a>
                              )}
                            </div>
                          </div>
                        </article>
                      </RevealItem>
                    ))
                  )}
                </div>
                {certificates.length > 6 && (
                  <div className="mt-9 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllCertificates((current) => !current)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#C6A66B]/45 bg-[#263F60]/35 px-6 py-3 text-sm font-semibold text-[#E8E8E3] transition-all duration-300 hover:border-[#C6A66B] hover:bg-[#C6A66B] hover:text-[#101B32] focus:outline-none focus:ring-2 focus:ring-[#C6A66B] focus:ring-offset-2 focus:ring-offset-[#101B32]"
                    >
                      {showAllCertificates ? "Show Less" : `Show More (${certificates.length - 6})`}
                      <ArrowRight size={16} className={showAllCertificates ? "-rotate-90" : "rotate-90"} />
                    </button>
                  </div>
                )}
                </>
              )}

              {/* TECH STACK */}
              {activeTab === "tech" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-5">

                  {techStack.length === 0 ? (
                    <EmptyState message="Belum ada teknologi yang dipublikasikan." />
                  ) : (
                    techStack.map((tech, index) => (
                      <RevealItem key={tech.id} index={index}>
                        <article className="group relative flex min-h-[165px] flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border border-[#A9C8DC]/15 bg-[#101B32] p-5 hover:-translate-y-1.5 hover:border-[#C6A66B]/50 hover:bg-[#152641] transition-all duration-300">

                          {/* DECORATIVE DETAIL */}
                          <div className="absolute top-3 right-3 w-2 h-2 rotate-45 border border-[#C6A66B]/50 opacity-50 group-hover:opacity-100 transition-opacity" />

                          {/* LOGO */}
                          <div className="relative flex h-20 w-full items-center justify-center">
                            {tech.icon_url ? (
                              <img
                                src={tech.icon_url}
                                alt={`${tech.name} logo`}
                                loading="lazy"
                                className="max-h-20 max-w-[88px] h-auto w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.18)] group-hover:scale-110 transition-transform duration-300"
                              />
                            ) : (
                              <Boxes
                                size={58}
                                strokeWidth={1.5}
                                className="text-[#A9C8DC] group-hover:text-[#C6A66B] group-hover:scale-110 transition-all duration-300"
                              />
                            )}
                          </div>

                          {/* TECHNOLOGY NAME */}
                          <div className="relative w-full text-center">
                            <h3 className="text-sm md:text-base font-semibold leading-tight text-[#E8E8E3]">
                              {tech.name}
                            </h3>

                            {tech.category && (
                              <p className="mt-1.5 text-xs text-[#8296AA]">
                                {tech.category}
                              </p>
                            )}
                          </div>
                        </article>
                      </RevealItem>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* CERTIFICATE IMAGE LIGHTBOX */}
      {selectedCertificateIndex !== null && imageCertificates[selectedCertificateIndex] && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050B15]/[0.97] p-3 pt-16 sm:p-5 sm:pt-16 md:p-8 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Certificate image viewer"
          onClick={() => setSelectedCertificateIndex(null)}
        >
          {/* Close control is fixed to the viewport so it remains visible on every screen size. */}
          <button
            type="button"
            onClick={() => setSelectedCertificateIndex(null)}
            aria-label="Tutup pratinjau sertifikat"
            title="Tutup (Esc)"
            className="fixed right-3 top-3 z-[102] flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#263F60] text-white shadow-xl transition hover:border-[#C6A66B] hover:bg-[#C6A66B] hover:text-[#101B32] focus:outline-none focus:ring-2 focus:ring-[#C6A66B] focus:ring-offset-2 focus:ring-offset-[#050B15] sm:right-5 sm:top-5 sm:h-12 sm:w-12"
          >
            <X size={23} strokeWidth={2.5} />
          </button>

          <div
            className="flex h-full max-h-[calc(100dvh-5.5rem)] w-full max-w-6xl flex-col items-center justify-center gap-3 sm:max-h-[calc(100dvh-6rem)] sm:gap-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex w-full shrink-0 items-center justify-between gap-3 pr-12 text-[#E8E8E3] sm:pr-16">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold sm:text-base">
                  {imageCertificates[selectedCertificateIndex].title}
                </p>
                <p className="mt-1 text-xs text-[#A9C8DC]/75">
                  {selectedCertificateIndex + 1} / {imageCertificates.length}
                </p>
              </div>
              <span className="hidden shrink-0 text-xs text-[#A9C8DC]/60 sm:block">ESC untuk menutup</span>
            </div>

            <div className="relative flex min-h-0 w-full flex-1 items-center justify-center gap-1 sm:gap-3">
              <button
                type="button"
                onClick={() =>
                  setSelectedCertificateIndex((current) =>
                    (current - 1 + imageCertificates.length) % imageCertificates.length
                  )
                }
                aria-label="Sertifikat sebelumnya"
                className="z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#101B32]/95 text-white shadow-lg transition hover:border-[#C6A66B] hover:bg-[#263F60] focus:outline-none focus:ring-2 focus:ring-[#C6A66B] sm:absolute sm:left-2 sm:h-12 sm:w-12 md:left-4"
              >
                <ChevronLeft size={24} />
              </button>

              <div className="flex h-full min-h-0 min-w-0 flex-1 items-center justify-center">
                <img
                  key={imageCertificates[selectedCertificateIndex].id}
                  src={imageCertificates[selectedCertificateIndex].image_url}
                  alt={imageCertificates[selectedCertificateIndex].title}
                  className="block max-h-full max-w-full rounded-md object-contain shadow-2xl sm:rounded-lg"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedCertificateIndex((current) =>
                    (current + 1) % imageCertificates.length
                  )
                }
                aria-label="Sertifikat berikutnya"
                className="z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#101B32]/95 text-white shadow-lg transition hover:border-[#C6A66B] hover:bg-[#263F60] focus:outline-none focus:ring-2 focus:ring-[#C6A66B] sm:absolute sm:right-2 sm:h-12 sm:w-12 md:right-4"
              >
                <ChevronRight size={24} />
              </button>
            </div>

            <p className="shrink-0 pb-1 text-center text-[10px] text-[#A9C8DC]/65 sm:text-xs">
              Gunakan tombol panah atau keyboard ← → untuk berpindah sertifikat.
            </p>
          </div>
        </div>
      )}

      <style>{`
        .portfolio-tab-enter {
          animation: portfolioTabEnter 560ms cubic-bezier(0.16, 1, 0.3, 1) both;
          transform-origin: top center;
          will-change: opacity, transform, filter;
        }

        @keyframes portfolioTabEnter {
          0% {
            opacity: 0;
            transform: translate3d(0, 22px, 0) scale(0.99);
            filter: blur(5px);
          }
          65% {
            opacity: 1;
            filter: blur(0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
            filter: blur(0);
          }
        }

        body.certificate-viewer-open nav {
          visibility: hidden !important;
          opacity: 0 !important;
          pointer-events: none !important;
          transition: opacity 160ms ease;
        }

        @media (prefers-reduced-motion: reduce) {
          .portfolio-tab-enter {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
