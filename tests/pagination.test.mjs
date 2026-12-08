import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizePaginated } from "../src/lib/api/pagination.ts";

test("backend pages metadata becomes UI pagination", () => {
  assert.deepEqual(normalizePaginated({ success: true, data: [{ id: "shop" }], meta: { total: 51, page: 2, limit: 20, pages: 3 } }), {
    data: [{ id: "shop" }], meta: { total: 51, page: 2, limit: 20, totalPages: 3, hasNext: true, hasPrevious: true },
  });
});
test("empty page and final page do not fabricate next pages", () => {
  assert.equal(normalizePaginated({ data: [], meta: { total: 0, page: 1, limit: 20, pages: 0 } }).meta.totalPages, 0);
  assert.equal(normalizePaginated({ data: [], meta: { total: 21, page: 2, limit: 20, totalPages: 2 } }).meta.hasNext, false);
});
test("malformed response does not silently become an empty list", () => {
  for (const value of [null, {data: [], meta: null}, {data: {}, meta: {}}, {data: [], meta: {total: 1, page: 1, limit: 0, pages: 1}}]) {
    assert.throws(() => normalizePaginated(value));
  }
});
