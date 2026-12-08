import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { once } from "node:events";

let checks = 0;
const identities = new Map([
  ["fixture-alpha", { id: "alpha-id", userName: "IsolatedAdminAlpha", firstName: "Alpha", lastName: "Fixture", avatar: null }],
  ["fixture-beta", { id: "beta-id", userName: "IsolatedAdminBeta", firstName: "Beta", lastName: "Fixture", avatar: null }],
]);
const revoked = new Set();
const fixture = createServer((request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const isCheck = pathname === "/api/v1/admin/auth/check";
  if (isCheck) checks++;
  const token = /(?:^|;\s*)adminAccessToken=([^;]+)/.exec(request.headers.cookie ?? "")?.[1];
  const identity = identities.get(token);
  const send = (status, body) => {
    response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    response.end(JSON.stringify(body));
  };
  if (token === "fixture-outage") return send(503, { success: false, message: "Session verification unavailable" });
  if (!identity || revoked.has(token)) return send(401, { success: false, message: "Authentication required" });
  if (isCheck) return send(200, { success: true, data: identity });
  if (pathname === "/api/v1/admin/tag-groups") return send(200, {
    success: true,
    data: [{ id: identity.id, name: identity.userName + "PrivateTagGroup", slug: identity.id, isActive: true, tagCount: 0, tags: [] }],
    meta: { page: 1, limit: 100, total: 1, pages: 1 },
  });
  return send(404, { success: false, message: "Unexpected fixture path" });
});
fixture.listen(33005, "127.0.0.1");
await once(fixture, "listening");
const app = spawn(process.execPath, [".output/server/index.mjs"], {
  env: { ...process.env, HOST: "127.0.0.1", PORT: "33050", NODE_ENV: "production" },
  stdio: "inherit",
});
const origin = "http://127.0.0.1:33050";
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (app.exitCode !== null) throw new Error("Built admin server exited");
    try {
      const response = await fetch(origin + "/health", { signal: AbortSignal.timeout(1000) });
      if (response.ok) { ready = true; break; }
    } catch {}
    await delay(500);
  }
  assert.ok(ready, "Built admin server must start");
  for (const path of ["/", "/tags"]) {
    const response = await fetch(origin + path, {
      redirect: "manual", signal: AbortSignal.timeout(10000),
      headers: { Accept: "text/html" },
    });
    assert.ok([302, 303, 307, 308].includes(response.status), path + " should redirect, got " + response.status);
    assert.equal(new URL(response.headers.get("location"), origin).pathname, "/login");
    assert.match(response.headers.get("cache-control") ?? "", /no-store/);
    await response.text();
  }
  assert.ok(checks > 0, "Route protection must verify the backend session");
  const login = await fetch(origin + "/login", { signal: AbortSignal.timeout(10000) });
  assert.equal(login.status, 200);
  assert.match(login.headers.get("cache-control") ?? "", /no-store/);
  assert.match(await login.text(), /Please enter your credentials/);
  const documentRequest = (path, token) => fetch(origin + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
    headers: { Accept: "text/html", Cookie: "adminAccessToken=" + token },
  });

  // Concurrent requests for different admins must never share a session query
  // or serialized protected page data.
  const [alpha, beta] = await Promise.all([
    documentRequest("/tags", "fixture-alpha"),
    documentRequest("/tags", "fixture-beta"),
  ]);
  for (const response of [alpha, beta]) {
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  }
  const [alphaHtml, betaHtml] = await Promise.all([alpha.text(), beta.text()]);
  assert.match(alphaHtml, /IsolatedAdminAlphaPrivateTagGroup/);
  assert.doesNotMatch(alphaHtml, /IsolatedAdminBeta/);
  assert.match(betaHtml, /IsolatedAdminBetaPrivateTagGroup/);
  assert.doesNotMatch(betaHtml, /IsolatedAdminAlpha/);

  // Once the fixture rejects a formerly valid session, a new document request
  // must not reuse its previous identity or cached private page.
  revoked.add("fixture-alpha");
  const ended = await documentRequest("/tags", "fixture-alpha");
  assert.ok([302, 303, 307, 308].includes(ended.status));
  assert.equal(new URL(ended.headers.get("location"), origin).pathname, "/login");
  assert.doesNotMatch(await ended.text(), /IsolatedAdminAlphaPrivateTagGroup/);

  const outage = await documentRequest("/tags", "fixture-outage");
  assert.ok(outage.status >= 500, "Unavailable session service must produce an error, got " + outage.status);
  assert.equal(outage.headers.get("location"), null);
  assert.match(outage.headers.get("cache-control") ?? "", /no-store/);
  const outageHtml = await outage.text();
  assert.doesNotMatch(outageHtml, /IsolatedAdmin(?:Alpha|Beta)PrivateTagGroup/);

  console.log("Built server anonymous redirects, no-store, concurrent account isolation, revoked sessions and outages verified");
} finally {
  app.kill("SIGTERM");
  fixture.closeAllConnections();
  await new Promise(resolve => fixture.close(resolve));
}
