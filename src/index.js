// Worker API entry point for the hackathon skeleton.
//
// Routes under /api/* return JSON; everything else falls through to the static
// frontend served from ./public via the ASSETS binding (see wrangler.jsonc).
//
// The KV, DB, and BUCKET bindings are wired up in wrangler.jsonc and provisioned
// by the `hack-init` skill — they're available on `env` here once their IDs land.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        ok: true,
        service: "hack-app",
        time: new Date().toISOString(),
      });
    }

    if (url.pathname.startsWith("/api/")) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    // Non-API paths are served by the static assets binding.
    return env.ASSETS.fetch(request);
  },
};
