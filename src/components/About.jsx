import { useEffect, useMemo, useState } from "react";
import useScrollReveal from "../hooks/useScrollReveal";

import {
  FileText,
  Code2,
  Sparkles,
  Quote,
  Briefcase,
  GraduationCap,
  CalendarDays,
  MapPin,
  Check,
  ChevronDown,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import CoinProfile from "./CoinProfile";

const quotes = [
  "Leveraging AI as a professional tool, not a replacement.",
  "Every project is an opportunity to learn, experiment, and improve.",
  "Good digital experiences begin with understanding the people who use them.",
  "Consistency turns small steps into meaningful progress.",
  "Build with curiosity, solve with creativity, and keep learning.",
];

const DEFAULT_SETTINGS = {
  full_name: "Aldy Firmansyah",
  about_bio:
    "Saya adalah Siswa jurusan RPL. Saya berfokus pada penciptaan pengalaman digital yang menarik dan selalu berupaya memberikan solusi terbaik dalam setiap proyek yang saya kerjakan.",
  profile_front_image_url: "",
  profile_back_image_url: "",
};

const JOURNEY_TABS = [
  { type: "experience", label: "Pengalaman", Icon: Briefcase },
  { type: "education", label: "Pendidikan", Icon: GraduationCap },
];

/* ------------------------------------------------------------------ */
/* TIMELINE ITEM                                                       */
/* ------------------------------------------------------------------ */
function JourneyItem({ item, index, isLeft, Icon, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);

  const highlights = Array.isArray(item.highlights)
    ? item.highlights.filter(Boolean)
    : [];
  const hasDetails = highlights.length > 0;
  const isOngoing = /sekarang|saat ini|sampai sekarang|present|now|berjalan/i.test(
    item.period || ""
  );
  const panelId = `journey-details-${item.id}`;

  // Pendidikan: nama sekolah jadi judul utama, jurusan di bawahnya.
  // Pengalaman: posisi jadi judul utama, nama perusahaan di bawahnya.
  const isEducation = item.type === "education";
  const heading = isEducation ? item.organization || item.title : item.title;
  const subheading = isEducation
    ? item.organization
      ? item.title
      : ""
    : item.organization;

  return (
    <li
      className="journey-item group relative pl-14 md:grid md:grid-cols-2 md:gap-16 md:pl-0"
      style={{ animationDelay: `${index * 90}ms` }}
    >
      {/* TIMELINE DOT */}
      <span
        aria-hidden="true"
        className="absolute left-0 top-7 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A66B]/60 bg-[#101B32] text-[#C6A66B] shadow-lg shadow-black/30 journey-dot transition-[transform,background-color,color,border-color,box-shadow] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:bg-[#C6A66B] group-hover:text-[#101B32] md:left-1/2 md:-translate-x-1/2 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      >
        <Icon size={18} />
      </span>

      {/* CARD */}
      <article
        className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br from-[#263F60]/55 to-[#101B32]/70 p-6 shadow-xl shadow-black/20 journey-card group/card transition-[border-color,transform,box-shadow] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:p-7 ${
          isLeft ? "md:col-start-1" : "md:col-start-2"
        } ${
          open && hasDetails
            ? "border-[#C6A66B]/50"
            : "border-[#A9C8DC]/20 hover:border-[#C6A66B]/40"
        }`}
      >
        <span
          aria-hidden="true"
          className="journey-card-accent absolute inset-x-0 top-0 h-1 origin-left scale-x-75 bg-gradient-to-r from-[#C6A66B] via-[#D6BB89]/60 to-transparent"
        />
        <Icon
          aria-hidden="true"
          size={140}
          strokeWidth={1}
          className="journey-card-watermark pointer-events-none absolute -right-8 -bottom-8 text-[#A9C8DC]/[0.05]"
        />

        <div className="relative">
          {/* BADGES */}
          <div className="flex flex-wrap items-center gap-2">
            {item.period && (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C6A66B]/35 bg-[#C6A66B]/10 px-3.5 py-1.5 text-xs font-medium text-[#D6BB89]">
                <CalendarDays size={14} />
                {item.period}
              </span>
            )}

            {isOngoing && (
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/70 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Berjalan
              </span>
            )}
          </div>

          {/* HEADING */}
          <h4 className="journey-card-title mt-4 text-xl font-semibold leading-snug text-[#E8E8E3] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:translate-x-0.5 md:text-2xl">
            {heading}
          </h4>

          {/* SUBHEADING */}
          {subheading && (
            <p className="mt-1.5 text-base font-medium leading-snug text-[#C6A66B] md:text-lg">
              {subheading}
            </p>
          )}

          {/* LOCATION */}
          {item.location && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-[#A9C8DC] md:text-base">
              <MapPin size={15} />
              {item.location}
            </p>
          )}

          {/* DESCRIPTION */}
          {item.description && (
            <p className="mt-4 text-[15px] leading-[1.8] text-[#C3CFDC]">
              {item.description}
            </p>
          )}

          {/* EXPANDABLE HIGHLIGHTS */}
          {hasDetails && (
            <>
              <div
                id={panelId}
                className={`grid transition-[grid-template-rows,opacity] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <ul className="mt-5 space-y-3 border-t border-[#A9C8DC]/15 pt-5">
                    {highlights.map((highlight, i) => (
                      <li
                        key={`${item.id}-highlight-${i}`}
                        className="flex items-start gap-3 text-sm leading-relaxed text-[#C3CFDC] md:text-[15px]"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C6A66B]/15 text-[#D6BB89]">
                          <Check size={12} strokeWidth={3} />
                        </span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                aria-expanded={open}
                aria-controls={panelId}
                style={{ WebkitTapHighlightColor: "transparent" }}
                className="mt-5 inline-flex items-center gap-2 rounded-md text-sm font-medium text-[#A9C8DC] outline-none transition-colors duration-300 hover:text-[#C6A66B] focus-visible:ring-2 focus-visible:ring-[#C6A66B]/60"
              >
                {open ? "Sembunyikan detail" : `Lihat detail (${highlights.length})`}
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-500 motion-reduce:transition-none ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </button>
            </>
          )}
        </div>
      </article>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* ABOUT                                                               */
/* ------------------------------------------------------------------ */
export default function About() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const [quoteIndex, setQuoteIndex] = useState(0);
  const [journeyItems, setJourneyItems] = useState([]);
  const [activeJourneyType, setActiveJourneyType] = useState("experience");
  const [journeyLoading, setJourneyLoading] = useState(true);
  const [journeyError, setJourneyError] = useState(false);

  // SCROLL REVEAL
  const headerReveal = useScrollReveal({
    direction: "bottom",
    duration: 900,
    distance: 40,
  });

  const imageReveal = useScrollReveal({
    direction: "right",
    duration: 1100,
    delay: 150,
    distance: 60,
  });

  const contentReveal = useScrollReveal({
    direction: "left",
    duration: 1000,
    delay: 100,
    distance: 50,
  });

  const journeyReveal = useScrollReveal({
    direction: "bottom",
    duration: 900,
    delay: 100,
    distance: 35,
  });

  // FETCH SETTINGS FROM SUPABASE
  useEffect(() => {
    let isMounted = true;

    async function fetchSettings() {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        console.error("Gagal mengambil About settings:", error.message);
        return;
      }

      if (isMounted && data) {
        // Buang nilai null/kosong agar tidak menimpa default.
        const cleaned = Object.fromEntries(
          Object.entries(data).filter(([, value]) => value !== null && value !== "")
        );

        setSettings((prev) => ({
          ...prev,
          ...cleaned,
          // Fallback ke kolom bio lama agar konten tidak kosong sebelum migrasi.
          about_bio: data.about_bio || data.bio || prev.about_bio,
        }));
      }
    }

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  // FETCH PUBLISHED EXPERIENCE & EDUCATION FROM SUPABASE
  useEffect(() => {
    let isMounted = true;

    async function fetchJourney() {
      setJourneyLoading(true);
      setJourneyError(false);

      const { data, error } = await supabase
        .from("about_journey")
        .select("id, type, title, organization, period, location, description, highlights, sort_order")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        console.error("Gagal mengambil pengalaman dan pendidikan:", error.message);
        setJourneyItems([]);
        setJourneyError(true);
      } else {
        setJourneyItems(data || []);
      }

      setJourneyLoading(false);
    }

    fetchJourney();

    return () => {
      isMounted = false;
    };
  }, []);

  // ROTATE QUOTE EVERY 7 SECONDS
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setQuoteIndex((current) => (current + 1) % quotes.length);
    }, 7000);

    return () => window.clearInterval(intervalId);
  }, []);

  const visibleItems = useMemo(
    () => journeyItems.filter((item) => item.type === activeJourneyType),
    [journeyItems, activeJourneyType]
  );

  const counts = useMemo(
    () => ({
      experience: journeyItems.filter((item) => item.type === "experience").length,
      education: journeyItems.filter((item) => item.type === "education").length,
    }),
    [journeyItems]
  );

  const activeTab = JOURNEY_TABS.find((tab) => tab.type === activeJourneyType);
  const ItemIcon = activeTab.Icon;
  const activeLabel = activeJourneyType === "experience" ? "pengalaman" : "pendidikan";

  return (
    <section
      id="about"
      className="relative z-10 min-h-screen overflow-x-hidden px-6 md:px-10 lg:px-16 pt-28 pb-20 scroll-mt-16"
    >
      <style>{`
        .about-quote-panel {
          position: relative;
          min-height: 142px;
          overflow: hidden;
        }

        .about-quote-content {
          animation: aboutQuoteReveal 700ms cubic-bezier(.2,.75,.25,1) both;
          will-change: opacity, transform, filter;
        }

        .journey-item {
          animation: aboutQuoteReveal 650ms cubic-bezier(.2,.75,.25,1) both;
        }

        /* Smooth, restrained hover feedback for experience / education cards. */
        .journey-card {
          transform: translate3d(0, 0, 0);
          transition:
            transform 650ms cubic-bezier(.22, 1, .36, 1),
            border-color 450ms ease,
            box-shadow 650ms cubic-bezier(.22, 1, .36, 1);
          backface-visibility: hidden;
        }

        .journey-card-accent {
          transition: transform 650ms cubic-bezier(.22, 1, .36, 1), opacity 450ms ease;
        }

        .journey-card-watermark {
          opacity: .72;
          transform: translate3d(0, 0, 0) scale(1);
          transition:
            transform 700ms cubic-bezier(.22, 1, .36, 1),
            opacity 600ms ease;
        }

        .journey-dot {
          transition:
            transform 600ms cubic-bezier(.22, 1, .36, 1),
            background-color 450ms ease,
            color 450ms ease,
            border-color 450ms ease,
            box-shadow 600ms cubic-bezier(.22, 1, .36, 1);
        }

        .journey-tab {
          transition:
            background-color 450ms ease,
            color 450ms ease,
            border-color 450ms ease,
            box-shadow 550ms cubic-bezier(.22, 1, .36, 1),
            transform 550ms cubic-bezier(.22, 1, .36, 1);
        }

        .journey-tab svg {
          transition: transform 550ms cubic-bezier(.22, 1, .36, 1);
        }

        .journey-tab:hover svg {
          transform: translateY(-1px) scale(1.06);
        }

        @media (hover: hover) and (pointer: fine) {
          .journey-card:hover {
            transform: translate3d(0, -5px, 0);
            border-color: rgba(198, 166, 107, .48);
            box-shadow: 0 22px 55px rgba(0, 0, 0, .28);
          }

          .journey-card:hover .journey-card-accent {
            transform: scaleX(1);
          }

          .journey-card:hover .journey-card-watermark {
            opacity: 1;
            transform: translate3d(-6px, -6px, 0) scale(1.045);
          }

          .journey-tab:not([aria-selected="true"]):hover {
            transform: translateY(-1px);
          }
        }

        .journey-tab:active {
          transform: scale(.985);
        }

        @keyframes aboutQuoteReveal {
          from {
            opacity: 0;
            transform: translate3d(0, 13px, 0) scale(.985);
            filter: blur(5px);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
            filter: blur(0);
          }
        }

        @media (min-width: 768px) {
          .about-quote-panel {
            min-height: 126px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .about-quote-content,
          .journey-item {
            animation: none !important;
          }

          .journey-card,
          .journey-card-accent,
          .journey-card-watermark,
          .journey-dot,
          .journey-tab,
          .journey-tab svg {
            transition: none !important;
          }

          .journey-card:hover,
          .journey-tab:hover,
          .journey-tab:active {
            transform: none !important;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* SECTION HEADER */}
        <div ref={headerReveal} className="text-center mb-14 md:mb-20">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-9 h-px bg-[#C6A66B]" />

            <span className="text-[#C6A66B] text-xs tracking-[0.25em] uppercase font-medium">
              A Little Introduction
            </span>

            <span className="w-9 h-px bg-[#C6A66B]" />
          </div>

          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#E8E8E3]">
            About Me
          </h2>

          <p className="mt-4 text-[#A9C8DC] text-sm md:text-base tracking-wide">
            Transforming ideas into digital experiences
          </p>
        </div>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-14 lg:gap-20 items-center">
          {/* COIN PROFILE */}
          <div
            ref={imageReveal}
            className="order-1 md:order-2 flex items-center justify-center"
          >
            <CoinProfile
              frontImageUrl={settings.profile_front_image_url}
              backImageUrl={settings.profile_back_image_url}
            />
          </div>

          {/* LEFT CONTENT */}
          <div ref={contentReveal} className="order-2 md:order-1 max-w-2xl">
            {/* SMALL LABEL */}
            <div className="flex items-center gap-3 mb-5">
              <Sparkles size={16} className="text-[#C6A66B]" />

              <span className="text-xs tracking-[0.2em] uppercase text-[#A9C8DC]">
                Get to know me
              </span>
            </div>

            {/* NAME */}
            <h3 className="text-4xl md:text-5xl font-semibold leading-tight tracking-tight">
              <span className="block text-[#A9C8DC]">Hello, I'm</span>

              <span className="block mt-2 text-[#E8E8E3]">
                {settings.full_name || DEFAULT_SETTINGS.full_name}
              </span>
            </h3>

            {/* DECORATIVE LINE */}
            <div className="flex items-center gap-3 mt-6" aria-hidden="true">
              <span className="w-12 h-[2px] bg-[#C6A66B]" />
              <span className="w-2 h-2 rotate-45 border border-[#C6A66B]" />
              <span className="w-8 h-px bg-[#A9C8DC]/30" />
            </div>

            {/* DESCRIPTION */}
            <p className="mt-7 text-[#AAB8C7] text-base md:text-lg leading-[1.9] text-left md:text-justify">
              {settings.about_bio}
            </p>

            {/* ROTATING QUOTE */}
            <div
              className="about-quote-panel relative mt-8 pl-5 md:pl-6 pr-4 pt-4 pb-10 border-l-2 border-[#C6A66B]/70 bg-[#263F60]/20 rounded-r-lg"
              aria-live="off"
            >
              <Quote size={20} className="text-[#C6A66B] mb-3" aria-hidden="true" />

              <p
                key={quoteIndex}
                className="about-quote-content text-[#E8E8E3] text-sm md:text-base italic leading-relaxed"
              >
                “{quotes[quoteIndex]}”
              </p>

              <div
                className="absolute bottom-3 right-4 flex items-center gap-1.5"
                aria-hidden="true"
              >
                {quotes.map((_, index) => (
                  <span
                    key={index}
                    className={`h-1 rounded-full transition-all duration-500 ${
                      quoteIndex === index
                        ? "w-5 bg-[#C6A66B]"
                        : "w-1.5 bg-[#A9C8DC]/30"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* BUTTONS */}
            <div className="flex flex-wrap gap-4 mt-8">
              {/* DOWNLOAD CV */}
              <a
                href="/cv.pdf"
                download
                className="group flex items-center gap-3 px-6 py-3.5 rounded-md bg-[#C6A66B] text-[#101B32] font-semibold text-sm tracking-wide border border-[#C6A66B] hover:bg-[#D6BB89] hover:border-[#D6BB89] hover:-translate-y-1 transition-all duration-300"
              >
                <FileText size={18} />
                Download CV
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-y-0.5"
                >
                  ↓
                </span>
              </a>

              {/* VIEW PROJECTS */}
              <a
                href="#portfolio"
                className="group flex items-center gap-3 px-6 py-3.5 rounded-md border border-[#A9C8DC]/30 text-[#E8E8E3] font-semibold text-sm tracking-wide hover:border-[#C6A66B] hover:text-[#C6A66B] hover:-translate-y-1 transition-all duration-300"
              >
                <Code2 size={19} />
                View Projects
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* EXPERIENCE / EDUCATION */}
        <div ref={journeyReveal} className="mt-32 md:mt-40 max-w-6xl mx-auto">
          <div className="text-center mb-16 md:mb-20">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="w-9 h-px bg-[#C6A66B]" />
              <span className="text-[#C6A66B] text-xs tracking-[0.25em] uppercase font-medium">
                My Journey
              </span>
              <span className="w-9 h-px bg-[#C6A66B]" />
            </div>

            <h3 className="text-3xl md:text-5xl font-semibold tracking-tight text-[#E8E8E3]">
              Perjalanan Saya
            </h3>
            <p className="mt-4 max-w-2xl mx-auto text-[#A9C8DC] text-base leading-relaxed">
              Riwayat pendidikan dan pengalaman yang membentuk proses belajar serta pengembangan kemampuan.
            </p>
          </div>

          {/* TABS */}
          <div
            role="tablist"
            aria-label="Pengalaman dan pendidikan"
            className="mx-auto mb-12 md:mb-16 grid w-full max-w-xl grid-cols-2 gap-3 rounded-2xl border border-[#A9C8DC]/20 bg-[#101B32]/70 p-2 shadow-lg shadow-black/10"
          >
            {JOURNEY_TABS.map(({ type, label, Icon }) => {
              const isActive = activeJourneyType === type;

              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  id={`journey-tab-${type}`}
                  aria-selected={isActive}
                  aria-controls="journey-panel"
                  onClick={() => setActiveJourneyType(type)}
                  style={{ WebkitTapHighlightColor: "transparent" }}
                  className={`journey-tab flex items-center justify-center gap-2 rounded-xl border px-4 py-4 text-sm md:text-base font-semibold outline-none transition-[background-color,color,border-color,box-shadow,transform] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]/60 motion-reduce:transition-none ${
                    isActive
                      ? "border-[#C6A66B] bg-[#C6A66B] text-[#101B32] shadow-md shadow-black/20"
                      : "border-transparent bg-transparent text-[#A9C8DC] hover:bg-[#263F60]/70 hover:text-[#E8E8E3]"
                  }`}
                >
                  <Icon size={15} aria-hidden="true" />
                  {label}
                  {!journeyLoading && !journeyError && counts[type] > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs transition-colors duration-500 ${
                        isActive
                          ? "bg-[#101B32]/15 text-[#101B32]"
                          : "bg-[#A9C8DC]/10 text-[#A9C8DC]"
                      }`}
                    >
                      {counts[type]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* PANEL */}
          <div
            key={activeJourneyType}
            id="journey-panel"
            role="tabpanel"
            aria-labelledby={`journey-tab-${activeJourneyType}`}
          >
            {journeyLoading ? (
              <div className="rounded-2xl border border-[#A9C8DC]/15 bg-[#263F60]/20 px-6 py-12 text-center text-sm text-[#A9C8DC]">
                Memuat {activeLabel}...
              </div>
            ) : journeyError ? (
              <div className="rounded-2xl border border-red-400/30 bg-red-400/5 px-6 py-12 text-center text-sm text-red-200">
                Gagal memuat {activeLabel}. Silakan muat ulang halaman.
              </div>
            ) : visibleItems.length > 0 ? (
              <div className="relative">
                {/* TIMELINE LINE */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-4 left-5 top-4 w-px -translate-x-1/2 bg-gradient-to-b from-[#C6A66B]/70 via-[#A9C8DC]/25 to-transparent md:left-1/2"
                />

                <ol className="space-y-8 md:space-y-12">
                  {visibleItems.map((item, index) => (
                    <JourneyItem
                      key={item.id}
                      item={item}
                      index={index}
                      isLeft={index % 2 === 0}
                      Icon={ItemIcon}
                      defaultOpen={index === 0}
                    />
                  ))}
                </ol>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#A9C8DC]/25 bg-[#263F60]/15 px-6 py-12 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#C6A66B]/30 bg-[#C6A66B]/10 text-[#C6A66B]">
                  <ItemIcon size={22} />
                </div>
                <h4 className="text-lg font-semibold text-[#E8E8E3]">
                  Belum ada {activeJourneyType === "experience" ? "pengalaman" : "riwayat pendidikan"} yang ditampilkan.
                </h4>
                <p className="mt-2 text-sm text-[#A9C8DC]">
                  Konten dapat ditambahkan melalui panel admin.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
