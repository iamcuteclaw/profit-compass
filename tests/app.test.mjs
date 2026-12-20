import test from "node:test";
import assert from "node:assert/strict";
import { calculateProfit } from "../website/app.js";

test("calculates profit, margin, break-even price, and monthly result", () => {
  const result = calculateProfit({
    price: 100,
    productCost: 30,
    shipping: 10,
    packaging: 5,
    advertising: 15,
    other: 5,
    platformRate: 5,
    affiliateRate: 0,
    taxRate: 1,
    returnLossRate: 4,
    monthlyOrders: 20,
  });
  assert.equal(result.percentageCosts, 10);
  assert.equal(result.fixedCosts, 65);
  assert.equal(result.netProfit, 25);
  assert.equal(result.margin, 0.25);
  assert.ok(Math.abs(result.breakEvenPrice - (65 / 0.9)) < 1e-9);
  assert.equal(result.maxAdvertising, 40);
  assert.equal(result.monthlyProfit, 500);
});

test("rejects a zero denominator for break-even pricing", () => {
  const result = calculateProfit({
    price: 100,
    productCost: 30,
    shipping: 10,
    packaging: 5,
    advertising: 0,
    other: 5,
    platformRate: 60,
    affiliateRate: 20,
    taxRate: 10,
    returnLossRate: 10,
    monthlyOrders: 1,
  });
  assert.equal(result.breakEvenPrice, null);
  assert.match(result.warning, /100%/);
});

test("treats missing and negative values as zero", () => {
  const result = calculateProfit({ price: -10, productCost: "", monthlyOrders: -2 });
  assert.equal(result.price, 0);
  assert.equal(result.productCost, 0);
  assert.equal(result.monthlyOrders, 0);
  assert.equal(result.netProfit, 0);
});
