import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
  });
}

function getProjectKey(mapVariable: string, legacyVariable: string): string {
  const mapped = Deno.env.get(mapVariable);
  if (mapped) {
    let keys: Record<string, unknown>;
    try {
      keys = JSON.parse(mapped) as Record<string, unknown>;
    } catch {
      throw new Error(`Format environment ${mapVariable} tidak valid.`);
    }
    const key = keys.default;
    if (typeof key === "string" && key.length > 0) return key;
    throw new Error(`Key default pada ${mapVariable} tidak ditemukan.`);
  }
  const legacy = Deno.env.get(legacyVariable);
  if (legacy) return legacy;
  throw new Error(`Environment ${mapVariable} belum tersedia.`);
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Sesi admin tidak ditemukan." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const adminIds = (Deno.env.get("FURINA_ADMIN_USER_IDS") ?? "")
      .split(",").map((id) => id.trim()).filter(Boolean);

    if (!supabaseUrl) throw new Error("SUPABASE_URL belum tersedia.");
    if (adminIds.length === 0) {
      throw new Error("Secret FURINA_ADMIN_USER_IDS belum dikonfigurasi.");
    }

    const publishableKey = getProjectKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
    const secretKey = getProjectKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
    const token = authorization.slice("Bearer ".length);

    const userClient = createClient(supabaseUrl, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { Authorization: authorization } },
    });

    const { data: { user }, error: authError } = await userClient.auth.getUser(token);
    if (authError || !user) return jsonResponse({ error: "Sesi tidak valid." }, 401);

    // Server-side allowlist: never trust a frontend-only admin check.
    if (!adminIds.includes(user.id)) {
      return jsonResponse({ error: "Akses ditolak. Akun ini bukan administrator." }, 403);
    }

    let payload: Record<string, unknown>;
    try {
      const parsed: unknown = await req.json();
      if (!parsed || typeof parsed !== "object") {
        return jsonResponse({ error: "Request tidak valid." }, 400);
      }
      payload = parsed as Record<string, unknown>;
    } catch {
      return jsonResponse({ error: "Format JSON tidak valid." }, 400);
    }

    const action = payload.action;
    const adminClient = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    if (action === "list") {
      const [conversationResult, messageCountResult] = await Promise.all([
        adminClient.from("furina_conversations")
          .select("id, owner_id, title, created_at, updated_at")
          .order("updated_at", { ascending: false })
          .limit(200),
        adminClient.from("furina_messages").select("id", { count: "exact", head: true }),
      ]);

      if (conversationResult.error) throw conversationResult.error;
      if (messageCountResult.error) throw messageCountResult.error;

      const { count: conversationCount, error: conversationCountError } = await adminClient
        .from("furina_conversations").select("id", { count: "exact", head: true });
      if (conversationCountError) throw conversationCountError;

      return jsonResponse({
        conversations: conversationResult.data ?? [],
        totalConversations: conversationCount ?? 0,
        totalMessages: messageCountResult.count ?? 0,
        returnedConversations: conversationResult.data?.length ?? 0,
        limit: 200,
      });
    }

    if (action === "messages") {
      const conversationId = payload.conversation_id;
      if (typeof conversationId !== "string" || !uuidPattern.test(conversationId)) {
        return jsonResponse({ error: "ID percakapan tidak valid." }, 400);
      }

      const { data: conversation, error: conversationError } = await adminClient
        .from("furina_conversations").select("id").eq("id", conversationId).maybeSingle();
      if (conversationError) throw conversationError;
      if (!conversation) return jsonResponse({ error: "Percakapan tidak ditemukan." }, 404);

      const { data, error } = await adminClient.from("furina_messages")
        .select("id, conversation_id, owner_id, role, content, model_id, created_at")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })
        .limit(500);
      if (error) throw error;

      return jsonResponse({ messages: data ?? [], limit: 500 });
    }

    if (action === "delete") {
      const conversationId = payload.conversation_id;
      if (typeof conversationId !== "string" || !uuidPattern.test(conversationId)) {
        return jsonResponse({ error: "ID percakapan tidak valid." }, 400);
      }

      const { data: deleted, error } = await adminClient.rpc(
        "admin_delete_furina_conversation",
        { p_conversation_id: conversationId },
      );
      if (error) {
        console.error("Delete conversation RPC failed:", error);
        throw new Error("Gagal menghapus percakapan. Periksa fungsi database admin_delete_furina_conversation.");
      }
      if (!deleted) return jsonResponse({ error: "Percakapan tidak ditemukan atau sudah dihapus." }, 404);

      return jsonResponse({ success: true, deleted: true });
    }

    return jsonResponse({ error: "Action tidak dikenal." }, 400);
  } catch (error) {
    console.error("Furina admin function error:", error);
    return jsonResponse({
      error: error instanceof Error ? error.message : "Terjadi kesalahan pada server admin.",
    }, 500);
  }
});
