import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "../lib/supabase";

const FURINA_IMAGE = "/images/furina-companion.png";
const CHAT_FUNCTION = "furina-chat";
const MAX_MESSAGE_LENGTH = 1000;

const welcomeMessage = {
  id: "furina-welcome",
  role: "assistant",
  content:
    "Oh? Selamat datang! Aku Furina. Ada yang ingin kau bicarakan denganku? Tanyakan juga tentang portofolio ini.",
  created_at: new Date().toISOString(),
};

function formatTime(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function makeLocalId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function getFunctionErrorMessage(error) {
  // Supabase FunctionsHttpError stores the server Response in `context`.
  // Read a clone so the original response remains untouched.
  try {
    const response = error?.context;
    if (response && typeof response.clone === "function") {
      const payload = await response.clone().json();
      if (typeof payload?.error === "string" && payload.error.trim()) {
        return payload.error;
      }
    }
  } catch {
    // Fall back to the SDK error message when the response is not JSON.
  }

  return error?.message || "Backend AI Furina gagal dijalankan.";
}

/**
 * 2D Furina companion + persistent chat UI.
 *
 * Frontend responsibilities:
 * - authenticate visitor with Supabase Anonymous Auth
 * - persist conversations and messages in Supabase
 * - call Supabase Edge Function `furina-chat`
 *
 * The Edge Function must securely call the selected AI provider. Never place
 * provider API tokens in this component or any VITE_ environment variable.
 */
export default function FurinaCompanion2D({ active = true }) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [visitorId, setVisitorId] = useState(null);
  const [conversationId, setConversationId] = useState(null);
  const [notice, setNotice] = useState("");
  const [speech, setSpeech] = useState("Oh? Welcome to my little corner!");
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const bootstrapAttemptedRef = useRef(false);

  const ensureVisitor = useCallback(async () => {
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (sessionData?.session?.user) return sessionData.session.user;

    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) {
      throw new Error(
        "Sesi pengunjung belum tersedia. Aktifkan Anonymous Sign-ins di Supabase Authentication."
      );
    }
    if (!data?.user) throw new Error("Tidak dapat membuat sesi pengunjung.");
    return data.user;
  }, []);

  const createConversation = useCallback(async (ownerId) => {
    const { data, error } = await supabase
      .from("furina_conversations")
      .insert({ owner_id: ownerId, title: "Percakapan baru" })
      .select("id, title, created_at, updated_at")
      .single();

    if (error) throw error;
    return data;
  }, []);

  const loadOrCreateConversation = useCallback(async (ownerId) => {
    const { data, error } = await supabase
      .from("furina_conversations")
      .select("id, title, created_at, updated_at")
      .eq("owner_id", ownerId)
      .order("updated_at", { ascending: false })
      .limit(1);

    if (error) throw error;

    if (data?.length) return data[0];
    return createConversation(ownerId);
  }, [createConversation]);

  const bootstrapChat = useCallback(async () => {
    setIsBootstrapping(true);
    setNotice("");

    try {
      const user = await ensureVisitor();
      setVisitorId(user.id);

      const conversation = await loadOrCreateConversation(user.id);
      setConversationId(conversation.id);

      const { data, error } = await supabase
        .from("furina_messages")
        .select("id, role, content, created_at")
        .eq("owner_id", user.id)
        .eq("conversation_id", conversation.id)
        .order("created_at", { ascending: true })
        .limit(100);

      if (error) throw error;
      setMessages(data?.length ? data : []);
    } catch (error) {
      console.error("Furina chat initialization:", error);
      setNotice(error?.message || "Gagal menyiapkan percakapan Furina.");
    } finally {
      setIsBootstrapping(false);
    }
  }, [ensureVisitor, loadOrCreateConversation]);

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

  // Manual retry is available from the notice if Supabase initialization fails.
  const retryBootstrap = () => {
    bootstrapAttemptedRef.current = true;
    bootstrapChat();
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isChatOpen, isSending]);

  useEffect(() => {
    if (!isChatOpen) return undefined;
    const timer = window.setTimeout(() => textareaRef.current?.focus(), 180);
    return () => window.clearTimeout(timer);
  }, [isChatOpen]);

  useEffect(() => {
    if (!isChatOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") setIsChatOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isChatOpen]);

  useEffect(() => {
    if (!active) return undefined;

    const idleLines = [
      "Oh? Welcome to my little corner!",
      "Have you explored the projects yet?",
      "Ahem! Do enjoy your visit.",
      "It's quite lovely to see you here!",
      "Psst... click me if you want to chat!",
    ];

    let index = 0;
    const timer = window.setInterval(() => {
      if (!isChatOpen) {
        index = (index + 1) % idleLines.length;
        setSpeech(idleLines[index]);
      }
    }, 18000);

    return () => window.clearInterval(timer);
  }, [active, isChatOpen]);

  const startNewConversation = async () => {
    if (!visitorId) return;
    setNotice("");
    setIsLoading(true);

    try {
      const conversation = await createConversation(visitorId);
      setConversationId(conversation.id);
      setMessages([]);
      setSpeech("A new conversation? How delightful!");
    } catch (error) {
      console.error(error);
      setNotice(error?.message || "Tidak dapat membuat percakapan baru.");
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    const content = draft.trim();
    if (!content || isSending || !conversationId || !visitorId) return;

    if (content.length > MAX_MESSAGE_LENGTH) {
      setNotice(`Pesan maksimal ${MAX_MESSAGE_LENGTH} karakter.`);
      return;
    }

    // Capture IDs before awaiting so this request always belongs to the
    // conversation that was active when the visitor pressed Send.
    const activeConversationId = conversationId;
    const activeVisitorId = visitorId;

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

    let userMessageSaved = false;

    try {
      // Save the visitor's message using their own authenticated session.
      // The INSERT RLS policy should permit role='user' only when owner_id
      // equals auth.uid().
      const { data: savedUserMessage, error: saveUserError } = await supabase
        .from("furina_messages")
        .insert({
          conversation_id: activeConversationId,
          owner_id: activeVisitorId,
          role: "user",
          content,
        })
        .select("id, role, content, created_at")
        .single();

      if (saveUserError) throw saveUserError;
      if (!savedUserMessage?.id) {
        throw new Error("Pesan berhasil dikirim tetapi ID pesan tidak diterima.");
      }

      userMessageSaved = true;

      setMessages((current) =>
        current.map((item) =>
          item.id === optimisticMessage.id ? savedUserMessage : item
        )
      );

      // Update the conversation title/time. This is supplementary; a failure
      // here should not prevent the AI from answering the saved message.
      const conversationUpdate = await supabase
        .from("furina_conversations")
        .update({
          ...(messages.length === 0 ? { title: content.slice(0, 48) } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq("id", activeConversationId)
        .eq("owner_id", activeVisitorId);

      if (conversationUpdate.error) {
        console.warn(
          "Furina conversation timestamp update:",
          conversationUpdate.error
        );
      }

      // The backend receives the exact saved user-message ID. It must verify
      // the user's session, conversation ownership, and message ownership,
      // then call the AI provider and save the assistant reply server-side.
      const { data, error: functionError } = await supabase.functions.invoke(
        CHAT_FUNCTION,
        {
          body: {
            conversation_id: activeConversationId,
            user_message_id: savedUserMessage.id,
            message: content,
          },
        }
      );

      if (functionError) {
        throw new Error(await getFunctionErrorMessage(functionError));
      }

      // The Edge Function saves the assistant message with its server-only
      // service key. The browser must NOT insert role='assistant' directly.
      const savedAssistantMessage = data?.message;

      if (
        !savedAssistantMessage?.id ||
        savedAssistantMessage.role !== "assistant" ||
        typeof savedAssistantMessage.content !== "string" ||
        !savedAssistantMessage.content.trim()
      ) {
        throw new Error(
          data?.error ||
            "Backend Furina belum mengembalikan pesan assistant yang tersimpan."
        );
      }

      setMessages((current) => {
        // Avoid duplicate rendering if a response is ever returned twice.
        if (current.some((item) => item.id === savedAssistantMessage.id)) {
          return current;
        }
        return [...current, savedAssistantMessage];
      });

      setSpeech("Hmph! I have something to say.");
    } catch (error) {
      console.error("Furina send message:", error);

      // Remove the optimistic bubble only when the user-message INSERT itself
      // failed. If the message was saved, keep it visible for the visitor.
      if (!userMessageSaved) {
        setMessages((current) =>
          current.filter((item) => item.id !== optimisticMessage.id)
        );
      }

      setNotice(
        userMessageSaved
          ? `Pesanmu sudah tersimpan, tetapi Furina belum bisa menjawab. ${
              error?.message || "Silakan coba lagi nanti."
            }`
          : error?.message || "Pesan gagal disimpan. Silakan coba lagi."
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleComposerKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const openChat = () => {
    setIsChatOpen(true);
    setSpeech("Oh? You wish to speak with me?");
  };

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
            transform: translate3d(-8px,8px,0) scale(.96); pointer-events: none;
            transition: opacity .28s ease,transform .35s cubic-bezier(.16,1,.3,1);
          }
          .furina2d-speech.visible { opacity: 1; transform: translate3d(0,0,0) scale(1); }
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
          .furina-chat-launcher:hover { background: #263F60; border-color: #C6A66B; transform: translateX(-50%) translateY(-3px); }
          .furina-chat-launcher-dot { width: 7px; height: 7px; border-radius: 50%; background: #7DD3A7; box-shadow: 0 0 10px rgba(125,211,167,.65); }
          .furina-chat-backdrop {
            position: fixed; inset: 0; z-index: 2147483000;
            background: transparent; backdrop-filter: none;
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
          .furina-chat-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: top center; }
          .furina-chat-header-copy { min-width: 0; flex: 1; }
          .furina-chat-title { margin: 0; font-size: 14px; font-weight: 700; color: #F3F2ED; }
          .furina-chat-status { margin-top: 3px; font-size: 10px; color: #A9C8DC; }
          .furina-chat-icon-button { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border: 1px solid rgba(169,200,220,.18); border-radius: 9px; background: rgba(255,255,255,.04); color: #DCE7EF; cursor: pointer; transition: .2s ease; }
          .furina-chat-icon-button:hover { border-color: #C6A66B; color: #C6A66B; background: rgba(198,166,107,.08); }
          .furina-chat-messages { display: flex; flex: 1; flex-direction: column; gap: 13px; overflow-y: auto; padding: 17px 14px; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: rgba(169,200,220,.25) transparent; }
          .furina-chat-message { display: flex; flex-direction: column; max-width: 88%; gap: 4px; }
          .furina-chat-message.user { align-self: flex-end; align-items: flex-end; }
          .furina-chat-message.assistant { align-self: flex-start; align-items: flex-start; }
          .furina-chat-bubble { padding: 10px 12px; border: 1px solid rgba(169,200,220,.13); border-radius: 14px 14px 14px 4px; background: #263F60; color: #E8E8E3; font-size: 12px; line-height: 1.65; white-space: pre-wrap; overflow-wrap: anywhere; }
          .furina-chat-message.user .furina-chat-bubble { border-color: rgba(198,166,107,.24); border-radius: 14px 14px 4px 14px; background: rgba(198,166,107,.15); }
          .furina-chat-time { padding: 0 4px; color: #8296AA; font-size: 9px; }
          .furina-chat-empty { display: flex; flex: 1; flex-direction: column; justify-content: center; align-items: center; gap: 9px; padding: 18px; text-align: center; color: #A9C8DC; }
          .furina-chat-empty strong { color: #E8E8E3; font-size: 13px; }
          .furina-chat-empty p { max-width: 260px; margin: 0; font-size: 11px; line-height: 1.6; }
          .furina-chat-notice { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 13px 9px; padding: 9px 11px; border: 1px solid rgba(230,170,110,.28); border-radius: 10px; background: rgba(130,74,35,.18); color: #F3C89D; font-size: 10px; line-height: 1.5; }
          .furina-chat-retry { flex: 0 0 auto; border: 1px solid rgba(243,200,157,.35); border-radius: 7px; padding: 5px 8px; background: transparent; color: #F3C89D; font-size: 10px; cursor: pointer; }
          .furina-chat-typing { display: inline-flex; gap: 4px; align-items: center; min-height: 17px; }
          .furina-chat-typing span { width: 5px; height: 5px; border-radius: 50%; background: #A9C8DC; animation: furinaTyping 1s infinite ease-in-out; }
          .furina-chat-typing span:nth-child(2) { animation-delay: .15s; }
          .furina-chat-typing span:nth-child(3) { animation-delay: .3s; }
          .furina-chat-composer { display: flex; align-items: flex-end; gap: 9px; padding: 12px; border-top: 1px solid rgba(169,200,220,.14); background: rgba(8,16,31,.55); }
          .furina-chat-input {
            display: block; flex: 1; min-width: 0; max-height: 110px; resize: none; pointer-events: auto;
            user-select: text; -webkit-user-select: text; caret-color: #C6A66B; padding: 11px 12px;
            border: 1px solid rgba(169,200,220,.22); border-radius: 12px; outline: none;
            background: rgba(38,63,96,.45); color: #E8E8E3; font: inherit; font-size: 12px; line-height: 1.5;
          }
          .furina-chat-input::placeholder { color: #8296AA; }
          .furina-chat-input:focus { border-color: rgba(198,166,107,.78); }
          .furina-chat-send { display: inline-flex; align-items: center; justify-content: center; width: 42px; height: 42px; flex: 0 0 auto; border: 1px solid #C6A66B; border-radius: 12px; background: #C6A66B; color: #101B32; cursor: pointer; transition: .2s ease; }
          .furina-chat-send:hover:not(:disabled) { background: #D6BB89; transform: translateY(-2px); }
          .furina-chat-send:disabled { opacity: .45; cursor: not-allowed; }
          .furina-chat-footer { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 0 13px 11px; background: rgba(8,16,31,.55); color: #8296AA; font-size: 9px; }
          @keyframes furina2dEnter { 0% { opacity: 0; transform: translate3d(115%,12px,0) scale(.92) rotate(5deg); } 72% { opacity: 1; transform: translate3d(-3%,-3px,0) scale(1.015) rotate(-1.5deg); } 100% { opacity: 1; transform: translate3d(0,0,0) scale(1) rotate(0); } }
          @keyframes furina2dIdle { 0%,100% { transform: translate3d(0,0,0) rotate(0); } 25% { transform: translate3d(0,-7px,0) rotate(-1deg); } 52% { transform: translate3d(0,-2px,0) rotate(.6deg); } 78% { transform: translate3d(0,-5px,0) rotate(-.5deg); } }
          @keyframes furinaChatEnter { from { opacity: 0; transform: translate3d(0,14px,0) scale(.97); } to { opacity: 1; transform: translate3d(0,0,0) scale(1); } }
          @keyframes furinaTyping { 0%,60%,100% { opacity: .35; transform: translateY(0); } 30% { opacity: 1; transform: translateY(-3px); } }
          @media (max-width: 640px) {
            .furina2d-stage { min-height: 330px; margin-top: -10px; }
            .furina2d-character-button { width: min(82%,320px); }
            .furina2d-speech { top: 1%; left: 1%; width: min(220px,68%); font-size: 12px; }
            .furina2d-caption { bottom: 1%; }
            .furina-chat-panel { right: 8px; bottom: 8px; width: calc(100vw - 16px); height: min(620px,calc(100dvh - 16px)); border-radius: 17px; }
          }
          @media (prefers-reduced-motion: reduce) {
            .furina2d-enter { animation: none !important; opacity: 1; transform: none; }
            .furina2d-character,.furina2d-ring,.furina2d-aura,.furina2d-speech,.furina-chat-panel { transition: none !important; animation: none !important; }
            .furina-chat-typing span { animation: none !important; opacity: .7; }
          }
        `}</style>

        <div className="furina2d-aura" aria-hidden="true" />
        <div className="furina2d-ring" aria-hidden="true" />
        <div className={`furina2d-speech ${active && !isChatOpen ? "visible" : ""}`} role="status">
          {speech}
        </div>

        <button
          type="button"
          className="furina2d-character-button"
          onClick={openChat}
          aria-label="Buka chat dengan Furina"
          title="Chat with Furina"
          disabled={!active}
        >
          <img src={FURINA_IMAGE} alt="Furina chibi companion" className={`furina2d-character ${active ? "furina2d-enter" : ""}`} draggable="false" loading="eager" fetchPriority="high" />
        </button>

        <button type="button" className="furina-chat-launcher" onClick={openChat} disabled={!active} aria-label="Chat with Furina">
          <span className="furina-chat-launcher-dot" />
          Chat with Furina
          <span aria-hidden="true">↗</span>
        </button>
      </div>

      {isChatOpen && typeof document !== "undefined" && createPortal(
        <>
          <button
            type="button"
            className="furina-chat-backdrop"
            aria-label="Tutup chat"
            onClick={() => setIsChatOpen(false)}
          />

          <section className="furina-chat-panel" role="dialog" aria-modal="true" aria-label="Furina AI Chat">
            <header className="furina-chat-header">
              <div className="furina-chat-avatar"><img src={FURINA_IMAGE} alt="" /></div>
              <div className="furina-chat-header-copy">
                <h2 className="furina-chat-title">Furina's Chat Room</h2>
                <div className="furina-chat-status">
                  {isSending
                    ? "Furina sedang mengetik..."
                    : isBootstrapping || isLoading
                      ? "Menyiapkan percakapan..."
                      : "A little conversation in Fontaine"}
                </div>
              </div>
              <button type="button" className="furina-chat-icon-button" onClick={startNewConversation} title="Percakapan baru" aria-label="Percakapan baru" disabled={isLoading || isSending || !visitorId}>↻</button>
              <button type="button" className="furina-chat-icon-button" onClick={() => setIsChatOpen(false)} title="Tutup chat" aria-label="Tutup chat">×</button>
            </header>

            <div className="furina-chat-messages" aria-live="polite">
              {isBootstrapping ? (
                <div className="furina-chat-empty">
                  <div className="furina-chat-typing"><span /><span /><span /></div>
                  <p>Menyiapkan ruang percakapan...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="furina-chat-empty">
                  <strong>{welcomeMessage.content}</strong>
                  <p>Ketik pesanmu di bawah untuk memulai percakapan.</p>
                </div>
              ) : (
                messages.map((message) => (
                  <div className={`furina-chat-message ${message.role}`} key={message.id}>
                    <div className="furina-chat-bubble">{message.content}</div>
                    <span className="furina-chat-time">{formatTime(message.created_at)}</span>
                  </div>
                ))
              )}
              {isSending && <div className="furina-chat-message assistant"><div className="furina-chat-bubble"><span className="furina-chat-typing"><span /><span /><span /></span></div></div>}
              <div ref={messagesEndRef} />
            </div>

            {notice && (
              <div className="furina-chat-notice" role="alert">
                <span>{notice}</span>
                {(!visitorId || !conversationId) && (
                  <button type="button" className="furina-chat-retry" onClick={retryBootstrap} disabled={isBootstrapping}>Coba lagi</button>
                )}
              </div>
            )}

            <form className="furina-chat-composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
              <textarea
                ref={textareaRef}
                className="furina-chat-input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder={isBootstrapping ? "Menyiapkan sesi... kamu tetap bisa mengetik" : "Ketik pesan untuk Furina..."}
                rows={1}
                maxLength={MAX_MESSAGE_LENGTH}
                disabled={isSending}
                aria-label="Pesan untuk Furina"
              />
              <button
                type="submit"
                className="furina-chat-send"
                disabled={!draft.trim() || isSending || isBootstrapping || !conversationId}
                aria-label="Kirim pesan"
                title={!conversationId ? "Menunggu sesi percakapan" : "Kirim pesan"}
              >➤</button>
            </form>
            <footer className="furina-chat-footer">
              <span>{draft.length}/{MAX_MESSAGE_LENGTH} karakter</span>
              <span>Enter untuk mengirim · Shift + Enter untuk baris baru</span>
            </footer>
          </section>
        </>,
        document.body
      )}
    </>
  );
}
