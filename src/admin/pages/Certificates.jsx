
import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Award,
  RefreshCw,
  ExternalLink,
  ImagePlus,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

const emptyForm = {
  title: "",
  issuer: "",
  description: "",
  certificate_url: "",
  issued_at: "",
  sort_order: 0,
  is_published: false,
};

export default function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [currentImage, setCurrentImage] = useState("");
  const [error, setError] = useState("");

  // FETCH CERTIFICATES
  const fetchCertificates = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setCertificates([]);
    } else {
      setCertificates(data || []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  // OPEN ADD MODAL
  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setCurrentImage("");
    setError("");
    setModalOpen(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (certificate) => {
    setEditingId(certificate.id);

    setForm({
      title: certificate.title || "",
      issuer: certificate.issuer || "",
      description: certificate.description || "",
      certificate_url: certificate.certificate_url || "",
      issued_at: certificate.issued_at || "",
      sort_order: certificate.sort_order ?? 0,
      is_published: certificate.is_published || false,
    });

    setCurrentImage(certificate.image_url || "");
    setImageFile(null);
    setError("");
    setModalOpen(true);
  };

  // SAVE CERTIFICATE
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    let imageUrl = currentImage;

    try {
      if (imageFile) {
        const allowedTypes = [
          "image/jpeg",
          "image/png",
          "image/webp",
          "image/gif",
        ];

        if (!allowedTypes.includes(imageFile.type)) {
          throw new Error("Format gambar harus JPG, PNG, WEBP, atau GIF.");
        }

        if (imageFile.size > 5 * 1024 * 1024) {
          throw new Error("Ukuran gambar maksimal 5 MB.");
        }

        const extension = imageFile.name.split(".").pop();
        const filePath = `${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("certificate-images")
          .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from("certificate-images")
          .getPublicUrl(filePath);

        imageUrl = data.publicUrl;
      }

      const payload = {
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        description: form.description.trim() || null,
        image_url: imageUrl || null,
        certificate_url: form.certificate_url.trim() || null,
        issued_at: form.issued_at || null,
        sort_order: Number(form.sort_order) || 0,
        is_published: form.is_published,
      };

      const result = editingId
        ? await supabase
            .from("certificates")
            .update(payload)
            .eq("id", editingId)
        : await supabase
            .from("certificates")
            .insert(payload);

      if (result.error) throw result.error;

      setModalOpen(false);
      setImageFile(null);

      await fetchCertificates();
    } catch (err) {
      console.error("Certificate save error:", err);
      setError(err.message || "Gagal menyimpan sertifikat.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE CERTIFICATE
  const handleDelete = async (certificate) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus sertifikat "${certificate.title}"?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("certificates")
      .delete()
      .eq("id", certificate.id);

    if (error) {
      alert(`Gagal menghapus sertifikat: ${error.message}`);
      return;
    }

    await fetchCertificates();
  };

  // SEARCH
  const filteredCertificates = certificates.filter((item) =>
    `${item.title} ${item.issuer || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const publishedCount = certificates.filter(
    (item) => item.is_published
  ).length;

  return (
    <div className="space-y-7">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-cyan-300">
            FONTAINE / CONTENT / CERTIFICATES
          </p>

          <h1 className="mt-2 text-3xl font-bold text-white">
            Certificates Management
          </h1>

          <p className="mt-2 text-slate-400">
            Manage your achievements and certifications.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3 font-semibold text-[#061321] transition hover:brightness-110"
        >
          <Plus size={18} />
          Add Certificate
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total Certificates", value: certificates.length },
          { label: "Published", value: publishedCount },
          { label: "Drafts", value: certificates.length - publishedCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-5"
          >
            <p className="text-sm text-slate-400">{item.label}</p>
            <h2 className="mt-3 text-2xl font-bold text-white">
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* SEARCH */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-cyan-200/10 bg-[#0B1B2B] px-4">
          <Search size={18} className="text-slate-500" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search certificates..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <button
          onClick={fetchCertificates}
          disabled={loading}
          className="rounded-xl border border-cyan-200/10 bg-[#0B1B2B] p-3 text-cyan-200 hover:border-cyan-300/40 disabled:opacity-50"
          title="Refresh certificates"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {/* ERROR */}
      {error && !modalOpen && (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* CERTIFICATE LIST */}
      {loading ? (
        <div className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-10 text-center text-cyan-100">
          Loading certificates...
        </div>
      ) : filteredCertificates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cyan-200/20 bg-[#0B1B2B]/60 p-12 text-center">
          <Award className="mx-auto mb-4 text-cyan-300" size={38} />

          <h2 className="text-lg font-semibold text-white">
            No Certificates Found
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Add your first certificate to get started.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cyan-200/10 bg-[#0B1B2B]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="border-b border-cyan-200/10 bg-white/[0.02]">
                <tr className="text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4">Certificate</th>
                  <th className="px-5 py-4">Issuer</th>
                  <th className="px-5 py-4">Issued Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCertificates.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-white/5 transition hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="h-12 w-16 rounded-lg border border-white/10 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-cyan-300/10">
                            <Award size={20} className="text-cyan-300" />
                          </div>
                        )}

                        <p className="font-medium text-white">
                          {item.title}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {item.issuer || "-"}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {item.issued_at
                        ? new Date(`${item.issued_at}T00:00:00`).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "-"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          item.is_published
                            ? "bg-emerald-400/10 text-emerald-300"
                            : "bg-amber-400/10 text-amber-300"
                        }`}
                      >
                        {item.is_published ? "Published" : "Draft"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {item.certificate_url && (
                          <a
                            href={item.certificate_url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-cyan-200/10 p-2 text-cyan-200 hover:bg-cyan-300/10"
                            title="View certificate"
                          >
                            <ExternalLink size={16} />
                          </a>
                        )}

                        <button
                          onClick={() => openEditModal(item)}
                          className="rounded-lg border border-cyan-200/10 p-2 text-cyan-200 hover:bg-cyan-300/10"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(item)}
                          className="rounded-lg border border-red-400/10 p-2 text-red-300 hover:bg-red-400/10"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-cyan-200/15 bg-[#0B1B2B] shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <p className="text-xs tracking-widest text-cyan-300">
                  FONTAINE / CERTIFICATES
                </p>

                <h2 className="mt-1 text-xl font-bold text-white">
                  {editingId ? "Edit Certificate" : "Add New Certificate"}
                </h2>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={handleSave} className="space-y-5 p-6">

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Certificate Title *
                </label>

                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className="admin-input"
                  placeholder="Certificate of Achievement"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Issuer *
                </label>

                <input
                  required
                  value={form.issuer}
                  onChange={(e) =>
                    setForm({ ...form, issuer: e.target.value })
                  }
                  className="admin-input"
                  placeholder="Organization or Institution"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="admin-input resize-y"
                  placeholder="Describe your certificate..."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Certificate Image
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) =>
                    setImageFile(e.target.files?.[0] || null)
                  }
                  className="block w-full text-sm text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-300/10 file:px-4 file:py-2 file:text-cyan-200 hover:file:bg-cyan-300/20"
                />

                {imageFile && (
                  <p className="mt-2 text-xs text-cyan-200">
                    Selected: {imageFile.name}
                  </p>
                )}

                {!imageFile && currentImage && (
                  <img
                    src={currentImage}
                    alt="Current certificate"
                    className="mt-3 h-32 w-48 rounded-lg border border-white/10 object-cover"
                  />
                )}

                <p className="mt-1 text-xs text-slate-500">
                  JPG, PNG, WEBP, GIF. Maximum 5 MB.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Issued Date
                  </label>

                  <input
                    type="date"
                    value={form.issued_at}
                    onChange={(e) =>
                      setForm({ ...form, issued_at: e.target.value })
                    }
                    className="admin-input"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Sort Order
                  </label>

                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: e.target.value })
                    }
                    className="admin-input"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Certificate URL
                </label>

                <input
                  type="url"
                  value={form.certificate_url}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      certificate_url: e.target.value,
                    })
                  }
                  className="admin-input"
                  placeholder="https://example.com/certificate"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      is_published: e.target.checked,
                    })
                  }
                  className="accent-cyan-400"
                />
                Publish Certificate
              </label>

              {error && (
                <div className="rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              {/* BUTTONS */}
              <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 text-sm font-semibold text-[#061321] hover:brightness-110 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Certificate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
