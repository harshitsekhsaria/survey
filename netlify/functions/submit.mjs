import { getStore } from "@netlify/blobs";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: CORS });
  }

  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || !body.answers || typeof body.answers !== "object") {
      return new Response(JSON.stringify({ error: "Invalid survey payload" }), { status: 400, headers: CORS });
    }

    const id = String(body.id || crypto.randomUUID()).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
    const record = {
      id,
      submittedAt: body.submittedAt || new Date().toISOString(),
      durationSec: Number(body.durationSec) || 0,
      xp: Number(body.xp) || 0,
      result: String(body.result || "pink"),
      resultLabel: String(body.resultLabel || ""),
      contact: String(body.contact || "").slice(0, 160),
      answeredCount: Object.keys(body.answers).length,
      answers: body.answers
    };

    const store = getStore("monster-mission-responses");
    await store.setJSON(id, record);

    return new Response(JSON.stringify({ ok: true, id }), { status: 200, headers: CORS });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Failed to store response", details: String(err) }), { status: 500, headers: CORS });
  }
};
