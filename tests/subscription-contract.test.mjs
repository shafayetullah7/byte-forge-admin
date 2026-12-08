import assert from "node:assert/strict";
import { test } from "node:test";
import { validatePriceBdt } from "../src/routes/(protected)/subscription/plans/_components/plan-formatters.ts";
import { parseOptionalMaxRedemptions } from "../src/routes/(protected)/subscription/coupons/_components/coupon-formatters.ts";

test("subscription price respects the exact backend minor-unit ceiling", () => {
  for (const value of ["0", "1.01", "9999999999.99"]) assert.equal(validatePriceBdt(value), null);
  for (const value of ["10000000000", "-1", "0.001", "1e3"]) assert.notEqual(validatePriceBdt(value), null);
});
test("coupon cap respects PostgreSQL integer range and unlimited null", () => {
  assert.equal(parseOptionalMaxRedemptions(""), null);
  assert.equal(parseOptionalMaxRedemptions("2147483647"), 2147483647);
  for (const value of ["0", "-1", "1.2", "2147483648"]) assert.equal(parseOptionalMaxRedemptions(value), undefined);
});
