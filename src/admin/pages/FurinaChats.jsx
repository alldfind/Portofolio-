import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  MessagesSquare,
  Search,
  RefreshCw,
  Trash2,
  Eye,
  X,
  Clock3,
  UserRound,
  AlertCircle,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

const ADMIN_FUNCTION = "furina-admin";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function shortId(value) {
  if (!value) return "Unknown visitor";
  return `${value.slice(0, 8)}…${value.slice(-5)}`;
}

async function invokeAdmin(body) {
  const { data, error } = await supabase.functions.invoke(ADMIN_FUNCTION, {
    body,
  });

  if (error) {
    let message = error.message || "Permintaan admin gagal.";
    try {
      const response = error.context;
      if (response && typeof response.json === "function") {
        const payload = await response.json();
        if (payload?.error) message = payload.error;
      }
    } catch {
      // Keep the original Functions error when its response is not JSON.
    }
    throw new Error(message);
  }

  if (data?.error) throw new Error(data.error);
  return data;
}

export default function FurinaChats() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [totals, setTotals] = useState({ conversations: 0, messages: 0 });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchConversations = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      const result = await invokeAdmin({ action: "list" });
      setConversations(result.conversations || []);
      setTotals({
        conversations: result.totalConversations || 0,
        messages: result.totalMessages || 0,
      });

    } catch (err) {
      console.error("Fetch Furina conversations:", err);
      setError(err.message || "Gagal memuat percakapan Furina.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const openConversation = async (conversation) => {
    setSelectedConversation(conversation);
    setMessages([]);
    setMessagesLoading(true);
    setError("");

    try {
      const result = await invokeAdmin({
        action: "messages",
        conversation_id: conversation.id,
      });
      setMessages(result.messages || []);
    } catch (err) {
      console.error("Load Furina messages:", err);
      setError(err.message || "Gagal memuat isi percakapan.");
    } finally {
      setMessagesLoading(false);
    }
  };

  const deleteConversation = async (conversation) => {
    const confirmed = window.confirm(
      `Hapus percakapan "${conversation.title || "Percakapan tanpa judul"}"? Semua pesan user dan jawaban Furina di dalamnya akan ikut dihapus permanen.`,
    );
    if (!confirmed) return;

    setDeletingId(conversation.id);
    setError("");
    setNotice("");

    try {
      await invokeAdmin({
        action: "delete",
        conversation_id: conversation.id,
      });

      if (selectedConversation?.id === conversation.id) {
        setSelectedConversation(null);
        setMessages([]);
      }

      setNotice("Percakapan dan seluruh pesannya berhasil dihapus.");
      await fetchConversations();
    } catch (err) {
      console.error("Delete Furina conversation:", err);
      setError(err.message || "Gagal menghapus percakapan.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredConversations = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter((conversation) =>
      [conversation.title, conversation.owner_id, conversation.id]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [conversations, search]);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-cyan-300">FONTAINE / AI MANAGEMENT</p>
          <h1 className="mt-2 text-3xl font-bold text-white">
            Furina Chat Management
          </h1>
          <p className="mt-2 text-slate-400">
            Review and manage visitor conversations with Furina AI.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchConversations}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-cyan-200/10 bg-[#0B1B2B] px-4 py-3 text-cyan-200 transition hover:border-cyan-300/40 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total Conversations</p>
            <MessagesSquare className="text-cyan-300" size={19} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-white">
            {totals.conversations.toLocaleString("id-ID")}
          </h2>
        </div>
        <div className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total Messages</p>
            <MessageSquare className="text-cyan-300" size={19} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-white">
            {totals.messages.toLocaleString("id-ID")}
          </h2>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
        <section className="min-w-0 space-y-3">
          <div className="flex items-center gap-3 rounded-xl border border-cyan-200/10 bg-[#0B1B2B] px-4">
            <Search size={18} className="shrink-0 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, visitor ID, or conversation ID..."
              className="w-full min-w-0 bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-cyan-200/10 bg-[#0B1B2B]">
            <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
              <h2 className="font-semibold text-white">Visitor Conversations</h2>
              <span className="text-xs text-slate-500">
                Showing {filteredConversations.length} of {conversations.length}
              </span>
            </div>

            {loading ? (
              <div className="p-10 text-center text-sm text-cyan-100">
                Loading conversations...
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-10 text-center">
                <MessagesSquare className="mx-auto mb-3 text-cyan-300" size={32} />
                <p className="font-medium text-white">No conversations found</p>
                <p className="mt-1 text-sm text-slate-500">
                  Belum ada percakapan atau pencarian tidak menemukan hasil.
                </p>
              </div>
            ) : (
              <div className="max-h-[680px] overflow-y-auto">
                {filteredConversations.map((conversation) => {
                  const isSelected = selectedConversation?.id === conversation.id;
                  return (
                    <div
                      key={conversation.id}
                      className={`border-b border-white/5 p-4 transition ${
                        isSelected ? "bg-cyan-300/[0.07]" : "hover:bg-white/[0.02]"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => openConversation(conversation)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="truncate font-medium text-white">
                            {conversation.title || "Percakapan tanpa judul"}
                          </p>
                          <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <UserRound size={13} /> Visitor {shortId(conversation.owner_id)}
                          </span>
                          <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Clock3 size={13} /> {formatDate(conversation.updated_at || conversation.created_at)}
                          </span>
                        </button>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openConversation(conversation)}
                            className="rounded-lg border border-cyan-200/10 p-2 text-cyan-200 transition hover:bg-cyan-300/10"
                            title="View conversation"
                            aria-label="View conversation"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteConversation(conversation)}
                            disabled={deletingId === conversation.id}
                            className="rounded-lg border border-red-400/10 p-2 text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                            title="Delete conversation"
                            aria-label="Delete conversation"
                          >
                            {deletingId === conversation.id ? (
                              <RefreshCw size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <p className="text-xs leading-5 text-slate-500">
            Deleting a conversation permanently removes its related user and assistant messages.
          </p>
        </section>

        <section className="min-w-0 overflow-hidden rounded-2xl border border-cyan-200/10 bg-[#0B1B2B]">
          <div className="flex items-center justify-between gap-3 border-b border-white/5 px-5 py-4">
            <div className="min-w-0">
              <p className="text-xs tracking-wider text-cyan-300">CONVERSATION DETAIL</p>
              <h2 className="mt-1 truncate font-semibold text-white">
                {selectedConversation?.title || "Select a conversation"}
              </h2>
            </div>
            {selectedConversation && (
              <button
                type="button"
                onClick={() => {
                  setSelectedConversation(null);
                  setMessages([]);
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
                title="Close detail"
                aria-label="Close detail"
              >
                <X size={17} />
              </button>
            )}
          </div>

          {!selectedConversation ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="mb-3 text-cyan-300" size={34} />
              <p className="font-medium text-white">No conversation selected</p>
              <p className="mt-1 max-w-xs text-sm text-slate-500">
                Pilih tombol lihat pada salah satu percakapan untuk membaca isi chat.
              </p>
            </div>
          ) : messagesLoading ? (
            <div className="p-10 text-center text-sm text-cyan-100">
              Loading messages...
            </div>
          ) : messages.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Percakapan ini belum memiliki pesan.
            </div>
          ) : (
            <div className="max-h-[680px] space-y-3 overflow-y-auto p-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex flex-col gap-1 ${
                    message.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <span className="px-1 text-[10px] uppercase tracking-wider text-slate-500">
                    {message.role === "user" ? "Visitor" : "Furina"}
                    {message.model_id ? ` · ${message.model_id}` : ""}
                  </span>
                  <div
                    className={`max-w-[92%] whitespace-pre-wrap break-words rounded-xl border px-3 py-2.5 text-sm leading-6 ${
                      message.role === "user"
                        ? "border-cyan-200/10 bg-[#263F60] text-slate-100"
                        : "border-amber-200/10 bg-[#17283D] text-slate-200"
                    }`}
                  >
                    {message.content}
                  </div>
                  <span className="px-1 text-[10px] text-slate-600">
                    {formatDate(message.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {selectedConversation && (
            <div className="border-t border-white/5 p-4">
              <button
                type="button"
                onClick={() => deleteConversation(selectedConversation)}
                disabled={deletingId === selectedConversation.id}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-400/15 disabled:opacity-50"
              >
                <Trash2 size={16} />
                Delete this conversation
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
