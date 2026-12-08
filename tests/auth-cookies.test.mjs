import assert from "node:assert/strict";
import { test } from "node:test";
import { getCookieValue, mergeAdminCookies, isUnauthorized, canAttemptRefresh } from "../src/lib/api/auth-cookies.ts";

test("cookie matching is exact and preserves embedded equals", () => {
  assert.equal(getCookieValue("other-xsrf-token=bad; xsrf-token=good==; x=3", "xsrf-token"), "good==");
  assert.equal(getCookieValue("other-xsrf-token=bad", "xsrf-token"), undefined);
});
test("SSR retry receives refreshed access and CSRF cookies but preserves other cookies", () => {
  const merged = mergeAdminCookies("adminAccessToken=old; xsrf-token=old; extra=keep", ["adminAccessToken=new; HttpOnly; Path=/", "xsrf-token=next; Path=/", "extra=untrusted; Path=/"]);
  assert.equal(getCookieValue(merged, "adminAccessToken"), "new");
  assert.equal(getCookieValue(merged, "xsrf-token"), "next");
  assert.equal(getCookieValue(merged, "extra"), "keep");
});
test("expired or cleared auth cookies are not resent", () => {
  assert.equal(mergeAdminCookies("adminAccessToken=old; xsrf-token=old", ["adminAccessToken=; Path=/", "xsrf-token=old; Max-Age=0"]), "");
});
test("only 401 indicates rejected credentials", () => {
  assert.equal(isUnauthorized({status:401}), true);
  for (const status of [0,403,429,500,503]) assert.equal(isUnauthorized({status}), false);
  assert.equal(isUnauthorized({statusCode:401}), false);
});

test("anonymous session probes remain unauthorized rather than starting refresh", () => {
  assert.equal(canAttemptRefresh(401, true, false, undefined), false);
  assert.equal(canAttemptRefresh(401, true, false, ""), false);
  assert.equal(canAttemptRefresh(401, true, false, "csrf"), true);
  assert.equal(canAttemptRefresh(403, true, false, "csrf"), false);
  assert.equal(canAttemptRefresh(401, true, true, "csrf"), false);
  assert.equal(canAttemptRefresh(401, false, false, "csrf"), false);
});
