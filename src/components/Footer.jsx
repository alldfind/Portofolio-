import { ArrowUp, Sparkles } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <footer className="relative border-t border-[#A9C8DC]/10 bg-[#101B32]">
      <div className="mx-auto max-w-7xl px-6 py-8 md:px-10 lg:px-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          {/* BRAND */}
          <div className="space-y-2">
            <p className="text-base font-semibold tracking-wide text-[#E8E8E3]">
              Aldy <span className="text-[#C6A66B]">Firmansyah</span>
            </p>

            <p className="max-w-md text-xs leading-relaxed text-[#8296AA] sm:text-sm">
              This portfolio is still a work in progress. I’m continuously
              improving it and adding new things along the way.
            </p>
          </div>

          {/* STATUS + COPYRIGHT */}
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C6A66B]/25 bg-[#C6A66B]/[0.07] px-3 py-1.5 text-[11px] font-medium tracking-wide text-[#D8BD86]">
              <Sparkles size={13} aria-hidden="true" />
              Still evolving
            </span>

            <p className="text-xs text-[#8296AA]">
              © {currentYear} Aldy Firmansyah. All rights reserved.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#A9C8DC]/[0.07] pt-5">
          <p className="text-[10px] tracking-[0.16em] text-[#8296AA]/70">
            MADE WITH CARE
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group inline-flex items-center gap-2 rounded-md px-2 py-1 text-xs text-[#A9C8DC] transition-colors duration-300 hover:text-[#C6A66B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B]"
          >
            Back to top
            <ArrowUp
              size={14}
              className="transition-transform duration-300 group-hover:-translate-y-1"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
