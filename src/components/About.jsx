import { useEffect, useState } from "react";
import useScrollReveal from "../hooks/useScrollReveal";

import {
  FileText,
  Code2,
  Sparkles,
  Quote,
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

export default function About() {
  const [settings, setSettings] = useState({
    full_name: "Aldy Firmansyah",
    about_bio: "Saya adalah Siswa jurusan RPL. Saya berfokus pada penciptaan pengalaman digital yang menarik dan selalu berupaya memberikan solusi terbaik dalam setiap proyek yang saya kerjakan.",
    profile_front_image_url: "",
    profile_back_image_url: "",
  });

  const [quoteIndex, setQuoteIndex] = useState(0);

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
        setSettings((prev) => ({
          ...prev,
          ...data,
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

  // ROTATE QUOTE EVERY 7 SECONDS
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setQuoteIndex((current) => (current + 1) % quotes.length);
    }, 7000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section
      id="about"
      className="relative z-10 min-h-screen px-6 md:px-10 lg:px-16 pt-28 pb-20 scroll-mt-16"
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
          .about-quote-content {
            animation: none !important;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* SECTION HEADER */}
        <div
          ref={headerReveal}
          className="text-center mb-14 md:mb-20"
        >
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
          <div
            ref={contentReveal}
            className="order-2 md:order-1 max-w-2xl"
          >
            {/* SMALL LABEL */}
            <div className="flex items-center gap-3 mb-5">
              <Sparkles
                size={16}
                className="text-[#C6A66B]"
              />

              <span className="text-xs tracking-[0.2em] uppercase text-[#A9C8DC]">
                Get to know me
              </span>
            </div>

            {/* NAME */}
            <h3 className="text-4xl md:text-5xl font-semibold leading-tight tracking-tight">
              <span className="block text-[#A9C8DC]">
                Hello, I'm
              </span>

              <span className="block mt-2 text-[#E8E8E3]">
                {settings.full_name || "Aldy Firmansyah"}
              </span>
            </h3>

            {/* DECORATIVE LINE */}
            <div className="flex items-center gap-3 mt-6">
              <span className="w-12 h-[2px] bg-[#C6A66B]" />
              <span className="w-2 h-2 rotate-45 border border-[#C6A66B]" />
              <span className="w-8 h-px bg-[#A9C8DC]/30" />
            </div>

            {/* DESCRIPTION */}
            <p className="mt-7 text-[#AAB8C7] text-base md:text-lg leading-[1.9] text-justify">
              {settings.about_bio}
            </p>

            {/* ROTATING QUOTE */}
            <div
              className="about-quote-panel relative mt-8 pl-5 md:pl-6 py-4 border-l-2 border-[#C6A66B]/70 bg-[#263F60]/20 rounded-r-lg"
              aria-live="polite"
              aria-atomic="true"
            >
              <Quote
                size={20}
                className="text-[#C6A66B] mb-3"
              />

              <p
                key={quoteIndex}
                className="about-quote-content text-[#E8E8E3] text-sm md:text-base italic leading-relaxed"
              >
                “{quotes[quoteIndex]}”
              </p>

              <div className="absolute bottom-3 right-4 flex items-center gap-1.5" aria-hidden="true">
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

                <span className="transition-transform duration-300 group-hover:translate-y-0.5">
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

                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
