import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Save,
  RefreshCw,
  Settings as SettingsIcon,
  Image as ImageIcon,
  Plus,
  Pencil,
  Trash2,
  X,
  Briefcase,
  GraduationCap,
  Eye,
  EyeOff,
  CalendarDays,
  MapPin,
  ListChecks,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

const initialForm = {
  full_name: "",
  profession: "",
  home_bio: "",
  about_bio: "",
  profile_image_url: "",
  profile_front_image_url: "",
  profile_back_image_url: "",
  email: "",
  location: "",
  github_url: "",
  linkedin_url: "",
  instagram_url: "",
  site_title: "",
  site_description: "",
};

// Tab and default form definitions used by the journey manager.
const TABS = [
  { key: "experience", label: "Pengalaman", Icon: Briefcase },
  { key: "education", label: "Pendidikan", Icon: GraduationCap },
];

const EMPTY_FORM = {
  title: "",
  organization: "",
  period: "",
  location: "",
  description: "",
  highlightsText: "",
  sort_order: 0,
  is_published: true,
};

/* ------------------------------------------------------------------ */
/* JOURNEY MANAGER (PENGALAMAN & PENDIDIKAN)                           */
/* ------------------------------------------------------------------ */
function JourneyManager() {
  const [activeType, setActiveType] = useState("experience");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(""); // error di level halaman
  const [formError, setFormError] = useState(""); // error di dalam modal
  const [notice, setNotice] = useState("");

  // Mencegah respons lama menimpa data saat tab diganti dengan cepat.
  const requestId = useRef(0);

  const isEducation = activeType === "education";

  const activeTab = useMemo(
    () => TABS.find((tab) => tab.key === activeType) || TABS[0],
    [activeType],
  );

  const fetchItems = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("about_journey")
      .select("*")
      .eq("type", activeType)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (currentRequest !== requestId.current) return;

    if (fetchError) {
      setError(fetchError.message);
      setItems([]);
    } else {
      setItems(data || []);
    }

    setLoading(false);
  }, [activeType]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Notifikasi sukses hilang otomatis.
  useEffect(() => {
    if (!notice) return undefined;
    const timeoutId = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  const closeModal = useCallback(() => {
    if (!saving) setModalOpen(false);
  }, [saving]);

  // Tutup modal dengan tombol Escape + kunci scroll halaman di belakangnya.
  useEffect(() => {
    if (!modalOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeModal();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen, closeModal]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: items.length * 10 });
    setFormError("");
    setNotice("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      organization: item.organization || "",
      period: item.period || "",
      location: item.location || "",
      description: item.description || "",
      highlightsText: Array.isArray(item.highlights) ? item.highlights.join("\n") : "",
      sort_order: item.sort_order ?? 0,
      is_published: Boolean(item.is_published),
    });
    setFormError("");
    setNotice("");
    setModalOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    setNotice("");

    const payload = {
      type: activeType,
      title: form.title.trim(),
      organization: form.organization.trim(),
      period: form.period.trim(),
      location: form.location.trim() || null,
      description: form.description.trim() || null,
      highlights: form.highlightsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      sort_order: Number(form.sort_order) || 0,
      is_published: Boolean(form.is_published),
      updated_at: new Date().toISOString(),
    };

    try {
      const result = editingId
        ? await supabase.from("about_journey").update(payload).eq("id", editingId)
        : await supabase.from("about_journey").insert(payload);

      if (result.error) throw result.error;

      setModalOpen(false);
      setNotice(editingId ? "Data berhasil diperbarui." : "Data berhasil ditambahkan.");
      await fetchItems();
    } catch (saveError) {
      console.error("Journey save error:", saveError);
      setFormError(saveError.message || "Gagal menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    const name = isEducation ? item.organization || item.title : item.title;
    const confirmed = window.confirm(`Hapus "${name}" dari ${activeTab.label.toLowerCase()}?`);
    if (!confirmed) return;

    setBusyId(item.id);
    setError("");
    setNotice("");

    const { error: deleteError } = await supabase
      .from("about_journey")
      .delete()
      .eq("id", item.id);

    setBusyId(null);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setNotice("Data berhasil dihapus.");
    await fetchItems();
  };

  const togglePublish = async (item) => {
    setBusyId(item.id);
    setError("");
    setNotice("");

    const { error: updateError } = await supabase
      .from("about_journey")
      .update({ is_published: !item.is_published, updated_at: new Date().toISOString() })
      .eq("id", item.id);

    setBusyId(null);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(item.is_published ? "Konten disembunyikan dari website." : "Konten dipublikasikan ke website.");
    await fetchItems();
  };

  const updateForm = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  // Field "Posisi / Jurusan" dan "Instansi / Sekolah" disusun mengikuti
  // urutan tampil di website: pendidikan = sekolah dulu, pengalaman = posisi dulu.
  const titleField = (
    <label className="block sm:col-span-2" key="title">
      <span className="mb-2 block text-sm text-slate-300">
        {isEducation ? "Jurusan / Program" : "Posisi / Peran"} *
      </span>
      <input
        required
        maxLength={140}
        value={form.title}
        onChange={(e) => updateForm("title", e.target.value)}
        className="admin-input"
        placeholder={isEducation ? "Rekayasa Perangkat Lunak (RPL)" : "Web Developer Intern"}
      />
      <span className="mt-1 block text-xs text-slate-500">
        {isEducation
          ? "Tampil sebagai subjudul di bawah nama sekolah."
          : "Tampil sebagai judul utama kartu."}
      </span>
    </label>
  );

  const organizationField = (
    <label className="block sm:col-span-2" key="organization">
      <span className="mb-2 block text-sm text-slate-300">
        {isEducation ? "Nama Sekolah / Institusi" : "Instansi / Perusahaan"} *
      </span>
      <input
        required
        maxLength={160}
        value={form.organization}
        onChange={(e) => updateForm("organization", e.target.value)}
        className="admin-input"
        placeholder={isEducation ? "SMK Contoh Nusantara" : "Nama perusahaan atau instansi"}
      />
      <span className="mt-1 block text-xs text-slate-500">
        {isEducation
          ? "Tampil sebagai judul utama kartu."
          : "Tampil sebagai subjudul di bawah posisi."}
      </span>
    </label>
  );

  return (
    <section className="space-y-6 rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-cyan-300">ABOUT PAGE / CONTENT MANAGEMENT</p>
          <h2 className="mt-2 text-xl md:text-2xl font-bold text-white">Pengalaman & Pendidikan</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            Kelola riwayat yang muncul pada bagian About. Pengalaman dan pendidikan memiliki daftar terpisah, tetapi ditampilkan pada halaman About yang sama.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 text-sm font-semibold text-[#061321] transition hover:brightness-110"
        >
          <Plus size={17} /> Tambah {isEducation ? "Pendidikan" : "Pengalaman"}
        </button>
      </div>

      {/* TABS */}
      <div
        role="tablist"
        aria-label="Jenis riwayat"
        className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#071525] p-1.5"
      >
        {TABS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeType === key}
            onClick={() => {
              setActiveType(key);
              setNotice("");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-cyan-300/50 ${
              activeType === key
                ? "bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-300/25"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon size={17} /> {label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-300">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-36 items-center justify-center text-cyan-200">
          <RefreshCw className="mr-3 animate-spin" size={19} /> Memuat data...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 bg-[#071525]/60 px-5 py-10 text-center">
          <activeTab.Icon className="mx-auto mb-3 text-slate-500" size={30} />
          <p className="font-semibold text-slate-200">Belum ada data {activeTab.label.toLowerCase()}.</p>
          <p className="mt-1 text-sm text-slate-500">Tekan tombol tambah untuk membuat entri pertama.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            // Urutan judul sama dengan tampilan di website.
            const heading = isEducation ? item.organization || item.title : item.title;
            const subheading = isEducation
              ? item.organization
                ? item.title
                : ""
              : item.organization;
            const highlightCount = Array.isArray(item.highlights) ? item.highlights.length : 0;
            const busy = busyId === item.id;

            return (
              <article
                key={item.id}
                className={`flex flex-col gap-4 rounded-xl border border-white/10 bg-[#071525]/75 p-4 transition-opacity sm:flex-row sm:items-start sm:justify-between ${
                  item.is_published ? "" : "opacity-80"
                } ${busy ? "pointer-events-none opacity-50" : ""}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-white">{heading}</h3>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        item.is_published
                          ? "bg-emerald-400/10 text-emerald-300"
                          : "bg-amber-400/10 text-amber-300"
                      }`}
                    >
                      {item.is_published ? "Published" : "Draft"}
                    </span>
                  </div>

                  {subheading && <p className="mt-1 text-sm text-cyan-200">{subheading}</p>}

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    {item.period && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={13} /> {item.period}
                      </span>
                    )}
                    {item.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={13} /> {item.location}
                      </span>
                    )}
                    {highlightCount > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <ListChecks size={13} /> {highlightCount} poin
                      </span>
                    )}
                    <span>Urutan: {item.sort_order ?? 0}</span>
                  </div>

                  {item.description && (
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                  <button
                    type="button"
                    onClick={() => togglePublish(item)}
                    title={item.is_published ? "Sembunyikan" : "Publikasikan"}
                    aria-label={item.is_published ? "Sembunyikan dari website" : "Publikasikan ke website"}
                    className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-cyan-300/30 hover:text-cyan-200"
                  >
                    {item.is_published ? <Eye size={17} /> : <EyeOff size={17} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    title="Edit"
                    aria-label="Edit"
                    className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-cyan-300/30 hover:text-cyan-200"
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    title="Hapus"
                    aria-label="Hapus"
                    className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-red-400/30 hover:text-red-300"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="journey-modal-title"
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-cyan-200/15 bg-[#0B1B2B] shadow-2xl shadow-black/50"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0B1B2B]/95 px-5 py-4 backdrop-blur">
              <div>
                <p className="text-xs tracking-widest text-cyan-300">{activeTab.label.toUpperCase()}</p>
                <h3 id="journey-modal-title" className="mt-1 text-lg font-bold text-white">
                  {editingId ? "Edit Data" : "Tambah Data Baru"}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Tutup"
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-40"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {isEducation ? (
                  <>
                    {organizationField}
                    {titleField}
                  </>
                ) : (
                  <>
                    {titleField}
                    {organizationField}
                  </>
                )}

                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">Periode *</span>
                  <input
                    required
                    maxLength={80}
                    value={form.period}
                    onChange={(e) => updateForm("period", e.target.value)}
                    className="admin-input"
                    placeholder={isEducation ? "2024 – 2027" : "Juli 2026 – Sekarang"}
                  />
                  <span className="mt-1 block text-xs text-slate-500">
                    Tulis "Sekarang" agar muncul badge "Berjalan" di website.
                  </span>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">Lokasi</span>
                  <input
                    maxLength={120}
                    value={form.location}
                    onChange={(e) => updateForm("location", e.target.value)}
                    className="admin-input"
                    placeholder="Kota / Kabupaten"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Deskripsi</span>
                <textarea
                  rows={4}
                  maxLength={1200}
                  value={form.description}
                  onChange={(e) => updateForm("description", e.target.value)}
                  className="admin-input resize-y"
                  placeholder="Jelaskan pengalaman atau proses pembelajaran..."
                />
                <span className="mt-1 block text-right text-xs text-slate-500">
                  {form.description.length}/1200
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Poin penting (satu poin per baris)</span>
                <textarea
                  rows={5}
                  maxLength={2400}
                  value={form.highlightsText}
                  onChange={(e) => updateForm("highlightsText", e.target.value)}
                  className="admin-input resize-y"
                  placeholder={"Mengembangkan website...\nMengelola database...\nMengerjakan dokumentasi..."}
                />
                <span className="mt-1 block text-xs text-slate-500">
                  Setiap baris tampil sebagai satu poin pada bagian "Lihat detail" di website.
                </span>
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">Urutan tampil</span>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => updateForm("sort_order", e.target.value)}
                    className="admin-input"
                  />
                  <span className="mt-1 block text-xs text-slate-500">
                    Angka kecil tampil lebih dulu (paling atas).
                  </span>
                </label>

                <label className="flex items-center gap-3 self-start rounded-xl border border-white/10 bg-[#071525] px-4 py-3 text-sm text-slate-300 sm:mt-7">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => updateForm("is_published", e.target.checked)}
                    className="h-4 w-4 accent-cyan-400"
                  />
                  Tampilkan di website
                </label>
              </div>

              {formError && (
                <div role="alert" className="rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5 disabled:opacity-40"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-sm font-semibold text-[#061321] disabled:opacity-50"
                >
                  {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* SETTINGS                                                            */
/* ------------------------------------------------------------------ */
export default function Settings() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // =========================================
  // FETCH SETTINGS
  // =========================================

  const fetchSettings = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      setError(error.message);
    } else if (data) {
      // bio adalah kolom lama. Gunakan sebagai fallback agar teks yang
      // sudah tersimpan tetap muncul setelah pemisahan Home dan About.
      const { bio: legacyBio, ...savedSettings } = data;

      // Hanya ambil kolom yang ada di form, dan ubah null menjadi "".
      // Tanpa ini, input menjadi "uncontrolled" dan React memberi warning
      // saat kolom di database bernilai null.
      const next = { ...initialForm };
      Object.keys(initialForm).forEach((key) => {
        next[key] = savedSettings[key] ?? "";
      });
      next.home_bio = savedSettings.home_bio || legacyBio || "";
      next.about_bio = savedSettings.about_bio || legacyBio || "";

      setForm(next);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Notifikasi sukses hilang otomatis.
  useEffect(() => {
    if (!message || uploadingField) return undefined;
    const timeoutId = window.setTimeout(() => setMessage(""), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [message, uploadingField]);

  // =========================================
  // HANDLE INPUT
  // =========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
  };

  // =========================================
  // SAVE SETTINGS
  // =========================================

  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: 1,
          ...form,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      setError(error.message);
    } else {
      setMessage("Pengaturan berhasil disimpan!");
    }

    setSaving(false);
  };

  // =========================================
  // INPUT FIELD COMPONENT
  // =========================================

  const renderInput = (field) => (
    <div key={field.name}>
      <label htmlFor={field.name} className="mb-2 block text-sm text-slate-300">
        {field.label}
      </label>

      <input
        id={field.name}
        type={field.type || "text"}
        name={field.name}
        value={form[field.name] ?? ""}
        onChange={handleChange}
        placeholder={field.placeholder}
        className="admin-input"
      />
    </div>
  );

  // =========================================
  // COIN IMAGE: URL OR FILE UPLOAD
  // =========================================

  const handleImageUpload = async (name, input) => {
    const file = input.files?.[0];
    if (!file) return;

    // Reset agar memilih file yang sama dua kali tetap memicu onChange.
    const resetInput = () => {
      input.value = "";
    };

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setError("Format gambar harus JPG, PNG, WEBP, atau GIF.");
      resetInput();
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5 MB.");
      resetInput();
      return;
    }

    setError("");
    setUploadingField(name);
    setMessage(`Mengunggah ${name === "profile_front_image_url" ? "gambar depan" : "gambar belakang"}...`);

    const extension = file.name.split(".").pop()?.toLowerCase() || "png";
    const filePath = `coin-profile/${name.replace("_image_url", "")}-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("project-images")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type,
      });

    setUploadingField(null);
    resetInput();

    if (uploadError) {
      setError(`Gagal mengunggah gambar: ${uploadError.message}`);
      setMessage("");
      return;
    }

    const { data } = supabase.storage
      .from("project-images")
      .getPublicUrl(filePath);

    setForm((prev) => ({
      ...prev,
      [name]: data.publicUrl,
    }));

    setMessage("Gambar berhasil diunggah. Klik Save Settings untuk menyimpan perubahan.");
  };

  const renderImageField = (name, label, description) => (
    <div className="space-y-3">
      <div>
        <label htmlFor={name} className="mb-2 block text-sm font-medium text-slate-300">
          {label}
        </label>
        <p className="mb-3 text-xs text-slate-500">{description}</p>

        {/* OPTION 1: IMAGE URL */}
        <div className="rounded-xl border border-white/10 bg-[#071525] p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Opsi 1 — Gunakan Link Gambar
          </p>
          <input
            id={name}
            type="url"
            name={name}
            value={form[name] || ""}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
            className="admin-input"
          />
        </div>

        {/* OPTION 2: UPLOAD IMAGE */}
        <div className="mt-3 rounded-xl border border-white/10 bg-[#071525] p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
            Opsi 2 — Upload dari Perangkat
          </p>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            disabled={uploadingField === name}
            onChange={(e) => handleImageUpload(name, e.target)}
            className="block w-full cursor-pointer text-sm text-slate-400 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-cyan-400/10 file:px-4 file:py-2 file:font-semibold file:text-cyan-200 hover:file:bg-cyan-400/20 disabled:cursor-wait disabled:opacity-50"
          />
          <p className="mt-2 text-xs text-slate-500">
            JPG, PNG, WEBP, atau GIF. Maksimal 5 MB.
          </p>
        </div>
      </div>

      {/* IMAGE PREVIEW */}
      <div className="flex min-h-36 items-center justify-center overflow-hidden rounded-xl border border-cyan-200/10 bg-[#071525] p-3">
        {uploadingField === name ? (
          <div className="flex flex-col items-center gap-2 text-cyan-200">
            <RefreshCw size={26} className="animate-spin" />
            <span className="text-xs">Mengunggah...</span>
          </div>
        ) : form[name] ? (
          <img
            key={form[name]}
            src={form[name]}
            alt={label}
            className="h-32 w-32 rounded-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-500">
            <ImageIcon size={30} />
            <span className="text-xs">Image preview</span>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-cyan-200">
        <RefreshCw className="mr-3 animate-spin" size={20} />
        Loading settings...
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <div>
        <p className="text-sm text-cyan-300">FONTAINE / CONFIGURATION / SETTINGS</p>

        <h1 className="mt-2 text-3xl font-bold text-white">Portfolio Settings</h1>

        <p className="mt-2 text-slate-400">
          Manage your portfolio identity and information.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* PERSONAL INFORMATION */}
        <section className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-6">
          <div className="mb-6 flex items-center gap-3">
            <SettingsIcon className="text-cyan-300" />

            <h2 className="text-lg font-semibold text-cyan-100">Personal Information</h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { name: "full_name", label: "Full Name", placeholder: "Nama kamu" },
              { name: "profession", label: "Profession", placeholder: "Frontend Developer" },
              { name: "email", label: "Contact Email", placeholder: "email@example.com", type: "email" },
              { name: "location", label: "Location", placeholder: "Indonesia" },
              {
                name: "profile_image_url",
                label: "Profile Image URL",
                placeholder: "https://example.com/photo.jpg",
                type: "url",
              },
            ].map(renderInput)}
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div>
              <label htmlFor="home_bio" className="mb-2 block text-sm font-medium text-slate-300">
                Home Bio
              </label>
              <p className="mb-3 text-xs leading-relaxed text-slate-500">
                Perkenalan singkat yang tampil di halaman Home. Disarankan 1–3 kalimat.
              </p>
              <textarea
                id="home_bio"
                name="home_bio"
                value={form.home_bio || ""}
                onChange={handleChange}
                rows={5}
                maxLength={600}
                placeholder="Perkenalkan dirimu secara singkat..."
                className="admin-input resize-y"
              />
              <p className="mt-1 text-right text-xs text-slate-500">
                {(form.home_bio || "").length}/600
              </p>
            </div>

            <div>
              <label htmlFor="about_bio" className="mb-2 block text-sm font-medium text-slate-300">
                About Bio
              </label>
              <p className="mb-3 text-xs leading-relaxed text-slate-500">
                Penjelasan yang lebih lengkap tentang dirimu, minat, dan perjalanan belajar.
              </p>
              <textarea
                id="about_bio"
                name="about_bio"
                value={form.about_bio || ""}
                onChange={handleChange}
                rows={5}
                maxLength={2000}
                placeholder="Ceritakan lebih lengkap tentang dirimu..."
                className="admin-input resize-y"
              />
              <p className="mt-1 text-right text-xs text-slate-500">
                {(form.about_bio || "").length}/2000
              </p>
            </div>
          </div>
        </section>

        {/* COIN PROFILE IMAGES */}
        <section className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-6">
          <div className="mb-6">
            <div className="flex items-center gap-3">
              <ImageIcon className="text-cyan-300" />

              <h2 className="text-lg font-semibold text-cyan-100">Coin Profile Images</h2>
            </div>

            <p className="mt-2 text-sm text-slate-400">
              Atur gambar depan dan belakang pada animasi CoinProfile.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {renderImageField(
              "profile_front_image_url",
              "Front Image URL",
              "Gambar yang muncul pada sisi depan koin."
            )}

            {renderImageField(
              "profile_back_image_url",
              "Back Image URL",
              "Gambar yang muncul setelah koin diputar."
            )}
          </div>
        </section>

        {/* SOCIAL MEDIA */}
        <section className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-6">
          <h2 className="mb-5 text-lg font-semibold text-cyan-100">Social Media</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            {[
              {
                name: "github_url",
                label: "GitHub URL",
                placeholder: "https://github.com/username",
                type: "url",
              },
              {
                name: "linkedin_url",
                label: "LinkedIn URL",
                placeholder: "https://linkedin.com/in/username",
                type: "url",
              },
              {
                name: "instagram_url",
                label: "Instagram URL",
                placeholder: "https://instagram.com/username",
                type: "url",
              },
            ].map(renderInput)}
          </div>
        </section>

        {/* WEBSITE INFORMATION */}
        <section className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-6">
          <h2 className="mb-5 text-lg font-semibold text-cyan-100">Website Information</h2>

          <div className="space-y-5">
            {renderInput({
              name: "site_title",
              label: "Website Title",
              placeholder: "My Portfolio",
            })}

            <div>
              <label htmlFor="site_description" className="mb-2 block text-sm text-slate-300">
                Website Description
              </label>

              <textarea
                id="site_description"
                name="site_description"
                value={form.site_description || ""}
                onChange={handleChange}
                rows={3}
                placeholder="Deskripsi website..."
                className="admin-input resize-y"
              />
            </div>
          </div>
        </section>

        {/* FEEDBACK */}
        {error && (
          <div role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {message && (
          <div role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
            {message}
          </div>
        )}

        {/* SAVE BUTTON */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || Boolean(uploadingField)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 font-semibold text-[#061321] transition hover:brightness-110 disabled:opacity-50"
          >
            {saving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}

            {saving ? "Saving..." : uploadingField ? "Menunggu upload..." : "Save Settings"}
          </button>
        </div>
      </form>

      {/* ABOUT: EXPERIENCE & EDUCATION MANAGEMENT */}
      <JourneyManager />
    </div>
  );
}
