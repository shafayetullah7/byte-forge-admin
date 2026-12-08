# Admin cache revalidation

Solid Router v0.15 action completions normally revalidate active queries. Passing `[baseKey, id]` to `revalidate` does not construct a composite key: it means two separate prefixes. Use the query's `keyFor(id)` for a single resource and `key` for all list variants.

Article, campaign, review, product, payment method, subscription plan/coupon and shop subscription mutations now declare their revalidation once in the action response (`reload` for void actions, `json` for returned data). This preserves successful action results and avoids combining manual invalidation with default global action revalidation. Review report changes invalidate all review detail variants because their parent review ID is not supplied. No API failures are caught or converted to successful mutation results.

Reference: https://v1.solidjs.com/solid-router/reference/data-apis/revalidate and https://v1.solidjs.com/solid-router/concepts/actions

This is a scoped first pass; taxonomy and shop cache dependencies, route preloads, reactive props and browser navigation regression remain to be reviewed. The real browser request-count improvement has not been measured.
