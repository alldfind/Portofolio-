
import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Code2,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

const emptyForm = {
  name: "",
  category: "Frontend",
  icon_url: "",
  sort_order: 0,
  is_published: false,
};

const categories = [
  "Frontend",
  "Backend",
  "Database",
  "Tools",
  "Other",
];

export default function TechStack() {
  const [technologies, setTechnologies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [iconMode, setIconMode] = useState("url");
  const [iconFile, setIconFile] = useState(null);
  const [iconPreview, setIconPreview] = useState("");
  const [error, setError] = useState("");

  // FETCH DATA
  const fetchTechnologies = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("tech_stack")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setTechnologies([]);
    } else {
      setTechnologies(data || []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTechnologies();
  }, [fetchTechnologies]);

  // CLEAR SELECTED ICON
  const clearIconSelection = () => {
    if (iconPreview.startsWith("blob:")) {
      URL.revokeObjectURL(iconPreview);
    }
    setIconFile(null);
    setIconPreview("");
  };

  // ADD MODAL
  const openAddModal = () => {
    clearIconSelection();
    setEditingId(null);
    setForm(emptyForm);
    setIconMode("url");
    setError("");
    setModalOpen(true);
  };

  // EDIT MODAL
  const openEditModal = (item) => {
    clearIconSelection();
    setEditingId(item.id);

    setForm({
      name: item.name || "",
      category: item.category || "Other",
      icon_url: item.icon_url || "",
      sort_order: item.sort_order ?? 0,
      is_published: item.is_published || false,
    });

    setIconMode("url");
    setError("");
    setModalOpen(true);
  };

  // ICON FILE HANDLER
  const handleIconFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
    const maxSize = 2 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      setError("Format logo harus PNG, JPG, atau WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > maxSize) {
      setError("Ukuran logo maksimal 2 MB.");
      e.target.value = "";
      return;
    }

    if (iconPreview.startsWith("blob:")) {
      URL.revokeObjectURL(iconPreview);
    }

    setIconFile(file);
    setIconPreview(URL.createObjectURL(file));
    setError("");
  };

  // SAVE DATA
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      let finalIconUrl = form.icon_url.trim() || null;

      if (iconMode === "upload" && iconFile) {
        const extension = iconFile.name.split(".").pop()?.toLowerCase() || "png";
        const filePath = `tech-stack/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("project-images")
          .upload(filePath, iconFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: iconFile.type,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("project-images")
          .getPublicUrl(filePath);

        finalIconUrl = publicUrlData.publicUrl;
      }

      const payload = {
        name: form.name.trim(),
        category: form.category,
        icon_url: finalIconUrl,
        sort_order: Number(form.sort_order) || 0,
        is_published: form.is_published,
      };

      const result = editingId
        ? await supabase
            .from("tech_stack")
            .update(payload)
            .eq("id", editingId)
        : await supabase
            .from("tech_stack")
            .insert(payload);

      if (result.error) throw result.error;

      clearIconSelection();
      setModalOpen(false);
      await fetchTechnologies();
    } catch (err) {
      console.error("Tech Stack error:", err);
      setError(err.message || "Gagal menyimpan teknologi.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE DATA
  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus ${item.name}?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("tech_stack")
      .delete()
      .eq("id", item.id);

    if (error) {
      alert(`Gagal menghapus: ${error.message}`);
      return;
    }

    await fetchTechnologies();
  };

  // FILTER DATA
  const filteredTechnologies = technologies.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" ||
      item.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const publishedCount = technologies.filter(
    (item) => item.is_published
  ).length;

  return (
    <div className="space-y-7">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-cyan-300">
            FONTAINE / CONTENT / TECH STACK
          </p>

          <h1 className="mt-2 text-3xl font-bold text-white">
            Tech Stack Management
          </h1>

          <p className="mt-2 text-slate-400">
            Manage your development technologies and tools.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3 font-semibold text-[#061321] transition hover:brightness-110"
        >
          <Plus size={18} />
          Add Technology
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total Technologies", value: technologies.length },
          { label: "Published", value: publishedCount },
          { label: "Drafts", value: technologies.length - publishedCount },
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

      {/* SEARCH AND FILTER */}
      <div className="flex flex-wrap gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-cyan-200/10 bg-[#0B1B2B] px-4">
          <Search size={18} className="text-slate-500" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search technologies..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-cyan-200/10 bg-[#0B1B2B] px-4 text-sm text-slate-300 outline-none"
        >
          <option value="All">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <button
          onClick={fetchTechnologies}
          disabled={loading}
          className="rounded-xl border border-cyan-200/10 bg-[#0B1B2B] p-3 text-cyan-200 hover:border-cyan-300/40 disabled:opacity-50"
          title="Refresh"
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

      {/* TECHNOLOGY LIST */}
      {loading ? (
        <div className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-10 text-center text-cyan-100">
          Loading technologies...
        </div>
      ) : filteredTechnologies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cyan-200/20 bg-[#0B1B2B]/60 p-12 text-center">
          <Code2 className="mx-auto mb-4 text-cyan-300" size={38} />

          <h2 className="text-lg font-semibold text-white">
            No Technologies Found
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Add your first technology to get started.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cyan-200/10 bg-[#0B1B2B]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="border-b border-cyan-200/10 bg-white/[0.02]">
                <tr className="text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4">Technology</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTechnologies.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-white/5 transition hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.icon_url ? (
                          <img
                            src={item.icon_url}
                            alt={item.name}
                            className="h-10 w-10 rounded-lg bg-white/5 p-1 object-contain"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-300/10">
                            <Code2 size={20} className="text-cyan-300" />
                          </div>
                        )}

                        <span className="font-medium text-white">
                          {item.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {item.category || "-"}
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

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {item.sort_order}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {item.icon_url && (
                          <a
                            href={item.icon_url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-cyan-200/10 p-2 text-cyan-200 hover:bg-cyan-300/10"
                            title="View icon"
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
          <div className="my-auto w-full max-w-xl rounded-2xl border border-cyan-200/15 bg-[#0B1B2B] shadow-2xl">

            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <p className="text-xs tracking-widest text-cyan-300">
                  FONTAINE / TECH STACK
                </p>

                <h2 className="mt-1 text-xl font-bold text-white">
                  {editingId ? "Edit Technology" : "Add New Technology"}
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

            <form onSubmit={handleSave} className="space-y-5 p-6">

              {/* NAME */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Technology Name *
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="admin-input"
                  placeholder="React"
                />
              </div>

              {/* CATEGORY */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Category *
                </label>

                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="admin-input"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* ICON SOURCE: UPLOAD OR URL */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Technology Logo
                </label>

                <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-cyan-200/10 bg-[#071525] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIconMode("upload");
                      setError("");
                    }}
                    className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                      iconMode === "upload"
                        ? "bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-200 border border-cyan-300/20"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    ↑ Upload Image
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIconMode("url");
                      setError("");
                    }}
                    className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                      iconMode === "url"
                        ? "bg-gradient-to-r from-violet-500/20 to-blue-500/20 text-violet-200 border border-violet-300/20"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    ↗ Image URL
                  </button>
                </div>

                {iconMode === "upload" ? (
                  <div className="space-y-3">
                    <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-cyan-300/25 bg-white/[0.02] px-4 py-5 text-center transition hover:border-cyan-300/50 hover:bg-cyan-300/[0.04]">
                      <span className="text-2xl text-cyan-300">↑</span>
                      <span className="mt-2 text-sm font-semibold text-slate-200">
                        {iconFile ? "Choose another image" : "Click to upload logo"}
                      </span>
                      <span className="mt-1 text-xs text-slate-500">
                        PNG, JPG, WEBP · Maksimal 2 MB
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleIconFileChange}
                        className="hidden"
                      />
                    </label>

                    {(iconPreview || (editingId && form.icon_url && !iconFile)) && (
                      <div className="flex items-center gap-3 rounded-xl border border-cyan-200/10 bg-white/[0.03] p-3">
                        <img
                          src={iconPreview || form.icon_url}
                          alt="Technology logo preview"
                          className="h-14 w-14 rounded-lg bg-white/5 p-2 object-contain"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-slate-200">
                            {iconFile ? iconFile.name : "Current logo"}
                          </p>
                          <p className="text-xs text-slate-500">
                            Preview logo
                          </p>
                        </div>
                        {iconFile && (
                          <button
                            type="button"
                            onClick={() => {
                              clearIconSelection();
                              const input = document.querySelector('input[type="file"][accept="image/png,image/jpeg,image/webp"]');
                              if (input) input.value = "";
                            }}
                            className="text-xs text-rose-300 hover:text-rose-200"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <input
                      type="url"
                      value={form.icon_url}
                      onChange={(e) =>
                        setForm({ ...form, icon_url: e.target.value })
                      }
                      className="admin-input"
                      placeholder="https://example.com/react.svg"
                    />

                    {form.icon_url && (
                      <div className="flex items-center gap-3 rounded-xl border border-cyan-200/10 bg-white/[0.03] p-3">
                        <img
                          src={form.icon_url}
                          alt="Icon preview"
                          className="h-14 w-14 rounded-lg bg-white/5 p-2 object-contain"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                        <span className="text-xs text-slate-400">
                          URL logo preview
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* SORT ORDER */}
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

              {/* PUBLISH */}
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
                Publish Technology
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
                      : "Add Technology"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
