import { getStore } from "@netlify/blobs";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-password",
  "Access-Control-Allow-Methods": "GET, DELETE, OPTIONS",
  "Content-Type": "application/json"
};

function isAuthorized(req) {
  const expected = (typeof Netlify !== "undefined" && Netlify.env?.get("ADMIN_PASSWORD"))
    || process.env.ADMIN_PASSWORD
    || "tinyterrors2026";
  const provided = req.headers.get("x-admin-password") || "";
  return provided === expected;
}

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS });
  }
  if (!isAuthorized(req)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: CORS });
  }

  const store = getStore("monster-mission-responses");

  if (req.method === "GET") {
    try {
      const { blobs } = await store.list();
      const records = await Promise.all(
        blobs.map(async (b) => {
          try {
            return await store.get(b.key, { type: "json" });
          } catch {
            return null;
          }
        })
      );
      const responses = records
        .filter(Boolean)
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

      return new Response(JSON.stringify({ count: responses.length, responses }), { status: 200, headers: CORS });
    } catch (err) {
      return new Response(JSON.stringify({ error: "Failed to load responses", details: String(err) }), { status: 500, headers: CORS });
    }
  }

  if (req.method === "DELETE") {
    try {
      const url = new URL(req.url);
      const id = url.searchParams.get("id");
      if (!id) {
        return new Response(JSON.stringify({ error: "Missing id parameter" }), { status: 400, headers: CORS });
      }
      await store.delete(id);
      return new Response(JSON.stringify({ ok: true, deleted: id }), { status: 200, headers: CORS });
    } catch (err) {
      return new Response(JSON.stringify({ error: "Failed to delete response", details: String(err) }), { status: 500, headers: CORS });
    }
  }

  return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: CORS });
};
