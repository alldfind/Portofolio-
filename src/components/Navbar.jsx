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

  // SCROLL SPY: DETEKSI SECTION YANG SEDANG DILIHAT
  useEffect(() => {
    let frameId = null;

    const updateScrollState = () => {
      const scrollY =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        0;

      const viewportHeight = window.innerHeight;
      const documentHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      const maxScroll = Math.max(0, documentHeight - viewportHeight);

      setScrolled(scrollY > 30);

      // Garis aktivasi berada di bawah navbar, tetapi tidak terlalu jauh
      // agar perubahan active menu terasa responsif di layar HP.
      const activationPoint = scrollY + Math.min(150, viewportHeight * 0.28);

      let currentSection = navItems[0];
      let foundSection = false;

      for (const item of navItems) {
        const section = document.getElementById(item.id);
        if (!section) continue;

        const sectionTop = section.getBoundingClientRect().top + scrollY;

        if (sectionTop <= activationPoint + 1) {
          currentSection = item;
          foundSection = true;
        }
      }

      // Jika browser berada sangat dekat dengan bagian paling bawah,
      // Contact menjadi active meskipun tinggi section berubah di HP.
      if (maxScroll > 0 && scrollY >= maxScroll - 8) {
        currentSection = navItems[navItems.length - 1];
      }

      // Jika layout belum selesai dimuat dan belum ada section yang
      // melewati garis aktivasi, pertahankan Home sebagai active.
      if (!foundSection && scrollY < 10) {
        currentSection = navItems[0];
      }

      setActive((previous) =>
        previous === currentSection.name ? previous : currentSection.name
      );

      frameId = null;
    };

    const scheduleUpdate = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(updateScrollState);
    };

    // Jalankan beberapa kali setelah mount untuk mengakomodasi layout
    // yang berubah setelah data Supabase dan gambar selesai dimuat.
    scheduleUpdate();
    const firstFrame = window.requestAnimationFrame(scheduleUpdate);
    const secondFrame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(scheduleUpdate);
    });

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("load", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);

    // Pantau perubahan tinggi/layout section saat konten async selesai dimuat.
    let resizeObserver;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(document.body);
      resizeObserver.observe(document.documentElement);

      navItems.forEach((item) => {
        const section = document.getElementById(item.id);
        if (section) resizeObserver.observe(section);
      });
    }

    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("load", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
      resizeObserver?.disconnect();
    };
  }, []);

  // CLOSE MOBILE MENU WITH ESCAPE
  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  // SCROLL TO SECTION
  const handleNavigation = (event, item) => {
    event.preventDefault();
    setMenuOpen(false);
    setActive(item.name);

    const target = document.getElementById(item.id);
    if (!target) {
      console.warn(`Section dengan id "${item.id}" tidak ditemukan.`);
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const handleBrandClick = (event) => {
    handleNavigation(event, navItems[0]);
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
          onClick={handleBrandClick}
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
                onClick={(event) => handleNavigation(event, item)}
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
                    isActive ? "w-full" : "w-0 group-hover:w-full"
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
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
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
        id="mobile-navigation"
        aria-hidden={!menuOpen}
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
                tabIndex={menuOpen ? 0 : -1}
                onClick={(event) => handleNavigation(event, item)}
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
