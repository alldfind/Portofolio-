
import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import useScrollReveal from "../hooks/useScrollReveal";

const initialStats = [
  {
    icon: "code",
    value: 0,
    suffix: "",
    label: "TOTAL PROJECTS",
    description: "Published projects in portfolio",
  },
  {
    icon: "award",
    value: 0,
    suffix: "",
    label: "CERTIFICATES",
    description: "Published professional certificates",
  },
  {
    icon: "globe",
    value: 0,
    suffix: "",
    label: "TOTAL TECH STACK",
    description: "Published technologies and tools",
  },
];

/* =================================
   STAT ICONS
================================= */

function StatIcon({ type }) {
  if (type === "code") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
        <path
          d="M8 8L4 12L8 16M16 8L20 12L16 16M14 5L10 19"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === "award") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
        <circle
          cx="12"
          cy="8"
          r="6"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M8.5 13L7 22L12 19L17 22L15.5 13"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M3 12H21M12 3C14.5 5.5 15.5 8.5 15.5 12C15.5 15.5 14.5 18.5 12 21M12 3C9.5 5.5 8.5 8.5 8.5 12C8.5 15.5 9.5 18.5 12 21"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}

/* =================================
   COUNT UP ANIMATION
================================= */

function CountUp({ target, start, delay = 0 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) {
      setCount(0);
      return;
    }

    let animationFrame;

    const timeout = setTimeout(() => {
      const duration = 1800;
      const startTime = performance.now();

      const animate = (currentTime) => {
        const progress = Math.min(
          (currentTime - startTime) / duration,
          1
        );

        const easedProgress = 1 - Math.pow(1 - progress, 4);

        setCount(Math.floor(easedProgress * target));

        if (progress < 1) {
          animationFrame = requestAnimationFrame(animate);
        } else {
          setCount(target);
        }
      };

      animationFrame = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeout);

      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [start, target, delay]);

  return <>{count}</>;
}

/* =================================
   STAT CARD
================================= */

function StatCard({ stat, index, started }) {
  const cardReveal = useScrollReveal({
    direction: "bottom",
    duration: 850,
    delay: index * 150,
    distance: 45,
  });

  return (
    <div ref={cardReveal} className="w-full h-full">
      <a
        href="#portfolio"
        className="group relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden rounded-xl border border-[#A9C8DC]/15 bg-[#101B32]/90 p-6 md:p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C6A66B]/50 hover:bg-[#152641]"
        aria-label={`${stat.label}. Lihat portfolio`}
      >
        {/* DECORATIVE DETAILS */}
        <div className="absolute top-0 right-0 w-24 h-24 rounded-full border border-[#A9C8DC]/[0.06] translate-x-8 -translate-y-8 transition-transform duration-500 group-hover:translate-x-5 group-hover:-translate-y-5" />

        <div className="absolute bottom-0 right-0 w-20 h-20 rounded-full border border-[#C6A66B]/[0.08] translate-x-10 translate-y-10" />

        {/* TOP CONTENT */}
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#C6A66B]/25 bg-[#263F60]/50 text-[#C6A66B] transition-all duration-300 group-hover:bg-[#C6A66B] group-hover:text-[#101B32]">
            <StatIcon type={stat.icon} />
          </div>

          <span className="text-xs tracking-[0.2em] text-[#8296AA]">
            0{index + 1}
          </span>
        </div>

        {/* NUMBER */}
        <div className="relative mt-7">
          <div className="text-4xl md:text-5xl font-semibold tracking-tight text-[#E8E8E3] tabular-nums">
            <CountUp
              target={stat.value}
              start={started}
              delay={index * 150}
            />
            {stat.suffix}
          </div>

          <div className="w-10 h-[2px] mt-4 bg-[#C6A66B] transition-all duration-300 group-hover:w-16" />
        </div>

        {/* INFORMATION */}
        <div className="relative mt-5">
          <h3 className="text-xs md:text-sm font-semibold tracking-[0.14em] text-[#C6A66B]">
            {stat.label}
          </h3>

          <p className="mt-2 text-xs md:text-sm text-[#AAB8C7] leading-relaxed">
            {stat.description}
          </p>
        </div>

        {/* ARROW */}
        <span className="absolute bottom-6 right-6 text-[#8296AA] transition-all duration-300 group-hover:text-[#C6A66B] group-hover:translate-x-1 group-hover:-translate-y-1">
          ↗
        </span>
      </a>
    </div>
  );
}

/* =================================
   STATISTICS SECTION
================================= */

export default function StatsSection() {
  const sectionRef = useRef(null);

  const [stats, setStats] = useState(initialStats);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH STATISTICS FROM SUPABASE
  useEffect(() => {
    let isMounted = true;

    async function fetchStatistics() {
      setLoading(true);
      setError("");

      const [
        projectResult,
        certificateResult,
        techResult,
      ] = await Promise.all([
        supabase
          .from("projects")
          .select("id", { count: "exact", head: true })
          .eq("is_published", true),

        supabase
          .from("certificates")
          .select("id", { count: "exact", head: true })
          .eq("is_published", true),

        supabase
          .from("tech_stack")
          .select("id", { count: "exact", head: true })
          .eq("is_published", true),
      ]);

      if (!isMounted) return;

      const firstError =
        projectResult.error ||
        certificateResult.error ||
        techResult.error;

      if (firstError) {
        console.error(
          "Gagal mengambil statistik:",
          firstError.message
        );

        setError("Gagal memuat statistik portfolio.");
        setLoading(false);
        return;
      }

      setStats([
        {
          ...initialStats[0],
          value: projectResult.count ?? 0,
        },
        {
          ...initialStats[1],
          value: certificateResult.count ?? 0,
        },
        {
          ...initialStats[2],
          value: techResult.count ?? 0,
        },
      ]);

      setLoading(false);
    }

    fetchStatistics();

    return () => {
      isMounted = false;
    };
  }, []);

  // OBSERVE SECTION VISIBILITY
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setStarted(entry.isIntersecting);
      },
      {
        threshold: 0.3,
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 px-6 md:px-10 lg:px-16 py-16 md:py-20"
      id="statistics"
    >
      <div className="max-w-7xl mx-auto">

        {/* SECTION HEADER */}
        <div className="text-center mb-10 md:mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-8 h-px bg-[#C6A66B]" />

            <span className="text-[#C6A66B] text-xs tracking-[0.25em] uppercase">
              At a Glance
            </span>

            <span className="w-8 h-px bg-[#C6A66B]" />
          </div>

          <h2 className="text-2xl md:text-3xl font-semibold text-[#E8E8E3] tracking-tight">
            My Achievements
          </h2>

          <p className="mt-3 text-sm text-[#AAB8C7]">
            A brief overview of my digital journey and expertise.
          </p>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">

          {loading ? (
            <div className="col-span-full flex justify-center py-10 text-[#A9C8DC]">
              Loading statistics...
            </div>
          ) : error ? (
            <div className="col-span-full text-center py-10 text-red-300">
              {error}
            </div>
          ) : (
            stats.map((stat, index) => (
              <StatCard
                key={stat.label}
                stat={stat}
                index={index}
                started={started}
              />
            ))
          )}

        </div>
      </div>
    </section>
  );
}
