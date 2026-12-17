export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // API de sincronización en la nube con Cloudflare KV (CLICK_STREAM_DB)
    if (url.pathname === "/api/db") {
      const corsHeaders = {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
      };

      if (request.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
      }

      if (!env.CLICK_STREAM_DB) {
        return new Response(
          JSON.stringify({ error: "Falta vincular KV CLICK_STREAM_DB en Settings > Bindings" }),
          { status: 500, headers: corsHeaders }
        );
      }

      if (request.method === "GET") {
        const raw = await env.CLICK_STREAM_DB.get("MAIN_DB");
        if (!raw) {
          return new Response(JSON.stringify({ empty: true }), { status: 200, headers: corsHeaders });
        }
        return new Response(raw, { status: 200, headers: corsHeaders });
      }

      if (request.method === "POST") {
        const bodyText = await request.text();
        await env.CLICK_STREAM_DB.put("MAIN_DB", bodyText);
        return new Response(JSON.stringify({ ok: true }), { status: 200, headers: corsHeaders });
      }
    }

    // Servir los archivos estáticos (index.html, manifest.json, sw.js)
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Configura la carpeta de Assets en tu Cloudflare Worker.", { status: 404 });
  }
};
