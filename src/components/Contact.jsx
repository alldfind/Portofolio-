
import { useEffect, useState } from "react";

import {
  Mail,
  Send,
  MessageCircle,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import useScrollReveal from "../hooks/useScrollReveal";

/* =================================
   SOCIAL MEDIA
================================= */

function SocialLink({ href, label, brand, children }) {
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Kunjungi ${label}`}
      className={`social-link social-link--${brand} group relative isolate flex items-center gap-3 overflow-hidden rounded-lg border px-4 py-4 text-[#B9C7D5] transition-all duration-300 hover:-translate-y-1 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70`}
    >
      {/* Warna brand mengisi kartu dari kiri ke kanan saat hover. */}
      <span aria-hidden="true" className="social-link__brand-fill" />

      {/* Kilatan cahaya menyapu kartu dari kiri ke kanan. */}
      <span aria-hidden="true" className="social-link__shine" />

      <span className="social-link__icon relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-md border">
        {children}
      </span>

      <span className="relative z-10 text-sm font-semibold">{label}</span>

      <span aria-hidden="true" className="social-link__arrow relative z-10 ml-auto text-lg transition-transform duration-300 group-hover:translate-x-1">
        ↗
      </span>
    </a>
  );
}

function GitHubLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path d="M12 .9C5.9.9 1 5.8 1 11.9c0 4.86 3.15 8.98 7.52 10.44.55.1.75-.24.75-.53v-2.05c-3.06.67-3.71-1.3-3.71-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.67 2.57 1.19 3.2.91.1-.71.38-1.19.7-1.46-2.44-.28-5.01-1.22-5.01-5.43 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .92-.29 3.02 1.13.88-.24 1.82-.36 2.75-.36.93 0 1.87.12 2.75.36 2.1-1.42 3.02-1.13 3.02-1.13.6 1.51.22 2.63.11 2.91.7.77 1.13 1.75 1.13 2.95 0 4.22-2.58 5.15-5.04 5.42.4.35.75 1.02.75 2.06v3.05c0 .29.2.64.76.53A11.01 11.01 0 0023 11.9C23 5.8 18.1.9 12 .9Z" />
    </svg>
  );
}

function LinkedInLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM3.55 9h3.57v11.45H3.55V9Z" />
    </svg>
  );
}

function InstagramLogo() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* =================================
   COMMENT TIMESTAMP
================================= */

function formatCommentTime(createdAt, now = Date.now()) {
  if (!createdAt) return "";

  const createdAtMs = new Date(createdAt).getTime();
  if (Number.isNaN(createdAtMs)) return "";

  const elapsedMs = Math.max(0, now - createdAtMs);
  const elapsedMinutes = Math.floor(elapsedMs / (1000 * 60));
  const elapsedHours = Math.floor(elapsedMs / (1000 * 60 * 60));
  const elapsedDays = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));

  if (elapsedMs < 60 * 1000) return "Baru saja";

  if (elapsedMinutes < 60) {
    return `${elapsedMinutes} menit yang lalu`;
  }

  if (elapsedHours < 24) {
    return `${elapsedHours} jam yang lalu`;
  }

  if (elapsedDays < 7) {
    return `${elapsedDays} hari yang lalu`;
  }

  return new Date(createdAtMs).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/* =================================
   COMMENT CARD
================================= */

function CommentCard({ comment, index, now }) {
  const cardReveal = useScrollReveal({
    direction: "bottom",
    duration: 800,
    delay: (index % 3) * 120,
    distance: 35,
  });

  const initial = comment.name?.charAt(0)?.toUpperCase() || "?";
  const isPinned = Boolean(comment.is_pinned);
  const isAdmin = Boolean(comment.is_admin);

  return (
    <article
      ref={cardReveal}
      className={`relative isolate overflow-hidden rounded-xl border p-4 transition-all duration-300 ${
        isPinned
          ? "border-[#C6A66B]/45 bg-[#182641] shadow-[0_0_26px_rgba(198,166,107,0.13),inset_0_1px_0_rgba(232,232,227,0.06)] hover:border-[#C6A66B]/65 hover:shadow-[0_0_32px_rgba(198,166,107,0.19)]"
          : "border-[#A9C8DC]/15 bg-[#101B32]/70 hover:border-[#A9C8DC]/30"
      }`}
    >
      {isPinned && (
        <>
          {/* Soft champagne glow, limited to pinned comments */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-12 h-48 w-48 rounded-full blur-3xl opacity-25"
            style={{
              background:
                "radial-gradient(circle, rgba(198,166,107,0.55) 0%, rgba(38,63,96,0.16) 48%, transparent 72%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-4 left-0 w-[2px] rounded-full bg-gradient-to-b from-transparent via-[#C6A66B]/80 to-transparent"
          />
        </>
      )}

      <div className="relative z-10">
        {isPinned && (
          <div className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D8BD86]">
            <span aria-hidden="true" className="text-sm">✦</span>
            Pinned comment
          </div>
        )}

        <div className="flex items-center gap-3">
          {comment.avatar_url ? (
            <img
              src={comment.avatar_url}
              alt={comment.name}
              loading="lazy"
              className={`h-10 w-10 rounded-full object-cover ${
                isPinned
                  ? "border border-[#C6A66B]/70 shadow-[0_0_12px_rgba(198,166,107,0.22)]"
                  : "border border-[#A9C8DC]/30"
              }`}
            />
          ) : (
            <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-[#263F60] font-semibold text-[#C6A66B] ${
              isPinned
                ? "border border-[#C6A66B]/55 shadow-[0_0_12px_rgba(198,166,107,0.16)]"
                : "border border-[#A9C8DC]/20"
            }`}>
              {initial}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="truncate text-sm font-semibold text-[#E8E8E3]">
                {comment.name}
              </h4>

              {isAdmin && (
                <span
                  className="inline-flex items-center gap-1 rounded-md border border-[#A9C8DC]/35 bg-[#A9C8DC]/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#C9DCE8]"
                  title="Komentar dari pemilik website"
                >
                  <ShieldCheck size={11} />
                  ADMIN
                </span>
              )}

              {isPinned && (
                <span
                  className="inline-flex items-center gap-1 rounded-md border border-[#C6A66B]/40 bg-[#C6A66B]/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#D8BD86]"
                  title="Komentar disematkan"
                >
                  <span aria-hidden="true">✦</span>
                  PINNED
                </span>
              )}
            </div>

            <p
              className="text-xs text-[#8296AA]"
              title={
                comment.created_at && !Number.isNaN(new Date(comment.created_at).getTime())
                  ? new Date(comment.created_at).toLocaleString("id-ID", {
                      dateStyle: "long",
                      timeStyle: "short",
                    })
                  : undefined
              }
            >
              {formatCommentTime(comment.created_at, now)}
            </p>
          </div>
        </div>

        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#B9C7D5]">
          {comment.message}
        </p>
      </div>
    </article>
  );
}

/* =================================
   CONTACT SECTION
================================= */

export default function Contact() {
  const [settings, setSettings] = useState({
    email: "",
    github_url: "",
    linkedin_url: "",
    instagram_url: "",
  });

  const [comments, setComments] = useState([]);
  const [isAdminSession, setIsAdminSession] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  // Perbarui label waktu komentar secara berkala agar tetap akurat.
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 30_000);

    return () => window.clearInterval(intervalId);
  }, []);

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [commentForm, setCommentForm] = useState({
    name: "",
    message: "",
  });

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  const [sendingComment, setSendingComment] = useState(false);
  const [commentFeedback, setCommentFeedback] = useState(null);
  const [commentLoading, setCommentLoading] = useState(true);

  // SCROLL REVEAL
  const headerReveal = useScrollReveal({
    direction: "bottom",
    duration: 900,
    distance: 40,
  });

  const contactReveal = useScrollReveal({
    direction: "left",
    duration: 1000,
    distance: 50,
  });

  const commentsReveal = useScrollReveal({
    direction: "right",
    duration: 1000,
    distance: 50,
  });

  const socialReveal = useScrollReveal({
    direction: "bottom",
    duration: 850,
    delay: 150,
    distance: 35,
  });

  // FETCH SITE SETTINGS
  useEffect(() => {
    let isMounted = true;

    async function fetchSettings() {
      const { data, error } = await supabase
        .from("site_settings")
        .select("email, github_url, linkedin_url, instagram_url")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        console.error("Gagal mengambil Contact settings:", error.message);
        return;
      }

      if (isMounted && data) {
        setSettings((prev) => ({
          ...prev,
          ...data,
        }));
      }
    }

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  // DETECT ADMIN SESSION
  // Badge admin hanya aktif jika sesi login cocok dengan UID di tabel admin_users.
  useEffect(() => {
    let isMounted = true;

    async function checkAdminSession(user) {
      if (!user) {
        if (isMounted) setIsAdminSession(false);
        return;
      }

      const { data, error } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!isMounted) return;

      if (error) {
        console.error("Gagal memeriksa sesi admin:", error.message);
        setIsAdminSession(false);
        return;
      }

      setIsAdminSession(Boolean(data));
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Gagal mengambil sesi:", error.message);
        return;
      }

      checkAdminSession(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      checkAdminSession(session?.user ?? null);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // FETCH APPROVED COMMENTS
  async function fetchComments() {
    setCommentLoading(true);

    const { data, error } = await supabase
      .from("comments")
      .select("id, name, avatar_url, message, created_at, is_pinned, is_admin")
      .eq("status", "approved")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal mengambil komentar:", error.message);
    } else {
      setComments(data || []);
    }

    setCommentLoading(false);
  }

  useEffect(() => {
    fetchComments();
  }, []);

  // CONTACT FORM - MAILTO
  function handleContactSubmit(e) {
    e.preventDefault();

    if (!settings.email) {
      alert("Alamat email belum diatur melalui Admin Dashboard.");
      return;
    }

    const subject = encodeURIComponent("Pesan dari Portfolio");

    const body = encodeURIComponent(
      `Nama: ${contactForm.name}\n` +
      `Email: ${contactForm.email}\n\n` +
      `Pesan:\n${contactForm.message}`
    );

    window.location.href =
      `mailto:${settings.email}?subject=${subject}&body=${body}`;
  }

  // COMMENT AVATAR
  function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSize = 1 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      setCommentFeedback({
        type: "error",
        message: "Gunakan foto berformat JPG, PNG, atau WEBP.",
      });

      e.target.value = "";
      return;
    }

    if (file.size >= maxSize) {
      setCommentFeedback({
        type: "error",
        message: "Ukuran foto harus kurang dari 1 MB.",
      });

      e.target.value = "";
      return;
    }

    if (avatarPreview) URL.revokeObjectURL(avatarPreview);

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setCommentFeedback(null);
  }

  function removeAvatar() {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);

    setAvatarFile(null);
    setAvatarPreview("");
  }

  // COMMENT FORM
  async function handleCommentSubmit(e) {
    e.preventDefault();

    setSendingComment(true);
    setCommentFeedback(null);

    let avatarUrl = null;

    // UPLOAD AVATAR
    if (avatarFile) {
      const fileExtension =
        avatarFile.name.split(".").pop()?.toLowerCase() || "jpg";

      const filePath = `visitor-${crypto.randomUUID()}.${fileExtension}`;

      const { error: uploadError } = await supabase.storage
        .from("comment-avatars")
        .upload(filePath, avatarFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: avatarFile.type,
        });

      if (uploadError) {
        console.error("Gagal upload foto komentar:", uploadError.message);

        setSendingComment(false);
        setCommentFeedback({
          type: "error",
          message: "Foto profil gagal diunggah. Periksa koneksi atau coba foto lain.",
        });

        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("comment-avatars")
        .getPublicUrl(filePath);

      avatarUrl = publicUrlData.publicUrl;
    }

    // INSERT COMMENT AS PENDING
    const { error } = await supabase
      .from("comments")
      .insert([
        {
          name: commentForm.name.trim(),
          avatar_url: avatarUrl,
          message: commentForm.message.trim(),
          status: "pending",
          is_pinned: false,
          is_admin: isAdminSession,
        },
      ]);

    setSendingComment(false);

    if (error) {
      console.error("Gagal mengirim komentar:", error.message);

      setCommentFeedback({
        type: "error",
        message: "Komentar gagal dikirim. Silakan coba lagi.",
      });

      return;
    }

    setCommentForm({
      name: "",
      message: "",
    });

    removeAvatar();

    const avatarInput = document.getElementById("comment-avatar-upload");
    if (avatarInput) avatarInput.value = "";

    setCommentFeedback({
      type: "success",
      message: "Komentar berhasil dikirim dan menunggu persetujuan admin.",
    });
  }

  return (
    <section
      id="contact"
      className="relative z-10 px-6 md:px-10 lg:px-16 py-28 scroll-mt-16"
    >
      <style>{`
        .social-link {
          border-color: rgba(169, 200, 220, 0.16);
          background: rgba(16, 27, 50, 0.72);
          -webkit-tap-highlight-color: transparent;
        }

        .social-link__brand-fill {
          position: absolute;
          inset: 0;
          z-index: 0;
          transform: scaleX(0);
          transform-origin: left center;
          opacity: 0.98;
          transition: transform 560ms cubic-bezier(.2,.8,.2,1);
          pointer-events: none;
        }

        .social-link__shine {
          position: absolute;
          z-index: 5;
          top: -65%;
          bottom: -65%;
          left: -42%;
          width: 28%;
          transform: translateX(-180%) skewX(-22deg);
          opacity: 0;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255,255,255,0.10) 25%,
            rgba(255,255,255,0.62) 50%,
            rgba(255,255,255,0.14) 75%,
            transparent 100%
          );
        }

        .social-link__icon {
          border-color: rgba(169, 200, 220, 0.18);
          background: rgba(16, 27, 50, 0.78);
          color: #E8E8E3;
          transition: background 300ms ease, border-color 300ms ease, transform 300ms ease;
        }

        .social-link__arrow {
          color: rgba(185, 199, 213, 0.78);
          transition: color 300ms ease, transform 300ms ease;
        }

        .social-link--github .social-link__brand-fill {
          background: linear-gradient(110deg, #171515 0%, #24292F 52%, #414A54 100%);
        }

        .social-link--linkedin .social-link__brand-fill {
          background: linear-gradient(110deg, #0A66C2 0%, #0756A4 52%, #004182 100%);
        }

        .social-link--instagram .social-link__brand-fill {
          background: linear-gradient(110deg, #833AB4 0%, #C13584 36%, #E1306C 68%, #FCAF45 100%);
        }

        .social-link:hover .social-link__brand-fill,
        .social-link:focus-visible .social-link__brand-fill {
          transform: scaleX(1);
        }

        .social-link:hover .social-link__shine,
        .social-link:focus-visible .social-link__shine {
          animation: socialBrandShine 850ms ease-out forwards;
        }

        .social-link:hover .social-link__icon,
        .social-link:focus-visible .social-link__icon {
          border-color: rgba(255,255,255,0.38);
          background: rgba(255,255,255,0.14);
          transform: scale(1.04);
        }

        .social-link:hover .social-link__arrow,
        .social-link:focus-visible .social-link__arrow {
          color: #fff;
        }

        @keyframes socialBrandShine {
          0% {
            transform: translateX(-180%) skewX(-22deg);
            opacity: 0;
          }
          12% { opacity: 1; }
          100% {
            transform: translateX(620%) skewX(-22deg);
            opacity: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .social-link,
          .social-link__brand-fill,
          .social-link__icon,
          .social-link__arrow {
            transition: none !important;
          }
          .social-link:hover .social-link__shine,
          .social-link:focus-visible .social-link__shine {
            animation: none !important;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div
          ref={headerReveal}
          className="text-center mb-14"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-9 h-px bg-[#C6A66B]" />

            <span className="text-[#C6A66B] text-xs tracking-[0.25em] uppercase">
              Let's Connect
            </span>

            <span className="w-9 h-px bg-[#C6A66B]" />
          </div>

          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#E8E8E3]">
            Get In Touch
          </h2>

          <p className="mt-4 text-[#AAB8C7] text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Have a question, project idea, or just want to say hello?
            Feel free to reach out.
          </p>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 lg:gap-8 items-start">

          {/* LEFT - CONTACT FORM */}
          <div className="space-y-7">

            <div
              ref={contactReveal}
              className="rounded-xl border border-[#A9C8DC]/15 bg-[#101B32]/90 backdrop-blur-xl p-6 md:p-8"
            >
              <div className="flex items-center gap-3 mb-7">
                <div className="p-3 rounded-lg border border-[#C6A66B]/25 bg-[#263F60]/50 text-[#C6A66B]">
                  <Mail size={22} />
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-[#E8E8E3]">
                    Send Me a Message
                  </h3>

                  <p className="text-sm text-[#8296AA]">
                    Let's discuss something interesting.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleContactSubmit}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm text-[#B9C7D5] mb-2">
                    Your Name
                  </label>

                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={contactForm.name}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        name: e.target.value,
                      })
                    }
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 rounded-lg bg-[#263F60]/20 border border-[#A9C8DC]/15 text-[#E8E8E3] placeholder:text-[#8296AA]/60 outline-none focus:border-[#C6A66B]/60 focus:bg-[#263F60]/35 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[#B9C7D5] mb-2">
                    Your Email
                  </label>

                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        email: e.target.value,
                      })
                    }
                    placeholder="example@email.com"
                    className="w-full px-4 py-3 rounded-lg bg-[#263F60]/20 border border-[#A9C8DC]/15 text-[#E8E8E3] placeholder:text-[#8296AA]/60 outline-none focus:border-[#C6A66B]/60 focus:bg-[#263F60]/35 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[#B9C7D5] mb-2">
                    Your Message
                  </label>

                  <textarea
                    required
                    rows={5}
                    maxLength={3000}
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        message: e.target.value,
                      })
                    }
                    placeholder="Write your message here..."
                    className="w-full px-4 py-3 rounded-lg bg-[#263F60]/20 border border-[#A9C8DC]/15 text-[#E8E8E3] placeholder:text-[#8296AA]/60 outline-none focus:border-[#C6A66B]/60 focus:bg-[#263F60]/35 transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="group w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-lg bg-[#C6A66B] text-[#101B32] font-semibold text-sm tracking-wide hover:bg-[#D6BB89] hover:-translate-y-0.5 transition-all duration-300"
                >
                  Send Message

                  <Send
                    size={17}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>
              </form>
            </div>

            {/* SOCIAL MEDIA */}
            <div
              ref={socialReveal}
              className="rounded-xl border border-[#A9C8DC]/15 bg-[#101B32]/90 backdrop-blur-xl p-6 md:p-8"
            >
              <div className="mb-5">
                <h3 className="text-xl font-semibold text-[#E8E8E3]">
                  Connect With Me
                </h3>

                <p className="mt-1 text-sm text-[#8296AA]">
                  Find me on social platforms.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <SocialLink
                  href={settings.github_url}
                  label="GitHub"
                  brand="github"
                >
                  <GitHubLogo />
                </SocialLink>

                <SocialLink
                  href={settings.linkedin_url}
                  label="LinkedIn"
                  brand="linkedin"
                >
                  <LinkedInLogo />
                </SocialLink>

                <SocialLink
                  href={settings.instagram_url}
                  label="Instagram"
                  brand="instagram"
                >
                  <InstagramLogo />
                </SocialLink>
              </div>
            </div>
          </div>

          {/* RIGHT - COMMENTS */}
          <div
            ref={commentsReveal}
            className="rounded-xl border border-[#A9C8DC]/15 bg-[#263F60]/35 backdrop-blur-xl p-6 md:p-8"
          >
            <div className="flex items-center gap-3 mb-7">
              <div className="p-3 rounded-lg border border-[#C6A66B]/25 bg-[#101B32]/70 text-[#C6A66B]">
                <MessageCircle size={22} />
              </div>

              <div>
                <h3 className="text-xl font-semibold text-[#E8E8E3]">
                  Community Comments
                </h3>

                <p className="text-sm text-[#8296AA]">
                  Share your thoughts and feedback.
                </p>
                {isAdminSession && (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-[#A9C8DC]/30 bg-[#A9C8DC]/10 px-2 py-1 text-[10px] font-semibold tracking-wide text-[#C9DCE8]">
                    <ShieldCheck size={12} />
                    ADMIN SESSION DETECTED
                  </span>
                )}
              </div>
            </div>

            {/* COMMENT FORM */}
            <form
              onSubmit={handleCommentSubmit}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm text-[#B9C7D5] mb-2">
                  Your Name
                </label>

                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={commentForm.name}
                  onChange={(e) =>
                    setCommentForm({
                      ...commentForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 rounded-lg bg-[#101B32]/70 border border-[#A9C8DC]/15 text-[#E8E8E3] placeholder:text-[#8296AA]/60 outline-none focus:border-[#C6A66B]/60 transition-all"
                />
              </div>

              {/* OPTIONAL PROFILE PHOTO */}
              <div>
                <label className="block text-sm text-[#B9C7D5] mb-2">
                  Profile Photo <span className="text-[#8296AA]">(Optional)</span>
                </label>

                <div className="flex items-center gap-4 rounded-lg border border-[#A9C8DC]/15 bg-[#101B32]/50 p-3">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Preview foto profil"
                      className="h-14 w-14 rounded-full object-cover border border-[#C6A66B]/50"
                    />
                  ) : (
                    <div className="h-14 w-14 shrink-0 rounded-full flex items-center justify-center bg-[#263F60] border border-[#A9C8DC]/20 text-[#A9C8DC]">
                      <MessageCircle size={21} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="comment-avatar-upload"
                      className="inline-flex cursor-pointer items-center justify-center rounded-md border border-[#C6A66B]/30 bg-[#C6A66B]/10 px-3 py-2 text-xs font-semibold text-[#C6A66B] hover:bg-[#C6A66B]/20 transition-colors"
                    >
                      {avatarPreview ? "Change Photo" : "Choose Photo"}
                    </label>

                    <input
                      id="comment-avatar-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />

                    <p className="mt-1.5 text-xs text-[#8296AA]">
                      JPG, PNG, WEBP · Harus kurang dari 1 MB
                    </p>
                  </div>

                  {avatarPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        removeAvatar();

                        const input = document.getElementById("comment-avatar-upload");
                        if (input) input.value = "";
                      }}
                      className="shrink-0 rounded-md px-3 py-2 text-xs text-rose-300 hover:bg-rose-400/10 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm text-[#B9C7D5] mb-2">
                  Your Comment
                </label>

                <textarea
                  required
                  minLength={2}
                  maxLength={1000}
                  rows={4}
                  value={commentForm.message}
                  onChange={(e) =>
                    setCommentForm({
                      ...commentForm,
                      message: e.target.value,
                    })
                  }
                  placeholder="Write something nice..."
                  className="w-full px-4 py-3 rounded-lg bg-[#101B32]/70 border border-[#A9C8DC]/15 text-[#E8E8E3] placeholder:text-[#8296AA]/60 outline-none focus:border-[#C6A66B]/60 transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={sendingComment}
                className="group w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-lg border border-[#A9C8DC]/20 bg-[#101B32] text-[#E8E8E3] font-semibold text-sm tracking-wide hover:border-[#C6A66B]/60 hover:text-[#C6A66B] hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sendingComment ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    {avatarFile ? "Uploading & Sending..." : "Sending..."}
                  </>
                ) : (
                  <>
                    Post Comment

                    <Send
                      size={17}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </>
                )}
              </button>
            </form>

            {/* FEEDBACK */}
            {commentFeedback && (
              <div
                className={`mt-4 p-3 rounded-lg flex items-start gap-2 text-sm ${
                  commentFeedback.type === "success"
                    ? "bg-emerald-500/10 border border-emerald-400/20 text-emerald-300"
                    : "bg-red-500/10 border border-red-400/20 text-red-300"
                }`}
              >
                {commentFeedback.type === "success" ? (
                  <CheckCircle2 size={18} className="shrink-0" />
                ) : (
                  <AlertCircle size={18} className="shrink-0" />
                )}

                {commentFeedback.message}
              </div>
            )}

            {/* COMMENT LIST */}
            <div className="mt-8">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-semibold tracking-wide text-[#E8E8E3]">
                  Recent Comments
                </h4>

                <span className="text-xs text-[#8296AA]">
                  {comments.length} approved
                </span>
              </div>

              {commentLoading ? (
                <div className="flex items-center justify-center py-10 text-[#A9C8DC]">
                  <Loader2 size={20} className="animate-spin mr-2" />
                  Loading comments...
                </div>
              ) : comments.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-[#A9C8DC]/20 rounded-lg">
                  <MessageCircle
                    size={30}
                    className="mx-auto text-[#8296AA] mb-3"
                  />

                  <p className="text-sm text-[#B9C7D5]">
                    No comments yet.
                  </p>

                  <p className="text-xs text-[#8296AA] mt-1">
                    Be the first to share your thoughts!
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {comments.map((comment, index) => (
                    <CommentCard
                      key={comment.id}
                      comment={comment}
                      index={index}
                      now={currentTime}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
