// Bible Championship — AI proxy for QuizMaster question generation.
// Runs server-side so no API key is ever exposed in the browser.
// Netlify injects ANTHROPIC_API_KEY / ANTHROPIC_BASE_URL at runtime.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (status, body) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json(405, { error: { message: "POST only" } });

  try {
    const payload = await req.json().catch(() => ({}));
    payload.model = payload.model || "claude-sonnet-4-6";
    payload.max_tokens = Math.min(payload.max_tokens || 1000, 4000);

    const base = (process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com").replace(/\/+$/, "");
    const res = await fetch(`${base}/v1/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(payload),
    });
    return json(res.status, await res.text());
  } catch (e) {
    return json(500, { error: { message: String((e && e.message) || e) } });
  }
};
