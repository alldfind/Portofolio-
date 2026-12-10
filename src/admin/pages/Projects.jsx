
import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  ExternalLink,
  Star,
  RefreshCw,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

const emptyForm = {
  title: "",
  slug: "",
  description: "",
  long_description: "",
  features: "",
  category: "",
  technologies: "",
  live_url: "",
  github_url: "",
  sort_order: 0,
  is_featured: false,
  is_published: false,
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [currentImage, setCurrentImage] = useState("");
  const [error, setError] = useState("");

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setProjects([]);
    } else {
      setProjects(data || []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setCurrentImage("");
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingId(project.id);

    setForm({
      title: project.title || "",
      slug: project.slug || "",
      description: project.description || "",
      long_description: project.long_description || "",
      features: (project.features || []).join("\n"),
      category: project.category || "",
      technologies: (project.technologies || []).join(", "),
      live_url: project.live_url || "",
      github_url: project.github_url || "",
      sort_order: project.sort_order ?? 0,
      is_featured: project.is_featured || false,
      is_published: project.is_published || false,
    });

    setCurrentImage(project.image_url || "");
    setImageFile(null);
    setError("");
    setModalOpen(true);
  };

  const handleTitleChange = (value) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: editingId
        ? prev.slug
        : value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    let imageUrl = currentImage;

    try {
      if (imageFile) {
        if (!imageFile.type.startsWith("image/")) {
          throw new Error("File harus berupa gambar.");
        }

        if (imageFile.size > 5 * 1024 * 1024) {
          throw new Error("Ukuran gambar maksimal 5 MB.");
        }

        const extension = imageFile.name.split(".").pop();
        const filePath = `${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("project-images")
          .upload(filePath, imageFile, {
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("project-images")
          .getPublicUrl(filePath);

        imageUrl = publicUrlData.publicUrl;
      }

      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        long_description: form.long_description.trim(),
        features: form.features
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        category: form.category.trim(),
        technologies: form.technologies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        live_url: form.live_url.trim() || null,
        github_url: form.github_url.trim() || null,
        image_url: imageUrl || null,
        sort_order: Number(form.sort_order) || 0,
        is_featured: form.is_featured,
        is_published: form.is_published,
      };

      const result = editingId
        ? await supabase
            .from("projects")
            .update(payload)
            .eq("id", editingId)
        : await supabase
            .from("projects")
            .insert(payload);

      if (result.error) throw result.error;

      setModalOpen(false);
      setImageFile(null);
      await fetchProjects();
    } catch (err) {
      console.error("Save project error:", err);
      setError(err.message || "Gagal menyimpan proyek.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus proyek "${project.title}"?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", project.id);

    if (error) {
      alert(`Gagal menghapus proyek: ${error.message}`);
      return;
    }

    await fetchProjects();
  };

  const filteredProjects = projects.filter((project) =>
    `${project.title} ${project.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-cyan-300">
            FONTAINE / CONTENT / PROJECTS
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">
            Projects Management
          </h1>
          <p className="mt-2 text-slate-400">
            Manage your portfolio projects.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3 font-semibold text-[#061321] transition hover:brightness-110"
        >
          <Plus size={18} />
          Add Project
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total Projects", value: projects.length },
          {
            label: "Published",
            value: projects.filter((p) => p.is_published).length,
          },
          {
            label: "Drafts",
            value: projects.filter((p) => !p.is_published).length,
          },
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

      {/* SEARCH AND REFRESH */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-cyan-200/10 bg-[#0B1B2B] px-4">
          <Search size={18} className="text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <button
          onClick={fetchProjects}
          disabled={loading}
          className="rounded-xl border border-cyan-200/10 bg-[#0B1B2B] p-3 text-cyan-200 hover:border-cyan-300/40 disabled:opacity-50"
          title="Refresh projects"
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

      {/* PROJECT LIST */}
      {loading ? (
        <div className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-10 text-center text-cyan-100">
          Loading projects...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cyan-200/20 bg-[#0B1B2B]/60 p-12 text-center">
          <ImagePlus className="mx-auto mb-4 text-cyan-300" size={36} />
          <h2 className="text-lg font-semibold text-white">
            No Projects Found
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Add your first project to get started.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-cyan-200/10 bg-[#0B1B2B]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="border-b border-cyan-200/10 bg-white/[0.02]">
                <tr className="text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4">Project</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Featured</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="border-b border-white/5 transition hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {project.image_url ? (
                          <img
                            src={project.image_url}
                            alt={project.title}
                            className="h-12 w-16 rounded-lg border border-white/10 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-cyan-300/10">
                            <ImagePlus className="text-cyan-300" size={19} />
                          </div>
                        )}

                        <div>
                          <p className="font-medium text-white">
                            {project.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {project.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {project.category || "-"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          project.is_published
                            ? "bg-emerald-400/10 text-emerald-300"
                            : "bg-amber-400/10 text-amber-300"
                        }`}
                      >
                        {project.is_published ? "Published" : "Draft"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {project.is_featured ? (
                        <Star size={17} className="fill-cyan-300 text-cyan-300" />
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(project)}
                          className="rounded-lg border border-cyan-200/10 p-2 text-cyan-200 hover:bg-cyan-300/10"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(project)}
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
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <p className="text-xs tracking-widest text-cyan-300">
                  FONTAINE / PROJECTS
                </p>
                <h2 className="mt-1 text-xl font-bold text-white">
                  {editingId ? "Edit Project" : "Add New Project"}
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
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Project Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="admin-input"
                    placeholder="My Awesome Project"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Slug *
                  </label>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) =>
                      setForm({ ...form, slug: e.target.value })
                    }
                    className="admin-input"
                    placeholder="my-awesome-project"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="admin-input resize-y"
                  placeholder="Describe your project..."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Long Description
                </label>
                <textarea
                  rows={7}
                  value={form.long_description}
                  onChange={(e) =>
                    setForm({ ...form, long_description: e.target.value })
                  }
                  className="admin-input resize-y"
                  placeholder="Write the full project story, background, process, and results..."
                />
                <p className="mt-1 text-xs text-slate-500">
                  This description appears on the project detail page.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Key Features
                </label>
                <textarea
                  rows={5}
                  value={form.features}
                  onChange={(e) =>
                    setForm({ ...form, features: e.target.value })
                  }
                  className="admin-input resize-y"
                  placeholder={"Responsive design\nAuthentication system\nDashboard analytics"}
                />
                <p className="mt-1 text-xs text-slate-500">
                  Write one feature per line. Each line will appear as a separate feature.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Category
                  </label>
                  <input
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="admin-input"
                    placeholder="Web Development"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Technologies
                  </label>
                  <input
                    value={form.technologies}
                    onChange={(e) =>
                      setForm({ ...form, technologies: e.target.value })
                    }
                    className="admin-input"
                    placeholder="React, Tailwind, Supabase"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Separate each technology with a comma.
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Project Thumbnail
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
                    alt="Current thumbnail"
                    className="mt-3 h-28 w-44 rounded-lg border border-white/10 object-cover"
                  />
                )}

                <p className="mt-1 text-xs text-slate-500">
                  JPG, PNG, WEBP, GIF. Maximum 5 MB.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Live Demo URL
                  </label>
                  <input
                    type="url"
                    value={form.live_url}
                    onChange={(e) =>
                      setForm({ ...form, live_url: e.target.value })
                    }
                    className="admin-input"
                    placeholder="https://example.com"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={form.github_url}
                    onChange={(e) =>
                      setForm({ ...form, github_url: e.target.value })
                    }
                    className="admin-input"
                    placeholder="https://github.com/..."
                  />
                </div>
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

              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        is_featured: e.target.checked,
                      })
                    }
                    className="accent-cyan-400"
                  />
                  Featured Project
                </label>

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
                  Publish Project
                </label>
              </div>

              {error && (
                <div className="rounded-lg border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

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
                      : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
