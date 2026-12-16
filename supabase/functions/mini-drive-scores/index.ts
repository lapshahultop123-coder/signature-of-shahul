import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const allowedOrigins = new Set([
  "https://signatureofshahul.vercel.app",
  "http://localhost:3000",
  "http://localhost:4173",
  "http://localhost:5173",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:4173",
  "http://127.0.0.1:5173"
]);
const previewOrigin = /^https:\/\/signature-of-shahul-[a-z0-9-]+\.vercel\.app$/i;
const isAllowedOrigin = (origin: string | null) => Boolean(origin && (allowedOrigins.has(origin) || previewOrigin.test(origin)));

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  if (!isAllowedOrigin(origin)) return json({ error: "Origin not allowed" }, 403);
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "Score service is not configured" }, 503, origin);

  let payload: { action?: string; run_id?: string; score?: number };
  try { payload = await request.json(); }
  catch { return json({ error: "Invalid request body" }, 400, origin); }

  const baseUrl = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1`;
  const headers = {
    apikey: serviceKey,
    authorization: `Bearer ${serviceKey}`,
    "content-type": "application/json",
    accept: "application/json"
  };

  try {
    if (payload.action === "get") {
      const response = await fetch(`${baseUrl}/game_high_scores?game_key=eq.mini_drive&select=high_score&limit=1`, { headers, cache: "no-store" });
      if (!response.ok) throw new Error(`Score lookup returned ${response.status}`);
      const rows = await response.json();
      const highScore = Number(rows?.[0]?.high_score || 0);
      if (!Number.isSafeInteger(highScore) || highScore < 0) throw new Error("Invalid stored score");
      return json({ high_score: highScore }, 200, origin);
    }

    if (payload.action === "start") {
      const expiredRuns = await fetch(`${baseUrl}/game_score_runs?expires_at=lt.${encodeURIComponent(new Date().toISOString())}`, {
        method: "DELETE",
        headers
      });
      if (!expiredRuns.ok) console.warn("Expired score tickets could not be cleaned up.");
      const response = await fetch(`${baseUrl}/game_score_runs?select=id`, {
        method: "POST",
        headers: { ...headers, prefer: "return=representation" },
        body: "{}"
      });
      if (!response.ok) throw new Error(`Score ticket creation returned ${response.status}`);
      const rows = await response.json();
      const runId = rows?.[0]?.id;
      if (typeof runId !== "string") throw new Error("Score ticket was not created");
      return json({ run_id: runId }, 200, origin);
    }

    if (payload.action === "submit") {
      if (typeof payload.run_id !== "string" || !Number.isSafeInteger(payload.score)) {
        return json({ error: "Invalid score submission" }, 400, origin);
      }
      const response = await fetch(`${baseUrl}/rpc/record_mini_drive_score`, {
        method: "POST",
        headers,
        body: JSON.stringify({ p_run_id: payload.run_id, p_score: payload.score })
      });
      if (!response.ok) {
        const details = await response.text();
        console.warn("Score submission rejected.", response.status, details.slice(0, 240));
        return json({ error: "Score submission was rejected" }, 422, origin);
      }
      const highScore = Number(await response.json());
      if (!Number.isSafeInteger(highScore) || highScore < 0) throw new Error("Invalid score response");
      return json({ high_score: highScore }, 200, origin);
    }

    return json({ error: "Unknown action" }, 400, origin);
  } catch (error) {
    console.error("Mini Drive score service failed.", error);
    return json({ error: "Score service is temporarily unavailable" }, 503, origin);
  }
});

function corsHeaders(origin: string | null) {
  return {
    "access-control-allow-origin": origin || "null",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "authorization, apikey, content-type, x-client-info",
    "access-control-max-age": "86400",
    "vary": "Origin"
  };
}

function json(body: Record<string, unknown>, status: number, origin: string | null = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}
