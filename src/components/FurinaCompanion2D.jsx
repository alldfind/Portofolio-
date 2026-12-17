import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "../lib/supabase";

const FURINA_IMAGE = "/images/furina-companion.png";
const CHAT_FUNCTION = "furina-chat";
const MAX_MESSAGE_LENGTH = 1000;
const MAX_LOADED_MESSAGES = 100;

// Timing untuk bubble dialog.
const FIRST_GREETING_DELAY_MS = 1600; // setelah Furina selesai masuk (active = true)
const SPEECH_VISIBLE_MS = 6500; // bubble hilang sendiri setelah beberapa detik
const IDLE_INTERVAL_MS = 14000; // jeda antar dialog idle
const HOVER_COOLDOWN_MS = 20000; // jeda minimal antar reaksi hover
const RETURN_AFTER_MS = 30000; // sapaan saat pengunjung kembali ke tab

const WELCOME_LINES = [
  "Oh? Selamat datang. Aku Furina. Ada yang ingin kau bicarakan? Kau juga boleh bertanya tentang portfolio ini.",
  "Akhirnya ada yang membuka chat. Silakan, panggung ini milikmu, tapi tetap aku bintangnya.",
  "Halo! Aku Furina, penjaga sudut portofolio ini. Tanyakan apa saja, aku tidak menggigit.",
  "Tirai chat sudah terbuka. Mau tanya soal proyek, atau sekadar ingin ditemani?",
];

// Pertanyaan cepat di chat kosong.
const QUICK_PROMPTS = [
  "Website ini dibuat pakai apa?",
  "Ceritakan tentang proyek di sini",
  "Skill apa saja yang ditampilkan?",
  "Kamu suka kue apa, Furina?",
];

const IDLE_GROUPS = {
  // Menyambut pengunjung
  greeting: [
    "Oh? Ada pengunjung baru. Selamat datang di panggungku!",
    "Akhirnya ada yang mampir. Kukira aku akan tampil untuk kursi kosong.",
    "Selamat datang. Tenang, kamu boleh kagum, aku tidak keberatan.",
    "Wah, tamu! Cepat, duduk yang rapi, pertunjukan segera dimulai.",
    "Kamu datang tepat waktu. Aku baru saja mau merasa kesepian.",
    "Tirai sudah terbuka, dan kamu penonton pertamaku hari ini. Beruntung sekali.",
    "Oho, ada yang baru tiba. Semoga kamu siap dengan pesonaku.",
    "Selamat datang di sudutku. Anggap saja rumah sendiri, tapi jangan sentuh propertiku.",
    "Aku sudah menyiapkan panggung. Tinggal kamu yang bersikap manis.",
    "Halo, pendatang! Aku Furina. Ya, kamu boleh berdebar.",
    "Ah, wajah baru. Biar kutebak: kamu datang karena penasaran padaku.",
    "Silakan masuk. Tiket gratis hari ini, anggap saja kemurahan hatiku.",
    "Aku sudah berlatih sapaan ini sepuluh kali. Bagaimana, mulus?",
    "Satu penonton lagi. Pertunjukan hari ini resmi layak digelar.",
    "Oh, halo. Jangan gugup, aku memang menawan, tapi tetap ramah.",
    "Pengunjung yang punya selera biasanya mendarat di tempat yang tepat. Selamat datang.",
  ],

  // Mengajak melihat portfolio
  portfolio: [
    "Sudah sempat melihat proyek-proyek di sini? Jangan bilang belum.",
    "Proyek-proyek itu dibuat dengan susah payah. Setidaknya lirik sebentar.",
    "Scroll sedikit ke bawah. Aku jamin tidak ada yang membosankan.",
    "Portofolio ini bagus, tapi tentu bukan bagian terbaiknya. Itu aku.",
    "Kalau penasaran dengan skill-nya, tanya saja. Aku lebih tahu daripada tampangku.",
    "Proyek-proyeknya menunggu di bawah. Tidak semegah aku, tapi layak dilihat.",
    "Jangan pulang sebelum melihat satu proyek. Itu etika bertamu.",
    "Mau tahu teknologi di balik website ini? Tanya aku, bukan mesin pencari.",
    "Ada karya di sini yang dikerjakan serius. Hargai dengan satu klik saja.",
    "Aku pemandu yang bagus, lho. Tunjuk proyek mana, nanti kujelaskan.",
    "Halaman ini memang megah, tapi isinya yang paling penting. Cek proyeknya.",
    "Portofolio tanpa dilihat itu seperti opera tanpa penonton. Jangan buat aku sedih.",
    "Kalau sudah lihat satu proyek, lihat juga yang lain. Jangan pilih kasih.",
    "Setiap proyek di sini punya cerita. Aku yang menceritakannya, tentu saja.",
    "Mau rekomendasi proyek untuk dilihat dulu? Tanya saja.",
    "Kamu bisa menjelajah sendiri, atau kutemani. Pilihan kedua jelas lebih seru.",
  ],

  // Jahil dan suka menggoda
  teasing: [
    "Jangan hanya melihat-lihat, sapa aku juga sesekali.",
    "Kamu memandangiku terus. Ya, aku maklum, aku memang menarik.",
    "Aku tidak menunggu kamu bicara. ...Tapi kalau kamu mau, aku tidak melarang.",
    "Diam-diam saja? Baiklah. Tapi aku mencatat setiap detiknya.",
    "Kursor-mu mondar-mandir dari tadi. Mau klik aku, kan? Ketahuan.",
    "Aku tidak bosan, kok. Aku hanya... sedang meninjau suasana. Lama.",
    "Sudah berapa menit kamu di sini tanpa bilang apa-apa? Aku menghitung, lho.",
    "Malu-malu, ya? Tenang, aku sudah terbiasa dikagumi diam-diam.",
    "Jari-jarimu itu cuma untuk scroll? Sayang sekali, padahal ada aku.",
    "Kalau kamu pergi tanpa pamit, aku akan pura-pura tidak peduli. Pura-pura.",
    "Aku bisa melihatmu ragu mengetik. Sudah, kirim saja, aku tidak menilai. Banyak.",
    "Kamu ini pendiam atau sengaja membuatku penasaran? Taktik yang cukup bagus.",
    "Kamu sengaja mengabaikanku, atau aku terlalu menyilaukan untuk disapa?",
    "Satu kata saja cukup, lho. \"Halo\" itu gratis.",
    "Aku tidak cemberut. Ini ekspresi anggun saat menunggu.",
    "Kalau ketahuan melirik terus, bilang saja. Aku tidak akan membocorkannya. Mungkin.",
  ],

  // Mengajak pengunjung mengobrol
  invite: [
    "Hm? Aku sedang tidak sibuk. Ada yang ingin kau tanyakan?",
    "Kalau ada pertanyaan, ajukan sekarang. Mood-ku sedang bagus.",
    "Mau ngobrol? Klik tombol chat. Aku tidak menggigit.",
    "Aku siap mendengarkan, selama topiknya tidak membosankan.",
    "Ada yang mengganjal di pikiranmu? Serahkan padaku. Atau cuma mau berbasa-basi juga boleh.",
    "Pertanyaan sepele pun boleh. Aku akan menjawab seolah-olah itu perkara pengadilan.",
    "Tombol chat itu bukan hiasan. Tekan, dan buktikan keberanianmu.",
    "Mau tanya soal proyek, teknologi, atau sekadar ingin tahu aku suka kue apa? Semua boleh.",
    "Obrolan denganku itu gratis, sebuah kehormatan yang jarang kuberikan.",
    "Kalau kamu bingung mau mulai dari mana, mulai saja dengan \"halo\".",
    "Ayo bicara. Aku janji tidak sepenuhnya menjawab dengan sombong.",
    "Aku punya banyak jawaban dan sedikit kesabaran. Pakai selagi sempat.",
    "Tanyakan apa saja. Hal-hal tidak penting pun akan kujawab dengan penuh gaya.",
    "Chat di bawah itu bukan pajangan. Ayo, pakai.",
    "Mau tahu rahasia website ini? Tanya dulu dengan sopan.",
    "Kalau kamu bosan membaca, ajak aku bicara. Aku jauh lebih seru dari paragraf.",
  ],

  // Gengsi, drama, dan selera
  vain: [
    "Aku sedang memikirkan kue. Jangan tanya kue apa, itu rahasia panggung.",
    "Seandainya ada pencuci mulut di sini, hari ini pasti lebih sempurna.",
    "Bintang panggung juga perlu istirahat. Tapi tentu saja aku tidak lelah.",
    "Kalau ada yang bilang aku berlebihan, mereka belum melihat pertunjukanku yang sebenarnya.",
    "Setiap sudut halaman ini lebih indah karena aku ada. Fakta, bukan sombong.",
    "Kue stroberi, puding, atau macaron? Pertanyaan terbesar yang pernah kupikirkan hari ini.",
    "Aku tidak pernah salah kostum. Aku hanya membuat tren lebih dulu.",
    "Setiap gerakanku itu elegan. Kamu boleh mencatat untuk dipelajari.",
    "Kalau semua orang sehebat aku, dunia butuh panggung yang lebih besar.",
    "Pencuci mulut itu bukan kemewahan. Itu kebutuhan dasar seorang bintang.",
    "Aku terlalu bersinar untuk halaman sekecil ini, tapi baiklah, aku mengalah.",
    "Aku tidak sombong. Aku hanya jujur tentang betapa luar biasanya diriku.",
    "Kalau pencuci mulut dinilai, aku pasti jadi juri tetapnya.",
    "Aku sudah memikirkan pose terbaik untuk menyambutmu. Ini yang kelima belas.",
    "Pujianmu boleh disimpan dulu. Aku tetap bersinar tanpanya. ...Tapi tolong tetap dikirim.",
    "Kalau ada panggung, aku siap. Kalau tidak ada, aku buat sendiri. Ini contohnya.",
  ],

  // Sisi hangat
  warm: [
    "Silakan menikmati portofolio ini. Aku akan menemanimu di sini.",
    "Kalau hari ini melelahkan, istirahatlah sebentar di sini. Tidak ada yang buru-buru.",
    "Terima kasih sudah mampir. Sungguh, bukan cuma basa-basi.",
    "Santai saja. Lihat-lihatlah sepuasmu.",
    "Kamu sudah bekerja keras hari ini, kan? Ambil napas dulu, tidak ada yang menilai.",
    "Aku senang ada yang mampir. Jangan bilang-bilang, itu rahasia kecilku.",
    "Kalau butuh teman ngobrol, aku di sini. Tidak perlu alasan besar.",
    "Pelan-pelan saja. Aku tidak ke mana-mana.",
    "Semoga kunjunganmu menyenangkan. Itu doa tulus dari seorang bintang.",
    "Apa pun kabarmu hari ini, semoga lebih ringan setelah mampir ke sini.",
    "Kalau kamu lelah menjelajah, berhenti sebentar tidak apa-apa. Aku tidak akan mengeluh.",
    "Terima kasih sudah meluangkan waktu untuk melihat-lihat. Itu berarti.",
    "Hari yang sibuk? Duduk dulu. Biar aku saja yang berisik di sini.",
    "Apa pun yang kamu cari di sini, semoga ketemu.",
  ],

  // Tentang website dan teknologinya (berdasarkan stack yang diketahui)
  tech: [
    "Website ini dibangun dengan React dan Vite. Cepat dan rapi, seperti aku.",
    "Di balik layar ada Supabase yang mengurus data. Pahlawan tanpa sorotan.",
    "Tampilannya ditata dengan Tailwind. Ya, ya, aku tahu, cantik sekali.",
    "Website ini di-deploy lewat Vercel. Tinggal buka dan nikmati.",
    "Skill yang dipamerkan di sini: React, Javascript, Node.js, dan Tailwind. Lumayan, bukan?",
    "Kamu penasaran bagaimana aku bisa bicara? Tanya saja, kujelaskan sebisaku.",
    "Aku ini proyek yang sedang dikembangkan juga, lho. Jadi perlakukan aku dengan hormat.",
  ],

  // Pertanyaan iseng untuk memancing obrolan
  curious: [
    "Dari mana kamu tahu website ini? Aku suka mendengar kisah penemuan.",
    "Kamu suka tampilan website ini? Jawab jujur, tapi sebaiknya memuji.",
    "Menurutmu, kue apa yang paling pantas jadi favorit bintang panggung?",
    "Kalau kamu bisa memilih satu hal untuk dilihat di sini, apa?",
    "Kamu lebih suka aku serius atau santai? Aku bisa keduanya, tentu saja.",
    "Biar kutebak profesimu. ...Tidak, jangan beri tahu dulu. Aku suka misteri.",
  ],
};

// Sapaan pembuka berdasarkan jam lokal pengunjung.
const TIME_LINES = {
  morning: [
    "Pagi! Sudah sarapan? Aku sedang membayangkan kue untuk sarapan.",
    "Pagi-pagi sudah mampir. Kamu pasti disiplin. Atau kurang tidur.",
    "Selamat pagi. Panggung ini sudah kusapu, tinggal menunggu tepuk tanganmu.",
    "Pagi yang bagus untuk melihat portofolio. Dan melihatku, tentu saja.",
  ],
  midday: [
    "Siang begini cocok untuk istirahat sambil berkunjung. Pilihan tepat.",
    "Sudah makan siang? Jangan lupa pencuci mulut. Itu bukan saran, itu perintah.",
    "Matahari sedang tinggi, tapi aku tetap yang paling bersinar.",
    "Siang-siang mampir ke sini? Selera yang bagus.",
  ],
  afternoon: [
    "Sore yang tenang. Waktu yang pas untuk berkeliling pelan-pelan.",
    "Menjelang sore, saatnya teh dan kue. Kalau kamu punya, aku tidak menolak.",
    "Selamat sore. Kamu terlihat butuh jeda. Silakan, jeda di sini.",
    "Sore begini panggungku paling syahdu. Nikmati.",
  ],
  evening: [
    "Selamat malam. Setelah lelah seharian, mampir ke panggungku adalah keputusan bijak.",
    "Malam-malam begini masih menjelajah? Rajin, atau memang belum mengantuk?",
    "Lampu panggung sudah menyala. Selamat datang di pertunjukan malam.",
    "Malam yang tenang. Cocok untuk ngobrol santai denganku.",
  ],
  night: [
    "Larut malam begini masih terjaga? Kita dua jiwa yang belum mau tidur.",
    "Sudah lewat tengah malam. Jangan lupa istirahat, bintang pun perlu tidur.",
    "Tengah malam, pengunjung tersisa, dan aku masih bersinar. Lengkap.",
    "Kalau belum tidur karena kerjaan, semangat. Kalau karena scroll, ya ampun.",
  ],
};

// Reaksi saat kursor mendekati Furina.
const HOVER_LINES = [
  "Oh? Kamu mendekat. Berani juga.",
  "Hati-hati, jangan terlalu dekat. Auraku bisa membuat silau.",
  "Kamu ingin menyentuh bintangnya? Cukup klik saja.",
  "Aku tahu kamu tertarik. Ayo, klik.",
  "Kursor itu jangan hanya berputar-putar. Putuskan!",
  "Hm, dilihat dari jarak sedekat ini, aku tetap sempurna.",
  "Kalau mau bicara, klik. Kalau mau mengagumi, silakan lanjut.",
  "Tangan yang ragu-ragu tidak akan membuka tirai. Klik saja.",
  "Aku tidak keberatan kamu mendekat. Asal sopan.",
  "Nah, begitu. Kamu akhirnya memperhatikan bintang utamanya.",
];

// Reaksi saat pengunjung kembali ke tab setelah lama pergi.
const RETURN_LINES = [
  "Oh, kamu kembali. Kukira sudah lupa padaku.",
  "Lama sekali. Aku hampir mengadakan konser untuk kursi kosong.",
  "Selamat datang kembali. Aku tidak menunggu, hanya kebetulan di sini.",
  "Ada yang menarik di tab sebelah? Semoga tidak lebih menarik dariku.",
  "Ah, penonton setiaku kembali. Pertunjukan dilanjutkan.",
  "Kamu pergi tanpa pamit, tapi baiklah, kumaafkan. Kali ini.",
  "Sudah selesai urusanmu di tempat lain? Sekarang giliranku.",
  "Oh, hai lagi. Aku sempat menghitung berapa lama kamu menghilang. Tidak akan kuberi tahu.",
];

// Dialog saat chat ditutup.
const CLOSE_LINES = [
  "Sudah selesai? Baiklah, tapi jangan pergi terlalu lama.",
  "Percakapan yang menyenangkan. Kucatat sebagai kemenanganku.",
  "Kalau ada pertanyaan lagi, kamu tahu di mana menemukanku.",
  "Sampai nanti. Jangan kangen, tapi kalau kangen, tidak apa-apa.",
  "Menutup chat tanpa pamit? Baik, kali ini kumaafkan.",
  "Terima kasih sudah mengobrol. Lanjutkan jelajahmu, aku tetap di sini.",
  "Nah, kembali ke portofolio. Jangan lupa lihat proyeknya.",
  "Cepat sekali. Tapi baiklah, panggung ini tidak ke mana-mana.",
];

function getRandomItem(items, exclude = null) {
  const pool = items.length > 1 ? items.filter((item) => item !== exclude) : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

function getTimePeriod(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour <= 10) return "morning";
  if (hour >= 11 && hour <= 14) return "midday";
  if (hour >= 15 && hour <= 17) return "afternoon";
  if (hour >= 18 && hour <= 21) return "evening";
  return "night";
}

// Sapaan pertama: campuran sapaan umum dan sapaan sesuai jam.
function getFirstGreeting() {
  const period = TIME_LINES[getTimePeriod()];
  return getRandomItem([...IDLE_GROUPS.greeting, ...period, ...period]);
}

// Shuffle semua baris idle unik agar tiap baris tampil sekali per siklus.
// Siklus baru diacak ulang hanya setelah antrean sebelumnya habis.
function shuffleIdleLines(previousLine = null) {
  const lines = [...new Set(Object.values(IDLE_GROUPS).flat())];

  // Fisher-Yates shuffle.
  for (let index = lines.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [lines[index], lines[randomIndex]] = [lines[randomIndex], lines[index]];
  }

  // Hindari mengulang baris terakhir di awal siklus berikutnya.
  if (lines.length > 1 && lines[0] === previousLine) {
    const swapIndex = 1 + Math.floor(Math.random() * (lines.length - 1));
    [lines[0], lines[swapIndex]] = [lines[swapIndex], lines[0]];
  }

  return lines;
}

function formatTime(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function makeLocalId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function getFunctionErrorMessage(error) {
  try {
    const response = error?.context;

    if (response && typeof response.clone === "function") {
      const payload = await response.clone().json();
      if (typeof payload?.error === "string" && payload.error.trim()) {
        return payload.error;
      }
    }
  } catch {
    // Fall back to the SDK message when the response is not JSON.
  }

  return error?.message || "Backend AI Furina gagal dijalankan.";
}

/**
 * Menampilkan balasan Furina secara bertahap.
 * Teks lengkap tetap tersedia untuk pembaca layar lewat span tersembunyi,
 * dan animasi dilewati jika pengunjung memilih reduced motion.
 */
function TypewriterText({ text, onProgress, onDone }) {
  const [count, setCount] = useState(0);
  const progressRef = useRef(onProgress);
  const doneRef = useRef(onDone);

  useEffect(() => {
    progressRef.current = onProgress;
    doneRef.current = onDone;
  }, [onProgress, onDone]);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      setCount(text.length);
      doneRef.current?.();
      return undefined;
    }

    // Total durasi dijaga sekitar 2,5 detik walaupun balasannya panjang.
    const step = Math.max(2, Math.ceil(text.length / 110));
    let current = 0;

    const timer = window.setInterval(() => {
      current = Math.min(current + step, text.length);
      setCount(current);
      progressRef.current?.();

      if (current >= text.length) {
        window.clearInterval(timer);
        doneRef.current?.();
      }
    }, 22);

    return () => window.clearInterval(timer);
  }, [text]);

  return (
    <>
      <span className="furina-sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, count)}</span>
    </>
  );
}

/**
 * 2D Furina companion with persistent Supabase chat.
 *
 * - Visitors use Supabase Anonymous Auth; no visible login is required.
 * - User messages are inserted by the visitor's own session and protected by RLS.
 * - The furina-chat Edge Function generates and stores assistant replies server-side.
 * - Provider API keys must remain in Supabase Edge Function Secrets.
 * - Semua dialog bubble menunggu prop `active` (selesai WelcomeIntro).
 */
export default function FurinaCompanion2D({ active = true }) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [isCreatingConversation, setIsCreatingConversation] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [visitorId, setVisitorId] = useState(null);
  const [conversationId, setConversationId] = useState(null);
  const [notice, setNotice] = useState("");
  const [bootstrapFailed, setBootstrapFailed] = useState(false);
  const [pendingReply, setPendingReply] = useState(null);
  const [typingMessageId, setTypingMessageId] = useState(null);
  const [welcomeText] = useState(() => getRandomItem(WELCOME_LINES));

  // Bubble dialog: idle (belum pernah tampil) | visible | hiding | hidden
  const [speech, setSpeech] = useState("");
  const [speechPhase, setSpeechPhase] = useState("idle");
  const [speechAnimationKey, setSpeechAnimationKey] = useState(0);
  const [isReacting, setIsReacting] = useState(false);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const launcherRef = useRef(null);
  const bootstrapAttemptedRef = useRef(false);
  const speechPhaseRef = useRef("idle");
  const speechTransitionTimerRef = useRef(null);
  const speechHideTimerRef = useRef(null);
  const reactTimerRef = useRef(null);
  const idleLineQueueRef = useRef([]);
  const lastIdleLineRef = useRef(null);
  const lastHoverLineRef = useRef(null);
  const lastReturnLineRef = useRef(null);
  const lastCloseLineRef = useRef(null);
  const lastHoverAtRef = useRef(0);
  const greetedRef = useRef(false);
  const wasChatOpenRef = useRef(false);

  const setPhase = useCallback((phase) => {
    speechPhaseRef.current = phase;
    setSpeechPhase(phase);
  }, []);

  const clearSpeechTimers = useCallback(() => {
    window.clearTimeout(speechTransitionTimerRef.current);
    window.clearTimeout(speechHideTimerRef.current);
    speechTransitionTimerRef.current = null;
    speechHideTimerRef.current = null;
  }, []);

  // Tampilkan bubble baru, beri hop kecil pada karakter, lalu hilangkan otomatis.
  const showSpeech = useCallback(
    (text) => {
      setSpeech(text);
      setSpeechAnimationKey((current) => current + 1);
      setPhase("visible");

      setIsReacting(true);
      window.clearTimeout(reactTimerRef.current);
      reactTimerRef.current = window.setTimeout(() => setIsReacting(false), 650);

      speechHideTimerRef.current = window.setTimeout(() => {
        setPhase("hiding");
        speechTransitionTimerRef.current = window.setTimeout(
          () => setPhase("hidden"),
          200,
        );
      }, SPEECH_VISIBLE_MS);
    },
    [setPhase],
  );

  // Jika bubble sedang tampil, tutup dulu lalu munculkan teks baru.
  const transitionSpeech = useCallback(
    (nextSpeech) => {
      if (typeof nextSpeech !== "string" || !nextSpeech.trim()) return;

      clearSpeechTimers();

      if (speechPhaseRef.current === "visible") {
        setPhase("hiding");
        speechTransitionTimerRef.current = window.setTimeout(
          () => showSpeech(nextSpeech),
          180,
        );
      } else {
        showSpeech(nextSpeech);
      }
    },
    [clearSpeechTimers, setPhase, showSpeech],
  );

  const silenceSpeech = useCallback(() => {
    clearSpeechTimers();
    setPhase("hidden");
  }, [clearSpeechTimers, setPhase]);

  useEffect(() => {
    return () => {
      window.clearTimeout(speechTransitionTimerRef.current);
      window.clearTimeout(speechHideTimerRef.current);
      window.clearTimeout(reactTimerRef.current);
    };
  }, []);

  const ensureVisitor = useCallback(async () => {
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (sessionData?.session?.user) return sessionData.session.user;

    const { data, error } = await supabase.auth.signInAnonymously();

    if (error) {
      throw new Error(
        "Sesi pengunjung belum tersedia. Pastikan Anonymous Sign-ins aktif di Supabase Authentication.",
      );
    }

    if (!data?.user) {
      throw new Error("Supabase tidak berhasil membuat sesi pengunjung.");
    }

    return data.user;
  }, []);

  const createConversation = useCallback(async (ownerId) => {
    const { data, error } = await supabase
      .from("furina_conversations")
      .insert({
        owner_id: ownerId,
        title: "Percakapan baru",
      })
      .select("id, title, created_at, updated_at")
      .single();

    if (error) throw error;
    return data;
  }, []);

  const loadOrCreateConversation = useCallback(
    async (ownerId) => {
      const { data, error } = await supabase
        .from("furina_conversations")
        .select("id, title, created_at, updated_at")
        .eq("owner_id", ownerId)
        .order("updated_at", { ascending: false })
        .limit(1);

      if (error) throw error;
      if (data?.length) return data[0];

      return createConversation(ownerId);
    },
    [createConversation],
  );

  const loadConversationMessages = useCallback(async (ownerId, activeConversationId) => {
    const { data, error } = await supabase
      .from("furina_messages")
      .select("id, role, content, created_at, model_id")
      .eq("owner_id", ownerId)
      .eq("conversation_id", activeConversationId)
      .order("created_at", { ascending: false })
      .limit(MAX_LOADED_MESSAGES);

    if (error) throw error;
    return (data ?? []).reverse();
  }, []);

  const bootstrapChat = useCallback(async () => {
    setIsBootstrapping(true);
    setBootstrapFailed(false);
    setNotice("");

    try {
      const user = await ensureVisitor();
      setVisitorId(user.id);

      const conversation = await loadOrCreateConversation(user.id);
      setConversationId(conversation.id);

      const loadedMessages = await loadConversationMessages(
        user.id,
        conversation.id,
      );

      setMessages(loadedMessages);

      // Recover a previously saved user message if its AI reply failed or the
      // visitor closed the chat while the request was in progress.
      const lastMessage = loadedMessages[loadedMessages.length - 1];
      if (lastMessage?.role === "user") {
        setPendingReply({
          conversationId: conversation.id,
          userMessageId: lastMessage.id,
          content: lastMessage.content,
        });
        setNotice(
          "Pesan terakhir sudah tersimpan, tetapi balasan Furina belum ditemukan. Kamu bisa mencoba lagi.",
        );
      } else {
        setPendingReply(null);
      }
    } catch (error) {
      console.error("Furina chat initialization:", error);
      setBootstrapFailed(true);
      setNotice(error?.message || "Gagal menyiapkan percakapan Furina.");
    } finally {
      setIsBootstrapping(false);
    }
  }, [ensureVisitor, loadOrCreateConversation, loadConversationMessages]);

  useEffect(() => {
    if (
      isChatOpen &&
      !visitorId &&
      !isBootstrapping &&
      !bootstrapAttemptedRef.current
    ) {
      bootstrapAttemptedRef.current = true;
      bootstrapChat();
    }
  }, [isChatOpen, visitorId, isBootstrapping, bootstrapChat]);

  const retryBootstrap = () => {
    bootstrapAttemptedRef.current = true;
    bootstrapChat();
  };

  const requestAssistantReply = useCallback(
    async ({ activeConversationId, userMessageId, content }) => {
      const { data, error } = await supabase.functions.invoke(CHAT_FUNCTION, {
        body: {
          conversation_id: activeConversationId,
          user_message_id: userMessageId,
          message: content,
        },
      });

      if (error) {
        throw new Error(await getFunctionErrorMessage(error));
      }

      const assistantMessage = data?.message;

      if (
        !assistantMessage?.id ||
        assistantMessage.role !== "assistant" ||
        typeof assistantMessage.content !== "string" ||
        !assistantMessage.content.trim()
      ) {
        throw new Error(
          data?.error ||
            "Backend Furina belum mengembalikan pesan assistant yang tersimpan.",
        );
      }

      return assistantMessage;
    },
    [],
  );

  const appendAssistantMessage = useCallback((assistantMessage) => {
    setMessages((current) => {
      if (current.some((item) => item.id === assistantMessage.id)) {
        return current;
      }
      return [...current, assistantMessage];
    });

    // Balasan baru diketik bertahap; balasan lama dari riwayat tampil penuh.
    setTypingMessageId(assistantMessage.id);
  }, []);

  const refreshCurrentMessages = useCallback(async (ownerId, activeConversationId) => {
    const loadedMessages = await loadConversationMessages(ownerId, activeConversationId);
    setMessages(loadedMessages);
    return loadedMessages;
  }, [loadConversationMessages]);

  const retryPendingReply = async () => {
    if (!pendingReply || isSending || !visitorId) return;

    setIsSending(true);
    setNotice("");

    try {
      // Check the latest row first. If the server saved the assistant response
      // but the browser lost the HTTP response, reload instead of duplicating it.
      const { data: latestMessages, error: latestError } = await supabase
        .from("furina_messages")
        .select("id, role")
        .eq("owner_id", visitorId)
        .eq("conversation_id", pendingReply.conversationId)
        .order("created_at", { ascending: false })
        .limit(1);

      if (latestError) throw latestError;

      const latestMessage = latestMessages?.[0];

      if (latestMessage?.role === "assistant") {
        await refreshCurrentMessages(visitorId, pendingReply.conversationId);
        setPendingReply(null);
        setNotice("Balasan Furina ternyata sudah tersimpan. Riwayat percakapan sudah diperbarui.");
        return;
      }

      if (latestMessage?.id !== pendingReply.userMessageId) {
        await refreshCurrentMessages(visitorId, pendingReply.conversationId);
        setPendingReply(null);
        setNotice(
          "Riwayat percakapan berubah. Silakan periksa pesan terbaru sebelum mengirim pesan lain.",
        );
        return;
      }

      const assistantMessage = await requestAssistantReply({
        activeConversationId: pendingReply.conversationId,
        userMessageId: pendingReply.userMessageId,
        content: pendingReply.content,
      });

      if (pendingReply.conversationId === conversationId) {
        appendAssistantMessage(assistantMessage);
      }

      setPendingReply(null);
      setNotice("");
    } catch (error) {
      console.error("Retry Furina response:", error);
      setNotice(
        `Furina belum berhasil menjawab. ${error?.message || "Silakan coba lagi nanti."}`,
      );
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isChatOpen, isSending]);

  // Fokus ke kolom ketik saat chat dibuka dan setiap kali Furina selesai menjawab.
  useEffect(() => {
    if (!isChatOpen || isSending || isBootstrapping) return undefined;

    const timer = window.setTimeout(
      () => textareaRef.current?.focus({ preventScroll: true }),
      120,
    );
    return () => window.clearTimeout(timer);
  }, [isChatOpen, isSending, isBootstrapping]);

  const closeChat = useCallback(() => {
    setIsChatOpen(false);
    setTypingMessageId(null);
  }, []);

  useEffect(() => {
    if (!isChatOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") closeChat();
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isChatOpen, closeChat]);

  // Saat chat dibuka: bubble disembunyikan.
  // Saat chat ditutup: fokus kembali ke Furina (hanya jika chat memang pernah dibuka,
  // supaya halaman tidak melompat saat pertama kali dimuat) lalu Furina berpamitan.
  useEffect(() => {
    if (isChatOpen) {
      wasChatOpenRef.current = true;
      silenceSpeech();
      return undefined;
    }

    if (!wasChatOpenRef.current) return undefined;
    wasChatOpenRef.current = false;

    const focusTimer = window.setTimeout(
      () => launcherRef.current?.focus({ preventScroll: true }),
      0,
    );
    const farewellTimer = window.setTimeout(() => {
      const line = getRandomItem(CLOSE_LINES, lastCloseLineRef.current);
      lastCloseLineRef.current = line;
      transitionSpeech(line);
    }, 450);

    return () => {
      window.clearTimeout(focusTimer);
      window.clearTimeout(farewellTimer);
    };
  }, [isChatOpen, silenceSpeech, transitionSpeech]);

  // Sapaan pertama muncul setelah Furina selesai masuk (active = true).
  useEffect(() => {
    if (!active || greetedRef.current) return undefined;

    const timer = window.setTimeout(() => {
      greetedRef.current = true;
      const line = getFirstGreeting();
      lastIdleLineRef.current = line;
      transitionSpeech(line);
    }, FIRST_GREETING_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [active, transitionSpeech]);

  // Dialog idle: antrean acak, tiap baris tampil sekali per siklus.
  useEffect(() => {
    if (!active) return undefined;

    const timer = window.setInterval(() => {
      if (isChatOpen || document.hidden) return;

      // Start a newly shuffled cycle only after every idle line was shown.
      if (idleLineQueueRef.current.length === 0) {
        idleLineQueueRef.current = shuffleIdleLines(lastIdleLineRef.current);
      }

      // shift() removes the line from the queue, preventing it from
      // appearing again until the next complete cycle.
      const nextLine = idleLineQueueRef.current.shift();
      if (!nextLine) return;

      lastIdleLineRef.current = nextLine;
      transitionSpeech(nextLine);
    }, IDLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [active, isChatOpen, transitionSpeech]);

  // Sapa pengunjung yang kembali ke tab setelah cukup lama pergi.
  useEffect(() => {
    if (!active) return undefined;

    let hiddenAt = null;

    const handleVisibility = () => {
      if (document.hidden) {
        hiddenAt = Date.now();
        return;
      }

      if (hiddenAt && Date.now() - hiddenAt > RETURN_AFTER_MS && !isChatOpen) {
        const line = getRandomItem(RETURN_LINES, lastReturnLineRef.current);
        lastReturnLineRef.current = line;
        transitionSpeech(line);
      }
      hiddenAt = null;
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [active, isChatOpen, transitionSpeech]);

  useEffect(() => {
    if (!active && isChatOpen) closeChat();
  }, [active, isChatOpen, closeChat]);

  // Keep the textarea compact for one line and expand it for Shift+Enter.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 110)}px`;
  }, [draft, isChatOpen]);

  const handleCharacterHover = () => {
    if (!active || isChatOpen) return;

    const now = Date.now();
    if (now - lastHoverAtRef.current < HOVER_COOLDOWN_MS) return;
    lastHoverAtRef.current = now;

    const line = getRandomItem(HOVER_LINES, lastHoverLineRef.current);
    lastHoverLineRef.current = line;
    transitionSpeech(line);
  };

  const startNewConversation = async () => {
    if (!visitorId || isCreatingConversation || isSending || pendingReply) return;

    setNotice("");
    setIsCreatingConversation(true);

    try {
      const conversation = await createConversation(visitorId);
      setConversationId(conversation.id);
      setMessages([]);
      setPendingReply(null);
      setTypingMessageId(null);
      setDraft("");
    } catch (error) {
      console.error("Create Furina conversation:", error);
      setNotice(error?.message || "Tidak dapat membuat percakapan baru.");
    } finally {
      setIsCreatingConversation(false);
    }
  };

  // textOverride dipakai oleh tombol pertanyaan cepat.
  const sendMessage = async (textOverride) => {
    const content = (
      typeof textOverride === "string" ? textOverride : draft
    ).trim();

    if (
      !content ||
      isSending ||
      isCreatingConversation ||
      pendingReply ||
      !conversationId ||
      !visitorId
    ) {
      return;
    }

    if (content.length > MAX_MESSAGE_LENGTH) {
      setNotice(`Pesan maksimal ${MAX_MESSAGE_LENGTH} karakter.`);
      return;
    }

    const activeConversationId = conversationId;
    const activeVisitorId = visitorId;
    const isFirstMessage = messages.length === 0;

    setDraft("");
    setNotice("");
    setIsSending(true);

    const optimisticMessage = {
      id: makeLocalId(),
      role: "user",
      content,
      created_at: new Date().toISOString(),
    };

    setMessages((current) => [...current, optimisticMessage]);

    let savedUserMessage = null;

    try {
      const { data, error: saveUserError } = await supabase
        .from("furina_messages")
        .insert({
          conversation_id: activeConversationId,
          owner_id: activeVisitorId,
          role: "user",
          content,
        })
        .select("id, role, content, created_at, model_id")
        .single();

      if (saveUserError) throw saveUserError;
      if (!data?.id) {
        throw new Error("ID pesan tidak diterima setelah penyimpanan.");
      }

      savedUserMessage = data;

      setMessages((current) =>
        current.map((item) =>
          item.id === optimisticMessage.id ? savedUserMessage : item,
        ),
      );

      // Update title and activity timestamp. This is supplementary; a failure
      // should not block the AI from answering the already-saved message.
      const { error: updateError } = await supabase
        .from("furina_conversations")
        .update({
          ...(isFirstMessage ? { title: content.slice(0, 48) } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq("id", activeConversationId)
        .eq("owner_id", activeVisitorId);

      if (updateError) {
        console.warn("Furina conversation timestamp update:", updateError);
      }

      const assistantMessage = await requestAssistantReply({
        activeConversationId,
        userMessageId: savedUserMessage.id,
        content,
      });

      appendAssistantMessage(assistantMessage);
      setPendingReply(null);
    } catch (error) {
      console.error("Furina send message:", error);

      if (!savedUserMessage) {
        setMessages((current) =>
          current.filter((item) => item.id !== optimisticMessage.id),
        );
        // Keep the visitor's draft so they do not have to type it again.
        setDraft(content);
        setNotice(error?.message || "Pesan gagal disimpan. Silakan coba lagi.");
      } else {
        setPendingReply({
          conversationId: activeConversationId,
          userMessageId: savedUserMessage.id,
          content,
        });
        setNotice(
          `Pesanmu sudah tersimpan, tetapi Furina belum berhasil menjawab. ${error?.message || "Kamu bisa mencoba lagi."}`,
        );
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleComposerKeyDown = (event) => {
    // Do not submit while an IME (for example, an Indonesian/Japanese input
    // method) is still composing text.
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent?.isComposing) {
      event.preventDefault();
      if (pendingReply) {
        retryPendingReply();
      } else {
        sendMessage();
      }
    }
  };

  const openChat = () => {
    if (!active) return;
    setIsChatOpen(true);
  };

  const scrollMessagesToEnd = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, []);

  const finishTyping = useCallback(() => setTypingMessageId(null), []);

  const speechClass =
    active && !isChatOpen
      ? speechPhase === "visible"
        ? "visible"
        : speechPhase === "hiding"
          ? "is-hiding"
          : ""
      : "";

  const canUseQuickPrompts =
    !isSending &&
    !isBootstrapping &&
    !isCreatingConversation &&
    !pendingReply &&
    Boolean(conversationId);

  return (
    <>
      <div
        className={`furina2d-stage ${active ? "is-active" : "is-inactive"}`}
        aria-label="Furina virtual companion"
      >
        <style>{`
          .furina2d-stage {
            --furina-gold: #C6A66B;
            --furina-blue: #A9C8DC;
            position: relative;
            isolation: isolate;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            min-height: 430px;
            overflow: visible;
          }
          .furina2d-aura {
            position: absolute; z-index: -2; width: min(76%,390px); aspect-ratio: 1;
            border-radius: 9999px;
            background: radial-gradient(circle,rgba(76,139,190,.22),rgba(38,63,96,.12) 48%,transparent 72%);
            filter: blur(14px); opacity: 0; transform: scale(.88);
            transition: opacity .8s ease,transform 1s ease;
          }
          .furina2d-ring {
            position: absolute; z-index: -1; width: min(72%,360px); aspect-ratio: 1;
            border: 1px solid rgba(169,200,220,.13); border-radius: 50%; opacity: 0;
            transform: scale(.84); transition: opacity 1s ease .2s,transform 1.2s cubic-bezier(.16,1,.3,1) .2s;
          }
          .furina2d-ring::before,.furina2d-ring::after {
            content: ""; position: absolute; inset: 9%; border: 1px solid rgba(198,166,107,.12); border-radius: inherit;
          }
          .furina2d-ring::after { inset: -8%; border-color: rgba(169,200,220,.07); }
          .furina2d-character-button {
            position: relative; z-index: 2; display: flex; align-items: center; justify-content: center;
            width: min(100%,430px); padding: 0; border: 0; outline: 0; background: transparent;
            cursor: pointer; -webkit-tap-highlight-color: transparent;
          }
          .furina2d-character-button.is-reacting {
            animation: furinaHop .6s cubic-bezier(.3,1.5,.5,1) both;
          }
          .furina2d-character {
            display: block; width: 100%; max-height: 500px; object-fit: contain;
            filter: drop-shadow(0 18px 32px rgba(0,0,0,.22)); opacity: 0;
            transform: translate3d(115%,12px,0) scale(.92) rotate(5deg); transform-origin: 50% 70%;
            user-select: none; -webkit-user-drag: none; transition: filter .35s ease,transform .35s ease;
          }
          .furina2d-enter {
            animation: furina2dEnter 1.15s cubic-bezier(.16,1,.3,1) .25s forwards,
                       furina2dIdle 5.2s ease-in-out 1.55s infinite;
          }
          .furina2d-character-button:hover .furina2d-character {
            filter: drop-shadow(0 24px 42px rgba(70,150,210,.28)); animation-play-state: paused;
            transform: translate3d(0,-7px,0) rotate(-2deg) scale(1.035);
          }
          .furina2d-character-button:active .furina2d-character { transform: translate3d(0,-2px,0) rotate(1deg) scale(.98); }
          .furina2d-character-button:focus-visible { outline: 2px solid var(--furina-gold); outline-offset: 7px; border-radius: 40%; }
          .furina2d-stage.is-active .furina2d-aura { opacity: 1; transform: scale(1); }
          .furina2d-stage.is-active .furina2d-ring { opacity: 1; transform: scale(1); }
          .furina2d-stage.is-active .furina2d-character { opacity: 1; }
          .furina2d-speech {
            position: absolute; z-index: 5; top: 7%; left: 0; width: min(245px,66%); padding: 12px 15px;
            border: 1px solid rgba(169,200,220,.25); border-radius: 13px 13px 13px 3px;
            background: rgba(16,27,50,.94); color: #E8E8E3; box-shadow: 0 12px 32px rgba(0,0,0,.2);
            backdrop-filter: blur(14px); font-size: 13px; line-height: 1.55; opacity: 0;
            transform: translate3d(-10px,12px,0) scale(.48) rotate(-5deg);
            transform-origin: 18% 100%; filter: blur(2px); pointer-events: none;
            will-change: opacity,transform,filter;
          }
          .furina2d-speech.visible {
            animation: furinaSpeechPop .48s cubic-bezier(.18,.89,.32,1.28) both;
          }
          .furina2d-speech.is-hiding {
            animation: furinaSpeechExit .18s ease-in both;
          }
          .furina2d-caption {
            position: absolute; z-index: 4; bottom: 4%; left: 50%; transform: translateX(-50%);
            padding: 7px 13px; border: 1px solid rgba(198,166,107,.35); border-radius: 999px;
            background: rgba(16,27,50,.72); color: #C6A66B; font-size: 9px; font-weight: 700;
            letter-spacing: .18em; text-transform: uppercase; white-space: nowrap; opacity: 0;
            transition: opacity .6s ease .9s; pointer-events: none;
          }
          .furina2d-stage.is-active .furina2d-caption { opacity: .9; }
          .furina-chat-launcher {
            position: absolute; z-index: 8; bottom: 0; left: 50%; transform: translateX(-50%);
            display: inline-flex; align-items: center; gap: 9px; padding: 11px 17px;
            border: 1px solid rgba(198,166,107,.62); border-radius: 999px;
            background: rgba(16,27,50,.92); color: #E8E8E3; font-size: 12px; font-weight: 600;
            letter-spacing: .03em; box-shadow: 0 8px 26px rgba(0,0,0,.18); cursor: pointer;
            transition: background .25s ease,border-color .25s ease,transform .25s ease;
          }
          .furina-chat-launcher:hover:not(:disabled) { background: #263F60; border-color: #C6A66B; transform: translateX(-50%) translateY(-3px); }
          .furina-chat-launcher:focus-visible,.furina-chat-icon-button:focus-visible,.furina-chat-send:focus-visible,.furina-chat-retry:focus-visible,.furina-chat-chip:focus-visible { outline: 2px solid #C6A66B; outline-offset: 3px; }
          .furina-chat-launcher:disabled { opacity: .5; cursor: not-allowed; }
          .furina-chat-launcher-dot { width: 7px; height: 7px; border-radius: 50%; background: #7DD3A7; box-shadow: 0 0 10px rgba(125,211,167,.65); }
          .furina-chat-backdrop {
            position: fixed; inset: 0; z-index: 2147483000;
            border: 0; padding: 0; background: transparent; backdrop-filter: none;
          }
          .furina-chat-panel {
            position: fixed; z-index: 2147483001; right: 24px; bottom: 24px;
            display: flex; flex-direction: column; width: min(390px,calc(100vw - 32px));
            height: min(590px,calc(100dvh - 48px)); overflow: hidden;
            border: 1px solid rgba(169,200,220,.24); border-radius: 20px;
            background: #101B32; color: #E8E8E3; box-shadow: 0 28px 90px rgba(0,0,0,.42);
            pointer-events: auto; animation: furinaChatEnter .32s cubic-bezier(.16,1,.3,1) both;
          }
          .furina-chat-header {
            display: flex; align-items: center; gap: 11px; padding: 15px 16px;
            border-bottom: 1px solid rgba(169,200,220,.14);
            background: linear-gradient(120deg,rgba(38,63,96,.96),rgba(16,27,50,.98));
          }
          .furina-chat-avatar { width: 42px; height: 42px; flex: 0 0 auto; overflow: hidden; border: 1px solid rgba(198,166,107,.65); border-radius: 50%; background: #263F60; }
          .furina-chat-avatar.is-typing { animation: furinaAvatarPulse 1.2s ease-in-out infinite; }
          .furina-chat-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: top center; }
          .furina-chat-header-copy { min-width: 0; flex: 1; }
          .furina-chat-title { margin: 0; font-size: 14px; font-weight: 700; color: #F3F2ED; }
          .furina-chat-status { margin-top: 3px; font-size: 10px; color: #A9C8DC; }
          .furina-chat-icon-button { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; flex: 0 0 auto; border: 1px solid rgba(169,200,220,.18); border-radius: 9px; background: rgba(255,255,255,.04); color: #DCE7EF; cursor: pointer; transition: .2s ease; }
          .furina-chat-icon-button:hover:not(:disabled) { border-color: #C6A66B; color: #C6A66B; background: rgba(198,166,107,.08); }
          .furina-chat-icon-button:disabled { opacity: .35; cursor: not-allowed; }
          .furina-chat-messages { display: flex; flex: 1; flex-direction: column; gap: 13px; overflow-y: auto; padding: 17px 14px; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: rgba(169,200,220,.25) transparent; }
          .furina-chat-message { display: flex; flex-direction: column; max-width: 88%; gap: 4px; }
          .furina-chat-message.user { align-self: flex-end; align-items: flex-end; }
          .furina-chat-message.assistant { align-self: flex-start; align-items: flex-start; }
          .furina-chat-bubble { padding: 10px 12px; border: 1px solid rgba(169,200,220,.13); border-radius: 14px 14px 14px 4px; background: #263F60; color: #E8E8E3; font-size: 12px; line-height: 1.65; white-space: pre-wrap; overflow-wrap: anywhere; }
          .furina-chat-bubble.is-typing { cursor: pointer; }
          .furina-chat-message.user .furina-chat-bubble { border-color: rgba(198,166,107,.24); border-radius: 14px 14px 4px 14px; background: rgba(198,166,107,.15); }
          .furina-chat-time { padding: 0 4px; color: #8296AA; font-size: 9px; }
          .furina-chat-empty { display: flex; flex: 1; flex-direction: column; justify-content: center; align-items: center; gap: 9px; padding: 18px; text-align: center; color: #A9C8DC; }
          .furina-chat-empty strong { color: #E8E8E3; font-size: 13px; }
          .furina-chat-empty p { max-width: 260px; margin: 0; font-size: 11px; line-height: 1.6; }
          .furina-chat-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; margin-top: 6px; }
          .furina-chat-chip { padding: 7px 11px; border: 1px solid rgba(198,166,107,.4); border-radius: 999px; background: rgba(198,166,107,.08); color: #E8E8E3; font-size: 11px; cursor: pointer; transition: .2s ease; }
          .furina-chat-chip:hover:not(:disabled) { background: rgba(198,166,107,.2); border-color: #C6A66B; }
          .furina-chat-chip:disabled { opacity: .4; cursor: not-allowed; }
          .furina-chat-notice { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 13px 9px; padding: 9px 11px; border: 1px solid rgba(230,170,110,.28); border-radius: 10px; background: rgba(130,74,35,.18); color: #F3C89D; font-size: 10px; line-height: 1.5; }
          .furina-chat-notice-text { min-width: 0; overflow-wrap: anywhere; }
          .furina-chat-retry { flex: 0 0 auto; border: 1px solid rgba(243,200,157,.35); border-radius: 7px; padding: 5px 8px; background: transparent; color: #F3C89D; font-size: 10px; cursor: pointer; }
          .furina-chat-typing { display: inline-flex; gap: 4px; align-items: center; min-height: 17px; }
          .furina-chat-typing span { width: 5px; height: 5px; border-radius: 50%; background: #A9C8DC; animation: furinaTyping 1s infinite ease-in-out; }
          .furina-chat-typing span:nth-child(2) { animation-delay: .15s; }
          .furina-chat-typing span:nth-child(3) { animation-delay: .3s; }
          .furina-chat-composer { display: flex; align-items: flex-end; gap: 9px; padding: 12px; border-top: 1px solid rgba(169,200,220,.14); background: rgba(8,16,31,.55); }
          .furina-chat-input {
            display: block; flex: 1; min-width: 0; max-height: 110px; overflow-y: auto; resize: none; pointer-events: auto;
            user-select: text; -webkit-user-select: text; caret-color: #C6A66B; padding: 11px 12px;
            border: 1px solid rgba(169,200,220,.22); border-radius: 12px; outline: none;
            background: rgba(38,63,96,.45); color: #E8E8E3; font: inherit; font-size: 12px; line-height: 1.5;
          }
          .furina-chat-input::placeholder { color: #8296AA; }
          .furina-chat-input:focus { border-color: rgba(198,166,107,.78); }
          .furina-chat-input:disabled { opacity: .6; cursor: not-allowed; }
          .furina-chat-send { display: inline-flex; align-items: center; justify-content: center; width: 42px; height: 42px; flex: 0 0 auto; border: 1px solid #C6A66B; border-radius: 12px; background: #C6A66B; color: #101B32; cursor: pointer; transition: .2s ease; }
          .furina-chat-send:hover:not(:disabled) { background: #D6BB89; transform: translateY(-2px); }
          .furina-chat-send:disabled { opacity: .45; cursor: not-allowed; }
          .furina-chat-footer { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 0 13px 11px; background: rgba(8,16,31,.55); color: #8296AA; font-size: 9px; }
          .furina-sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
          @keyframes furina2dEnter { 0% { opacity: 0; transform: translate3d(115%,12px,0) scale(.92) rotate(5deg); } 72% { opacity: 1; transform: translate3d(-3%,-3px,0) scale(1.015) rotate(-1.5deg); } 100% { opacity: 1; transform: translate3d(0,0,0) scale(1) rotate(0); } }
          @keyframes furina2dIdle { 0%,100% { transform: translate3d(0,0,0) rotate(0); } 25% { transform: translate3d(0,-7px,0) rotate(-1deg); } 52% { transform: translate3d(0,-2px,0) rotate(.6deg); } 78% { transform: translate3d(0,-5px,0) rotate(-.5deg); } }
          @keyframes furinaHop {
            0% { transform: translate3d(0,0,0) scale(1); }
            35% { transform: translate3d(0,-14px,0) scale(1.025); }
            65% { transform: translate3d(0,0,0) scale(.99); }
            100% { transform: translate3d(0,0,0) scale(1); }
          }
          @keyframes furinaAvatarPulse {
            0%,100% { box-shadow: 0 0 0 0 rgba(198,166,107,.5); }
            50% { box-shadow: 0 0 0 7px rgba(198,166,107,0); }
          }
          @keyframes furinaChatEnter { from { opacity: 0; transform: translate3d(0,14px,0) scale(.97); } to { opacity: 1; transform: translate3d(0,0,0) scale(1); } }
          @keyframes furinaSpeechPop {
            0% { opacity: 0; transform: translate3d(-10px,12px,0) scale(.48) rotate(-5deg); filter: blur(2px); }
            58% { opacity: 1; transform: translate3d(0,-2px,0) scale(1.09) rotate(1.6deg); filter: blur(0); }
            78% { opacity: 1; transform: translate3d(0,1px,0) scale(.97) rotate(-.5deg); }
            100% { opacity: 1; transform: translate3d(0,0,0) scale(1) rotate(0); filter: blur(0); }
          }
          @keyframes furinaSpeechExit {
            0% { opacity: 1; transform: translate3d(0,0,0) scale(1) rotate(0); filter: blur(0); }
            100% { opacity: 0; transform: translate3d(0,8px,0) scale(.72) rotate(3deg); filter: blur(2px); }
          }
          @keyframes furinaTyping { 0%,60%,100% { opacity: .35; transform: translateY(0); } 30% { opacity: 1; transform: translateY(-3px); } }
          @media (max-width: 640px) {
            .furina2d-stage { min-height: 330px; margin-top: -10px; }
            .furina2d-character-button { width: min(82%,320px); }
            .furina2d-speech { top: 1%; left: 1%; width: min(220px,68%); font-size: 12px; }
            .furina2d-caption { bottom: 1%; }
            .furina-chat-panel { right: 8px; bottom: 8px; width: calc(100vw - 16px); height: min(620px,calc(100dvh - 16px)); border-radius: 17px; }
            .furina-chat-footer { font-size: 8px; }
            /* Safari iOS memperbesar halaman jika font input di bawah 16px. */
            .furina-chat-input { font-size: 16px; }
          }
          @media (prefers-reduced-motion: reduce) {
            .furina2d-enter { animation: none !important; opacity: 1; transform: none; }
            .furina2d-character,.furina2d-ring,.furina2d-aura,.furina2d-speech,.furina-chat-panel { transition: none !important; animation: none !important; }
            .furina2d-character-button.is-reacting,.furina-chat-avatar.is-typing { animation: none !important; }
            .furina2d-speech.visible { opacity: 1; transform: none; filter: none; }
            .furina2d-speech.is-hiding { opacity: 0; transform: none; filter: none; }
            .furina-chat-typing span { animation: none !important; opacity: .7; }
          }
        `}</style>

        <div className="furina2d-aura" aria-hidden="true" />
        <div className="furina2d-ring" aria-hidden="true" />
        <div
          key={speechAnimationKey}
          className={`furina2d-speech ${speechClass}`}
          role="status"
          aria-live="polite"
        >
          {speech}
        </div>

        <button
          ref={launcherRef}
          type="button"
          className={`furina2d-character-button ${isReacting ? "is-reacting" : ""}`}
          onClick={openChat}
          onMouseEnter={handleCharacterHover}
          aria-label="Buka chat dengan Furina"
          title="Chat with Furina"
          disabled={!active}
        >
          <img
            src={FURINA_IMAGE}
            alt="Furina chibi companion"
            className={`furina2d-character ${active ? "furina2d-enter" : ""}`}
            draggable="false"
            loading="eager"
            fetchPriority="high"
          />
        </button>

        <button
          type="button"
          className="furina-chat-launcher"
          onClick={openChat}
          disabled={!active}
          aria-label="Chat with Furina"
        >
          <span className="furina-chat-launcher-dot" />
          Chat with Furina
          <span aria-hidden="true">↗</span>
        </button>
      </div>

      {isChatOpen && typeof document !== "undefined" &&
        createPortal(
          <>
            <button
              type="button"
              className="furina-chat-backdrop"
              aria-label="Tutup chat"
              tabIndex={-1}
              onClick={closeChat}
            />

            <section
              className="furina-chat-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Furina AI Chat"
            >
              <header className="furina-chat-header">
                <div className={`furina-chat-avatar ${isSending ? "is-typing" : ""}`}>
                  <img src={FURINA_IMAGE} alt="" />
                </div>
                <div className="furina-chat-header-copy">
                  <h2 className="furina-chat-title">Furina's Chat Room</h2>
                  <div className="furina-chat-status" aria-live="polite">
                    {isSending
                      ? "Furina sedang mengetik..."
                      : isBootstrapping || isCreatingConversation
                        ? "Menyiapkan percakapan..."
                        : pendingReply
                          ? "Menunggu balasan Furina"
                          : "A little conversation with Furina"}
                  </div>
                </div>
                <button
                  type="button"
                  className="furina-chat-icon-button"
                  onClick={startNewConversation}
                  title="Percakapan baru"
                  aria-label="Percakapan baru"
                  disabled={
                    isCreatingConversation ||
                    isSending ||
                    !visitorId ||
                    Boolean(pendingReply)
                  }
                >
                  ↻
                </button>
                <button
                  type="button"
                  className="furina-chat-icon-button"
                  onClick={closeChat}
                  title="Tutup chat"
                  aria-label="Tutup chat"
                >
                  ×
                </button>
              </header>

              <div className="furina-chat-messages" aria-live="polite">
                {isBootstrapping ? (
                  <div className="furina-chat-empty">
                    <div className="furina-chat-typing"><span /><span /><span /></div>
                    <p>Menyiapkan ruang percakapan...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="furina-chat-empty">
                    <strong>{welcomeText}</strong>
                    <p>Ketik pesanmu di bawah, atau pilih salah satu pertanyaan ini.</p>
                    <div className="furina-chat-chips">
                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          className="furina-chat-chip"
                          onClick={() => sendMessage(prompt)}
                          disabled={!canUseQuickPrompts}
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((message) => {
                    const roleClass = message.role === "user" ? "user" : "assistant";
                    const isTyping =
                      roleClass === "assistant" && message.id === typingMessageId;

                    return (
                      <div className={`furina-chat-message ${roleClass}`} key={message.id}>
                        <div
                          className={`furina-chat-bubble ${isTyping ? "is-typing" : ""}`}
                          onClick={isTyping ? finishTyping : undefined}
                          title={isTyping ? "Klik untuk menampilkan semuanya" : undefined}
                        >
                          {isTyping ? (
                            <TypewriterText
                              text={message.content}
                              onProgress={scrollMessagesToEnd}
                              onDone={finishTyping}
                            />
                          ) : (
                            message.content
                          )}
                        </div>
                        <span className="furina-chat-time">
                          {formatTime(message.created_at)}
                        </span>
                      </div>
                    );
                  })
                )}

                {isSending && (
                  <div className="furina-chat-message assistant" aria-label="Furina sedang mengetik">
                    <div className="furina-chat-bubble">
                      <span className="furina-chat-typing"><span /><span /><span /></span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {notice && (
                <div className="furina-chat-notice" role="alert">
                  <span className="furina-chat-notice-text">{notice}</span>
                  {bootstrapFailed && (
                    <button
                      type="button"
                      className="furina-chat-retry"
                      onClick={retryBootstrap}
                      disabled={isBootstrapping}
                    >
                      Coba lagi
                    </button>
                  )}
                  {pendingReply && !isSending && (
                    <button
                      type="button"
                      className="furina-chat-retry"
                      onClick={retryPendingReply}
                    >
                      Coba jawab lagi
                    </button>
                  )}
                </div>
              )}

              <form
                className="furina-chat-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (pendingReply) retryPendingReply();
                  else sendMessage();
                }}
              >
                <textarea
                  ref={textareaRef}
                  className="furina-chat-input"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  placeholder={
                    isBootstrapping
                      ? "Menyiapkan sesi..."
                      : pendingReply
                        ? "Coba jawab pesan sebelumnya terlebih dahulu..."
                        : "Ketik pesan untuk Furina..."
                  }
                  rows={1}
                  maxLength={MAX_MESSAGE_LENGTH}
                  disabled={
                    isSending ||
                    isBootstrapping ||
                    isCreatingConversation ||
                    Boolean(pendingReply) ||
                    !conversationId
                  }
                  aria-label="Pesan untuk Furina"
                />
                <button
                  type="submit"
                  className="furina-chat-send"
                  disabled={
                    isSending ||
                    isBootstrapping ||
                    isCreatingConversation ||
                    Boolean(pendingReply) ||
                    !draft.trim() ||
                    !conversationId
                  }
                  aria-label="Kirim pesan"
                  title={!conversationId ? "Menunggu sesi percakapan" : "Kirim pesan"}
                >
                  ➤
                </button>
              </form>

              <footer className="furina-chat-footer">
                <span>{draft.length}/{MAX_MESSAGE_LENGTH} karakter</span>
                <span>Enter untuk mengirim · Shift + Enter untuk baris baru</span>
              </footer>
            </section>
          </>,
          document.body,
        )}
    </>
  );
}