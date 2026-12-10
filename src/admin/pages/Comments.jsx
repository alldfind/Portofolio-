
import { useEffect, useState, useCallback } from "react";
import {
  Search,
  MessageCircle,
  RefreshCw,
  Check,
  X,
  Trash2,
  Pin,
  PinOff,
  Clock,
  User,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

const statusOptions = [
  "All",
  "pending",
  "approved",
  "rejected",
];

export default function Comments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // FETCH COMMENTS
  const fetchComments = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setComments([]);
    } else {
      setComments(data || []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  // UPDATE COMMENT
  const updateComment = async (id, updates) => {
    setProcessingId(id);
    setError("");

    const { error } = await supabase
      .from("comments")
      .update(updates)
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      await fetchComments();
    }

    setProcessingId(null);
  };

  // APPROVE
  const handleApprove = async (comment) => {
    await updateComment(comment.id, {
      status: "approved",
    });
  };

  // REJECT
  const handleReject = async (comment) => {
    await updateComment(comment.id, {
      status: "rejected",
      is_pinned: false,
    });
  };

  // PIN / UNPIN
  const handlePin = async (comment) => {
    if (comment.status !== "approved") {
      setError("Hanya komentar yang sudah disetujui yang dapat di-pin.");
      return;
    }

    await updateComment(comment.id, {
      is_pinned: !comment.is_pinned,
    });
  };

  // DELETE
  const handleDelete = async (comment) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus komentar dari ${comment.name}?`
    );

    if (!confirmed) return;

    setProcessingId(comment.id);

    const { error } = await supabase
      .from("comments")
      .delete()
      .eq("id", comment.id);

    if (error) {
      setError(error.message);
    } else {
      await fetchComments();
    }

    setProcessingId(null);
  };

  // FILTER
  const filteredComments = comments.filter((comment) => {
    const matchesSearch =
      `${comment.name} ${comment.message}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      comment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const countStatus = (status) =>
    comments.filter((item) => item.status === status).length;

  const formatDate = (date) =>
    new Date(date).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const statusStyle = {
    pending: "bg-amber-400/10 text-amber-300",
    approved: "bg-emerald-400/10 text-emerald-300",
    rejected: "bg-red-400/10 text-red-300",
  };

  return (
    <div className="space-y-7">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-cyan-300">
            FONTAINE / CONTENT / COMMENTS
          </p>

          <h1 className="mt-2 text-3xl font-bold text-white">
            Comments Management
          </h1>

          <p className="mt-2 text-slate-400">
            Review and manage visitor comments.
          </p>
        </div>

        <button
          onClick={fetchComments}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-cyan-200/10 bg-[#0B1B2B] px-5 py-3 text-cyan-200 transition hover:border-cyan-300/40 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Pending",
            value: countStatus("pending"),
            color: "text-amber-300",
          },
          {
            label: "Approved",
            value: countStatus("approved"),
            color: "text-emerald-300",
          },
          {
            label: "Rejected",
            value: countStatus("rejected"),
            color: "text-red-300",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-5"
          >
            <p className="text-sm text-slate-400">
              {item.label} Comments
            </p>

            <h2 className={`mt-3 text-2xl font-bold ${item.color}`}>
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
            placeholder="Search name or comment..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-cyan-200/10 bg-[#0B1B2B] px-4 text-sm text-slate-300 outline-none"
        >
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status === "All"
                ? "All Status"
                : status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* ERROR */}
      {error && (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* COMMENT LIST */}
      {loading ? (
        <div className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-10 text-center text-cyan-100">
          Loading comments...
        </div>
      ) : filteredComments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cyan-200/20 bg-[#0B1B2B]/60 p-12 text-center">
          <MessageCircle
            className="mx-auto mb-4 text-cyan-300"
            size={38}
          />

          <h2 className="text-lg font-semibold text-white">
            No Comments Found
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Visitor comments will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredComments.map((comment) => {
            const processing = processingId === comment.id;

            return (
              <div
                key={comment.id}
                className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-5 transition hover:border-cyan-300/20"
              >
                {/* COMMENT HEADER */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {comment.avatar_url ? (
                      <img
                        src={comment.avatar_url}
                        alt={comment.name}
                        className="h-11 w-11 rounded-full border border-cyan-200/10 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-300/10">
                        <User className="text-cyan-300" size={20} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="font-semibold text-white">
                        {comment.name}
                      </h3>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <Clock size={12} />
                        {formatDate(comment.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {comment.is_pinned && (
                      <span className="flex items-center gap-1 rounded-full bg-cyan-300/10 px-3 py-1 text-xs text-cyan-200">
                        <Pin size={12} />
                        Pinned
                      </span>
                    )}

                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        statusStyle[comment.status] ||
                        "bg-slate-400/10 text-slate-300"
                      }`}
                    >
                      {comment.status}
                    </span>
                  </div>
                </div>

                {/* MESSAGE */}
                <div className="my-5 rounded-xl border border-white/5 bg-[#071525] p-4">
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-300">
                    {comment.message}
                  </p>
                </div>

                {/* ACTIONS */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {comment.status !== "approved" && (
                      <button
                        onClick={() => handleApprove(comment)}
                        disabled={processing}
                        className="flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-xs text-emerald-300 transition hover:bg-emerald-400/10 disabled:opacity-50"
                      >
                        <Check size={14} />
                        Approve
                      </button>
                    )}

                    {comment.status !== "rejected" && (
                      <button
                        onClick={() => handleReject(comment)}
                        disabled={processing}
                        className="flex items-center gap-2 rounded-lg border border-red-400/20 bg-red-400/5 px-3 py-2 text-xs text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                      >
                        <X size={14} />
                        Reject
                      </button>
                    )}

                    {comment.status === "approved" && (
                      <button
                        onClick={() => handlePin(comment)}
                        disabled={processing}
                        className="flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/5 px-3 py-2 text-xs text-cyan-200 transition hover:bg-cyan-300/10 disabled:opacity-50"
                      >
                        {comment.is_pinned ? (
                          <>
                            <PinOff size={14} />
                            Unpin
                          </>
                        ) : (
                          <>
                            <Pin size={14} />
                            Pin Comment
                          </>
                        )}
                      </button>
                    )}

                    {comment.status !== "pending" && (
                      <button
                        onClick={() =>
                          updateComment(comment.id, {
                            status: "pending",
                            is_pinned: false,
                          })
                        }
                        disabled={processing}
                        className="rounded-lg border border-amber-400/20 px-3 py-2 text-xs text-amber-300 hover:bg-amber-400/10 disabled:opacity-50"
                      >
                        Move to Pending
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => handleDelete(comment)}
                    disabled={processing}
                    className="flex items-center gap-2 rounded-lg border border-red-400/10 px-3 py-2 text-xs text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>

                {processing && (
                  <p className="mt-3 text-xs text-cyan-200">
                    Updating comment...
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
