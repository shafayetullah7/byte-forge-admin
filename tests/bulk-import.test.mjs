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
const { parseCategoryImportJson } =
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
