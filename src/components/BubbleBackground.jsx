
import { useMemo } from "react";

export default function BubbleBackground() {
  const bubbles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        size: Math.random() * 42 + 12,
        left: Math.random() * 100,
        duration: Math.random() * 20 + 20,
        delay: Math.random() * -35,
        drift: Math.random() * 70 - 35,
      })),
    []
  );

  return (
    <div
      className="
        fixed inset-0
        overflow-hidden
        pointer-events-none
        z-0
        bg-[#101B32]
      "
      aria-hidden="true"
    >
      {/* BASE BACKGROUND */}
      <div className="absolute inset-0 bg-[#101B32]" />

      {/* FONTAINE BLUE ATMOSPHERE */}
      <div
        className="
          absolute -top-48 -left-40
          h-[600px] w-[600px]
          rounded-full
          bg-[#263F60]/40
          blur-[150px]
        "
      />

      <div
        className="
          absolute -bottom-48 -right-40
          h-[600px] w-[600px]
          rounded-full
          bg-[#263F60]/30
          blur-[160px]
        "
      />

      {/* SUBTLE WATER REFLECTION */}
      <div
        className="
          absolute top-[30%] left-[35%]
          h-[450px] w-[450px]
          rounded-full
          bg-[#A9C8DC]/[0.07]
          blur-[150px]
        "
      />

      {/* SUBTLE ARCHITECTURAL GRID */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(217,224,228,0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(217,224,228,0.3) 1px, transparent 1px)
          `,
          backgroundSize: "75px 75px",
        }}
      />

      {/* FLOATING WATER BUBBLES */}
      {bubbles.map((bubble) => (
        <div
          key={bubble.id}
          className="
            absolute bottom-[-100px]
            animate-bubble
          "
          style={{
            width: `${bubble.size}px`,
            height: `${bubble.size}px`,
            left: `${bubble.left}%`,
            animationDuration: `${bubble.duration}s`,
            animationDelay: `${bubble.delay}s`,
            "--drift": `${bubble.drift}px`,
          }}
        >
          <div
            className="
              h-full w-full
              rounded-full
              border border-[#D9E0E4]/20
              bg-gradient-to-br
              from-white/[0.09]
              via-[#A9C8DC]/[0.035]
              to-[#263F60]/[0.08]
              shadow-[inset_0_0_10px_rgba(217,224,228,0.06)]
              animate-bubble-sway
            "
          />
        </div>
      ))}
    </div>
  );
}
