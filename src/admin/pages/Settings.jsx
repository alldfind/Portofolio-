
import { useEffect, useState } from "react";
import {
  Save,
  RefreshCw,
  Settings as SettingsIcon,
  Image as ImageIcon,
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

export default function Settings() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
      const {
        bio: legacyBio,
        ...savedSettings
      } = data;

      setForm({
        ...initialForm,
        ...savedSettings,
        home_bio: savedSettings.home_bio || legacyBio || "",
        about_bio: savedSettings.about_bio || legacyBio || "",
      });
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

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
      <label className="mb-2 block text-sm text-slate-300">
        {field.label}
      </label>

      <input
        type={field.type || "text"}
        name={field.name}
        value={form[field.name]}
        onChange={handleChange}
        placeholder={field.placeholder}
        className="admin-input"
      />
    </div>
  );

  // =========================================
  // COIN IMAGE: URL OR FILE UPLOAD
  // =========================================

  const handleImageUpload = async (name, file) => {
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setError("Format gambar harus JPG, PNG, WEBP, atau GIF.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setError("");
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
        <label className="mb-2 block text-sm font-medium text-slate-300">
          {label}
        </label>
        <p className="mb-3 text-xs text-slate-500">{description}</p>

        {/* OPTION 1: IMAGE URL */}
        <div className="rounded-xl border border-white/10 bg-[#071525] p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Opsi 1 — Gunakan Link Gambar
          </p>
          <input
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
            onChange={(e) => handleImageUpload(name, e.target.files?.[0])}
            className="block w-full cursor-pointer text-sm text-slate-400 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-cyan-400/10 file:px-4 file:py-2 file:font-semibold file:text-cyan-200 hover:file:bg-cyan-400/20"
          />
          <p className="mt-2 text-xs text-slate-500">
            JPG, PNG, WEBP, atau GIF. Maksimal 5 MB.
          </p>
        </div>
      </div>

      {/* IMAGE PREVIEW */}
      <div className="flex min-h-36 items-center justify-center overflow-hidden rounded-xl border border-cyan-200/10 bg-[#071525] p-3">
        {form[name] ? (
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
        <p className="text-sm text-cyan-300">
          FONTAINE / CONFIGURATION / SETTINGS
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white">
          Portfolio Settings
        </h1>

        <p className="mt-2 text-slate-400">
          Manage your portfolio identity and information.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">

        {/* PERSONAL INFORMATION */}
        <section className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-6">

          <div className="mb-6 flex items-center gap-3">
            <SettingsIcon className="text-cyan-300" />

            <h2 className="text-lg font-semibold text-cyan-100">
              Personal Information
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            {[
              {
                name: "full_name",
                label: "Full Name",
                placeholder: "Nama kamu",
              },
              {
                name: "profession",
                label: "Profession",
                placeholder: "Frontend Developer",
              },
              {
                name: "email",
                label: "Contact Email",
                placeholder: "email@example.com",
              },
              {
                name: "location",
                label: "Location",
                placeholder: "Indonesia",
              },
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
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Home Bio
              </label>
              <p className="mb-3 text-xs leading-relaxed text-slate-500">
                Perkenalan singkat yang tampil di halaman Home. Disarankan 1–3 kalimat.
              </p>
              <textarea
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
              <label className="mb-2 block text-sm font-medium text-slate-300">
                About Bio
              </label>
              <p className="mb-3 text-xs leading-relaxed text-slate-500">
                Penjelasan yang lebih lengkap tentang dirimu, minat, dan perjalanan belajar.
              </p>
              <textarea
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

              <h2 className="text-lg font-semibold text-cyan-100">
                Coin Profile Images
              </h2>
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

          <h2 className="mb-5 text-lg font-semibold text-cyan-100">
            Social Media
          </h2>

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

          <h2 className="mb-5 text-lg font-semibold text-cyan-100">
            Website Information
          </h2>

          <div className="space-y-5">

            {renderInput({
              name: "site_title",
              label: "Website Title",
              placeholder: "My Portfolio",
            })}

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Website Description
              </label>

              <textarea
                name="site_description"
                value={form.site_description}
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
          <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
            {message}
          </div>
        )}

        {/* SAVE BUTTON */}
        <div className="flex justify-end">

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 font-semibold text-[#061321] transition hover:brightness-110 disabled:opacity-50"
          >
            {saving ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? "Saving..." : "Save Settings"}
          </button>

        </div>

      </form>
    </div>
  );
}
