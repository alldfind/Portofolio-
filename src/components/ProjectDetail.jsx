
import {
  ArrowLeft,
  ExternalLink,
  Code2,
  Layers,
  Star,
} from "lucide-react";

import useScrollReveal from "../hooks/useScrollReveal";

export default function ProjectDetail({ project, onBack }) {
  const breadcrumbReveal = useScrollReveal({
    direction: "top",
    duration: 750,
    distance: 25,
    threshold: 0.1,
  });

  const titleReveal = useScrollReveal({
    direction: "left",
    duration: 850,
    distance: 45,
    threshold: 0.1,
  });

  const descriptionReveal = useScrollReveal({
    direction: "bottom",
    duration: 850,
    delay: 100,
    distance: 35,
    threshold: 0.1,
  });

  const statsReveal = useScrollReveal({
    direction: "left",
    duration: 850,
    delay: 120,
    distance: 35,
    threshold: 0.1,
  });

  const actionsReveal = useScrollReveal({
    direction: "bottom",
    duration: 800,
    delay: 100,
    distance: 30,
    threshold: 0.1,
  });

  const technologiesReveal = useScrollReveal({
    direction: "bottom",
    duration: 850,
    distance: 35,
    threshold: 0.1,
  });

  const imageReveal = useScrollReveal({
    direction: "right",
    duration: 950,
    distance: 55,
    threshold: 0.1,
  });

  const featuresReveal = useScrollReveal({
    direction: "bottom",
    duration: 850,
    delay: 120,
    distance: 40,
    threshold: 0.1,
  });

  if (!project) return null;

  const technologies = project.technologies || [];
  const features = project.features || [];

  return (
    <section className="relative z-10 min-h-screen px-6 md:px-10 lg:px-16 pt-10 md:pt-14 pb-20">
      <div className="max-w-7xl mx-auto">

        {/* BREADCRUMB */}
        <div
          ref={breadcrumbReveal}
          className="flex flex-wrap items-center gap-3 mb-10 text-sm"
        >
          <button
            onClick={onBack}
            className="
              flex items-center gap-2
              px-4 py-2 rounded-lg
              border border-[#A9C8DC]/20
              bg-[#263F60]/25
              text-[#B9C7D5]
              hover:text-[#C6A66B]
              hover:border-[#C6A66B]/50
              hover:bg-[#263F60]/50
              transition-all duration-300
            "
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <span className="text-[#8296AA]">Projects</span>
          <span className="text-[#C6A66B]/60">›</span>

          <span className="text-[#C6A66B] truncate max-w-[200px] md:max-w-none">
            {project.title}
          </span>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-start">

          {/* LEFT COLUMN */}
          <div>

            {/* TITLE */}
            <div ref={titleReveal}>
              <p className="flex items-center gap-2 mb-4 text-xs font-semibold tracking-[0.2em] uppercase text-[#C6A66B]">
                <span className="w-7 h-px bg-[#C6A66B]" />
                Project Overview
              </p>

              <h1 className="
                text-4xl md:text-5xl lg:text-6xl
                font-semibold tracking-tight
                leading-[1.1]
                text-[#E8E8E3]
                break-words
              ">
                {project.title}
              </h1>

              <div className="flex items-center gap-2 mt-6 mb-7">
                <span className="w-12 h-[2px] bg-[#C6A66B]" />
                <span className="w-2 h-2 rotate-45 border border-[#C6A66B]" />
                <span className="w-7 h-px bg-[#A9C8DC]/35" />
              </div>
            </div>

            {/* DESCRIPTION */}
            <div ref={descriptionReveal}>
              <p className="
                text-[#B9C7D5]
                text-base
                leading-[1.9]
                whitespace-pre-line
              ">
                {project.long_description ||
                  project.description ||
                  "Belum ada deskripsi proyek."}
              </p>
            </div>

            {/* STATISTICS */}
            <div
              ref={statsReveal}
              className="
                grid grid-cols-2 gap-3
                mt-8 p-3
                rounded-xl
                border border-[#A9C8DC]/15
                bg-[#263F60]/20
              "
            >
              <div className="
                flex items-center gap-3
                p-3 rounded-lg
                bg-[#101B32]/80
                border border-[#A9C8DC]/10
              ">
                <div className="
                  p-2 rounded-lg
                  bg-[#263F60]/60
                  text-[#C6A66B]
                  border border-[#C6A66B]/15
                ">
                  <Code2 size={20} />
                </div>

                <div>
                  <p className="text-xl font-semibold text-[#E8E8E3]">
                    {technologies.length}
                  </p>
                  <p className="text-xs text-[#8296AA]">
                    Total Teknologi
                  </p>
                </div>
              </div>

              <div className="
                flex items-center gap-3
                p-3 rounded-lg
                bg-[#101B32]/80
                border border-[#A9C8DC]/10
              ">
                <div className="
                  p-2 rounded-lg
                  bg-[#263F60]/60
                  text-[#A9C8DC]
                  border border-[#A9C8DC]/15
                ">
                  <Layers size={20} />
                </div>

                <div>
                  <p className="text-xl font-semibold text-[#E8E8E3]">
                    {features.length}
                  </p>
                  <p className="text-xs text-[#8296AA]">
                    Fitur Utama
                  </p>
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div ref={actionsReveal} className="flex flex-wrap gap-3 mt-7">

              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    flex items-center gap-2
                    px-6 py-3 rounded-lg
                    bg-[#C6A66B]
                    text-[#101B32]
                    font-semibold text-sm
                    hover:bg-[#D6BB89]
                    hover:-translate-y-0.5
                    transition-all duration-300
                  "
                >
                  <ExternalLink size={17} />
                  Live Demo
                </a>
              )}

              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    flex items-center gap-2
                    px-6 py-3 rounded-lg
                    border border-[#A9C8DC]/25
                    bg-[#263F60]/25
                    text-[#E8E8E3]
                    font-semibold text-sm
                    hover:border-[#C6A66B]/55
                    hover:text-[#C6A66B]
                    hover:bg-[#263F60]/50
                    hover:-translate-y-0.5
                    transition-all duration-300
                  "
                >
                  <Code2 size={17} />
                  GitHub
                </a>
              )}
            </div>

            {/* TECHNOLOGIES */}
            <div ref={technologiesReveal} className="mt-10">
              <h2 className="
                flex items-center gap-3
                text-lg font-semibold
                text-[#E8E8E3] mb-5
              ">
                <Code2 size={19} className="text-[#C6A66B]" />
                Technologies Used
              </h2>

              <div className="flex flex-wrap gap-2">
                {technologies.map((tech, index) => (
                  <span
                    key={index}
                    className="
                      flex items-center gap-2
                      px-3 py-2 rounded-lg
                      border border-[#A9C8DC]/15
                      bg-[#263F60]/30
                      text-sm text-[#B9C7D5]
                      transition-colors duration-300
                      hover:border-[#C6A66B]/45
                      hover:text-[#C6A66B]
                    "
                  >
                    <Layers size={14} className="text-[#C6A66B]" />
                    {tech}
                  </span>
                ))}

                {technologies.length === 0 && (
                  <p className="text-sm text-[#8296AA]">
                    Belum ada teknologi.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-7">

            {/* PROJECT IMAGE */}
            <div
              ref={imageReveal}
              className="
                overflow-hidden rounded-xl
                border border-[#A9C8DC]/20
                bg-[#101B32]
                shadow-[0_16px_45px_rgba(0,0,0,0.22)]
              "
            >
              {project.image_url ? (
                <img
                  src={project.image_url}
                  alt={project.title}
                  loading="eager"
                  className="
                    block w-full aspect-video
                    object-cover
                    transition-transform duration-700
                    hover:scale-[1.025]
                  "
                />
              ) : (
                <div className="
                  w-full aspect-video
                  flex items-center justify-center
                  text-[#A9C8DC]/40
                ">
                  <Code2 size={55} />
                </div>
              )}
            </div>

            {/* KEY FEATURES */}
            <div
              ref={featuresReveal}
              className="
                rounded-xl
                border border-[#A9C8DC]/15
                bg-[#263F60]/25
                p-6 md:p-7
              "
            >
              <div className="flex items-center gap-3 mb-7">
                <div className="
                  flex items-center justify-center
                  w-9 h-9 rounded-lg
                  border border-[#C6A66B]/20
                  bg-[#101B32]/70
                  text-[#C6A66B]
                ">
                  <Star size={18} />
                </div>

                <h2 className="text-lg font-semibold text-[#E8E8E3]">
                  Key Features
                </h2>
              </div>

              <div className="space-y-5">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="
                      flex items-start gap-3
                      text-sm leading-relaxed
                      text-[#B9C7D5]
                    "
                  >
                    <span className="
                      w-1.5 h-1.5 mt-[7px]
                      rounded-full
                      bg-[#C6A66B]
                      shrink-0
                    " />
                    {feature}
                  </div>
                ))}

                {features.length === 0 && (
                  <p className="text-sm text-[#8296AA]">
                    Belum ada fitur yang ditambahkan.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
