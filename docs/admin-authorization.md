# Admin route authorization

The backend's AdminAuthGuard is the security boundary for protected data and mutations. It validates token purpose and signature, checks session ownership and activity, and enforces CSRF for unsafe methods. An unavailable backend must not be interpreted as an anonymous session.

The protected frontend layout and its user menu share the same required-session query. Only a backend 401 redirects to /login. Session reads defer document streaming so a direct unauthenticated document request can be redirected before response headers are committed. Guest authentication pages retain the optional session check. The logout action invalidates the shared admin-session query prefix; successful login performs a full document navigation.

The SolidStart v1 middleware sets Cache-Control: private, no-store on dynamic requests. This is HTTP caching policy, not a replacement for backend authorization or a claim that router in-memory state has been cleared.

Verification: CI typecheck and build, existing authentication regressions, and direct document smoke testing against a local fixture. Live browser testing, cross-tab logout/cache isolation, endpoint-wide authorization matrix and infrastructure-specific reverse proxy policy remain separate gates.

The built-server fixture also exercises concurrent distinct admin identities and private tag-group responses, subsequent rejection of a formerly valid fixture session, and a 503 session-service outage. This does not establish browser in-memory cache isolation or execute a live logout.
