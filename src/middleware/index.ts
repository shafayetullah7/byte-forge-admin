import { createMiddleware } from "@solidjs/start/middleware";

// This application is an administrative console. Dynamic documents and
// server-function responses must never be stored by a shared HTTP cache.
// Static assets are served separately by Nitro.
export default createMiddleware({
  onRequest(event) {
    event.response.headers.set("Cache-Control", "private, no-store");
  },
});
