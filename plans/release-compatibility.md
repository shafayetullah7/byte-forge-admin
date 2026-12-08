# Byte Forge admin — R1 compatibility

Initial review of dev 9b69bd2. The backend provides local admin credentials via HttpOnly cookies, login response data { admin }, a direct admin profile for check, and a CSRF-protected refresh endpoint. It still supports implicit access refresh in guards and reusable admin refresh tokens; do not assume Aponika issuer rotation is implemented in this separate admin system.

This batch isolates refresh per SSR request/credential snapshot, coalesces browser refresh and coordinates same-origin tabs, supplies cookie and CSRF headers, forwards Set-Cookie through a server-only helper, merges refreshed credentials for SSR retry, and rejects late explicit refresh if cookies cannot be forwarded. Distinguish 401 from unavailable; never return fabricated success. Logout only redirects after success or explicit 401; other failures show a retry message. Match the login response type, and exercise regression tests in dev CI.

Remaining: verify full CI and real browser login/refresh/logout, inspect backend implicit refresh outage classification, review every admin endpoint and pagination/validation types against backend contracts, verify role/permission assumptions and protected-route rendering. Browser behavior and other application contracts are not verified by these unit tests. No dependency upgrades, production operations or main merges.
