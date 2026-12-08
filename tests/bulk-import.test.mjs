import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// Node's built-in test runner does not read the bundler's tsconfig aliases.
// Resolve the single runtime alias used by the schema under test.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "~/lib/utils/slugify") {
      return nextResolve(new URL("../src/lib/utils/slugify.ts", import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
});
const { parseTagImportJson, buildPreviewRows, buildImportPayload } =
  await import("../src/components/taxonomy/bulk-import/tag-import.schema.ts");
hooks.deregister();
const { parseCategoryImportJson, buildPreviewRows: buildCategoryPreview } =
  await import("../src/components/taxonomy/bulk-import/category-import.schema.ts");

const translations = { en: { name: "Size" }, bn: { name: "Size BN" } };

test("tag JSON yields a group array accepted by preview and submission", () => {
  const groups = [{ slug: "size", translations, tags: [{ slug: "small", translations }] }];
  const parsed = parseTagImportJson(JSON.stringify({ groups }));
  assert.equal(parsed.parseError, undefined);
  assert.deepEqual(parsed.payload, groups);
  assert.equal(buildPreviewRows(parsed.payload)[0].tags[0].status, "ready");
  assert.deepEqual(buildImportPayload(parsed.payload, { dryRun: true, onDuplicate: "skip" }), {
    groups, options: { dryRun: true, onDuplicate: "skip" },
  });
});

test("tag groups default missing tags to an empty array", () => {
  assert.deepEqual(parseTagImportJson(JSON.stringify({ groups: [{ slug: "size", translations }] })).payload,
    [{ slug: "size", translations, tags: [] }]);
});

test("category and tag translation requirements remain distinct", () => {
  const enOnly = { en: { name: "Size" } };
  assert.ok(parseCategoryImportJson(JSON.stringify({ items: [{ slug: "size", translations: enOnly }] })).payload);
  assert.ok(parseTagImportJson(JSON.stringify({ groups: [{ slug: "size", translations: enOnly }] })).parseError);
  assert.ok(parseTagImportJson('{"groups":[]}').parseError);
  assert.ok(parseTagImportJson('not-json').parseError);
});

test("category preview detects circular parent chains without recursing forever", () => {
  const rows = buildCategoryPreview([
    { slug: "a", parentSlug: "b", translations },
    { slug: "b", parentSlug: "a", translations },
    { slug: "child", parentSlug: "a", translations },
    { slug: "self", parentSlug: "self", translations },
    { slug: "valid", translations },
  ]);
  for (const row of rows.slice(0, 4)) {
    assert.equal(row.status, "error");
    assert.match(row.message, /Circular/);
  }
  assert.equal(rows[4].status, "ready");
});
test("nested categories preserve parent relationships and detect depth overflow", () => {
  const rows = buildCategoryPreview([{ slug: "a", translations, children: [
    { slug: "b", translations, children: [{ slug: "c", translations, children: [{ slug: "d", translations }] }] },
  ] }]);
  assert.deepEqual(rows.map(row => row.depth), [0, 1, 2, 3]);
  assert.equal(rows[3].status, "error");
});
