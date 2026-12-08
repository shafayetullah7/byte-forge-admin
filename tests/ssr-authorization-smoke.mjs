import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { once } from "node:events";

let checks = 0;
const fixture = createServer((request, response) => {
  const isCheck = request.url === "/api/v1/admin/auth/check";
  if (isCheck) checks++;
  response.writeHead(401, { "Content-Type": "application/json" });
  response.end(JSON.stringify({ success: false, message: "Authentication required" }));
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
  console.log("Built server anonymous route redirects and no-store headers verified");
} finally {
  app.kill("SIGTERM");
  fixture.closeAllConnections();
  await new Promise(resolve => fixture.close(resolve));
}
