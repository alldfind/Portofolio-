
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const navItems = [
  { name: "Home", href: "#home", id: "home" },
  { name: "About", href: "#about", id: "about" },
  { name: "Portofolio", href: "#portfolio", id: "portfolio" },
  { name: "Contact", href: "#contact", id: "contact" },
];

export default function Navbar() {
  const [active, setActive] = useState("Home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [fullName, setFullName] = useState("Aldy");
  const [scrolled, setScrolled] = useState(false);

  // FETCH NAMA DARI SUPABASE
  useEffect(() => {
    let isMounted = true;

    async function fetchSettings() {
      const { data, error } = await supabase
        .from("site_settings")
        .select("full_name")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        console.error("Gagal mengambil nama Navbar:", error.message);
        return;
      }

      if (isMounted && data?.full_name) {
        setFullName(data.full_name);
      }
    }

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  // DETEKSI SCROLL NAVBAR DAN SECTION AKTIF
  useEffect(() => {
    let ticking = false;

    const updateScrollState = () => {
      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      setScrolled(scrollY > 30);

      // Posisi garis penentu section aktif.
      const activationPoint = scrollY + viewportHeight * 0.35;

      let currentSection = navItems[0];

      for (const item of navItems) {
        const section = document.getElementById(item.id);

        if (!section) continue;

        const sectionTop =
          section.getBoundingClientRect().top + scrollY;

        if (sectionTop <= activationPoint) {
          currentSection = item;
        }
      }

      // Contact tetap aktif saat mencapai bagian bawah halaman.
      const isAtPageBottom =
        scrollY + viewportHeight >= documentHeight - 10;

      if (isAtPageBottom) {
        currentSection = navItems[navItems.length - 1];
      }

      setActive((previous) =>
        previous === currentSection.name
          ? previous
          : currentSection.name
      );

      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollState);
        ticking = true;
      }
    };

    updateScrollState();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // NAVIGATION HANDLER
  const handleNavigation = (name) => {
    setActive(name);
    setMenuOpen(false);
  };

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#101B32]/90 backdrop-blur-xl border-b border-[#C6A66B]/15 shadow-[0_8px_30px_rgba(0,0,0,0.18)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 h-20 flex items-center justify-between">

        {/* BRAND */}
        <a
          href="#home"
          onClick={() => handleNavigation("Home")}
          className="group relative text-2xl font-semibold tracking-wide text-[#E8E8E3] transition-colors duration-300 hover:text-[#C6A66B]"
        >
          {fullName.split(" ")[0] || "Aldy"}

          <span className="absolute -bottom-1 left-0 w-0 h-px bg-[#C6A66B] transition-all duration-300 group-hover:w-full" />
        </a>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden md:flex items-center gap-10">
          {navItems.map((item) => {
            const isActive = active === item.name;

            return (
              <a
                key={item.name}
                href={item.href}
                onClick={() => handleNavigation(item.name)}
                aria-current={isActive ? "location" : undefined}
                className={`group relative py-3 text-sm font-medium tracking-wide transition-colors duration-300 ${
                  isActive
                    ? "text-[#C6A66B]"
                    : "text-[#B9C7D5] hover:text-[#E8E8E3]"
                }`}
              >
                {item.name}

                <span
                  className={`absolute bottom-1 left-0 h-px bg-[#C6A66B] transition-all duration-300 ${
                    isActive
                      ? "w-full"
                      : "w-0 group-hover:w-full"
                  }`}
                />
              </a>
            );
          })}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMenuOpen((previous) => !previous)}
          className="md:hidden flex flex-col justify-center items-center gap-[6px] w-10 h-10 rounded-lg border border-[#C6A66B]/20 text-[#E8E8E3] hover:border-[#C6A66B]/60 transition-colors"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          <span
            className={`block w-5 h-px bg-current transition-all duration-300 ${
              menuOpen ? "rotate-45 translate-y-[3.5px]" : ""
            }`}
          />

          <span
            className={`block w-5 h-px bg-current transition-all duration-300 ${
              menuOpen ? "-rotate-45 -translate-y-[3.5px]" : ""
            }`}
          />
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      <div
        className={`md:hidden absolute top-full left-0 w-full overflow-hidden transition-all duration-300 ${
          menuOpen
            ? "max-h-80 opacity-100 visible"
            : "max-h-0 opacity-0 invisible"
        }`}
      >
        <div className="bg-[#101B32]/98 backdrop-blur-2xl border-t border-[#C6A66B]/15 border-b border-[#C6A66B]/15 px-8 py-5 flex flex-col gap-2 shadow-xl">
          {navItems.map((item) => {
            const isActive = active === item.name;

            return (
              <a
                key={item.name}
                href={item.href}
                onClick={() => handleNavigation(item.name)}
                aria-current={isActive ? "location" : undefined}
                className={`flex items-center justify-between py-3 border-b border-white/[0.05] text-sm font-medium transition-colors ${
                  isActive
                    ? "text-[#C6A66B]"
                    : "text-[#B9C7D5] hover:text-[#E8E8E3]"
                }`}
              >
                {item.name}

                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6A66B]" />
                )}
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
