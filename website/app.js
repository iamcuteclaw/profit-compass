const money = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  minimumFractionDigits: 2,
});
const percent = new Intl.NumberFormat("zh-CN", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function nonNegative(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

export function calculateProfit(input) {
  const price = nonNegative(input.price);
  const productCost = nonNegative(input.productCost);
  const shipping = nonNegative(input.shipping);
  const packaging = nonNegative(input.packaging);
  const advertising = nonNegative(input.advertising);
  const other = nonNegative(input.other);
  const monthlyOrders = nonNegative(input.monthlyOrders);
  const platformRate = nonNegative(input.platformRate) / 100;
  const affiliateRate = nonNegative(input.affiliateRate) / 100;
  const taxRate = nonNegative(input.taxRate) / 100;
  const returnLossRate = nonNegative(input.returnLossRate) / 100;
  const deductionRate = platformRate + affiliateRate + taxRate + returnLossRate;
  const percentageCosts = price * deductionRate;
  const fixedCosts = productCost + shipping + packaging + advertising + other;
  const netProfit = price - percentageCosts - fixedCosts;
  const margin = price > 0 ? netProfit / price : 0;
  const fixedCostsWithoutAds = productCost + shipping + packaging + other;
  const denominator = 1 - deductionRate;
  const breakEvenPrice = denominator > 0 ? fixedCosts / denominator : null;
  const maxAdvertising = price * denominator - fixedCostsWithoutAds;
  const roas = advertising > 0 ? price / advertising : null;

  return {
    price,
    productCost,
    monthlyOrders,
    percentageCosts,
    fixedCosts,
    netProfit,
    margin,
    breakEvenPrice,
    maxAdvertising,
    roas,
    monthlyProfit: netProfit * monthlyOrders,
    monthlyRevenue: price * monthlyOrders,
    healthy: netProfit > 0 && margin >= 0.1,
    warning: denominator <= 0
      ? "比例扣费合计达到或超过 100%，无法计算保本售价。"
      : netProfit <= 0
        ? "当前成本超过预计收入，请提高售价或降低成本。"
        : margin < 0.1
          ? "当前为薄利，建议保留安全空间。"
          : "",
  };
}

function valueOf(id) {
  return document.getElementById(id).value;
}

function readInputs() {
  return {
    price: valueOf("price"),
    productCost: valueOf("product-cost"),
    shipping: valueOf("shipping"),
    packaging: valueOf("packaging"),
    advertising: valueOf("advertising"),
    other: valueOf("other"),
    platformRate: valueOf("platform-rate"),
    affiliateRate: valueOf("affiliate-rate"),
    taxRate: valueOf("tax-rate"),
    returnLossRate: valueOf("return-loss-rate"),
    monthlyOrders: valueOf("monthly-orders"),
  };
}

function setResult(id, text, tone = "") {
  const node = document.getElementById(id);
  node.textContent = text;
  node.dataset.tone = tone;
}

function render() {
  const input = readInputs();
  const result = calculateProfit(input);
  setResult("result-net-profit", money.format(result.netProfit), result.netProfit >= 0 ? "positive" : "negative");
  setResult("result-margin", percent.format(result.margin), result.margin >= 0.1 ? "positive" : result.margin > 0 ? "warning" : "negative");
  setResult("result-break-even", result.breakEvenPrice === null ? "不可计算" : money.format(result.breakEvenPrice));
  setResult("result-max-ad", money.format(result.maxAdvertising), result.maxAdvertising >= 0 ? "positive" : "negative");
  setResult("result-roas", result.roas === null ? "未投入广告" : `${result.roas.toFixed(2)}x`);
  setResult("result-monthly-profit", money.format(result.monthlyProfit), result.monthlyProfit >= 0 ? "positive" : "negative");
  setResult("result-monthly-revenue", money.format(result.monthlyRevenue));
  document.getElementById("result-warning").textContent = result.warning;
  document.getElementById("status-pill").textContent = result.netProfit < 0 ? "亏损" : result.margin < 0.1 ? "薄利" : "健康";
  document.getElementById("status-pill").dataset.tone = result.netProfit < 0 ? "negative" : result.margin < 0.1 ? "warning" : "positive";

  const total = Math.max(result.price, 0.01);
  const segments = [
    ["bar-net-profit", Math.max(0, result.netProfit) / total],
    ["bar-percentage", result.percentageCosts / total],
    ["bar-fixed", result.fixedCosts / total],
  ];
  for (const [id, ratio] of segments) {
    document.getElementById(id).style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
  }

  try {
    localStorage.setItem("profit-compass-inputs", JSON.stringify(input));
  } catch {
    // Local storage can be unavailable in strict browser modes.
  }
}

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem("profit-compass-inputs") || "{}");
    for (const [key, value] of Object.entries(saved)) {
      const input = document.querySelector(`[data-key="${key}"]`);
      if (input && value !== undefined) input.value = value;
    }
  } catch {
    // Ignore malformed or unavailable local storage.
  }
}

function exportCsv() {
  const input = readInputs();
  const result = calculateProfit(input);
  const rows = [
    ["指标", "数值"],
    ["实际成交价", result.price],
    ["比例扣费", result.percentageCosts],
    ["固定成本", result.fixedCosts],
    ["单件净利润", result.netProfit],
    ["净利率", result.margin],
    ["保本售价", result.breakEvenPrice ?? ""],
    ["最大广告成本", result.maxAdvertising],
    ["广告 ROAS", result.roas ?? ""],
    ["月度净利润", result.monthlyProfit],
    ["月度销售额", result.monthlyRevenue],
  ];
  const csv = "\uFEFF" + rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "profit-compass-result.csv";
  link.click();
  URL.revokeObjectURL(url);
}

async function copySummary() {
  const result = calculateProfit(readInputs());
  const text = [
    `单件净利润：${money.format(result.netProfit)}`,
    `净利率：${percent.format(result.margin)}`,
    `保本售价：${result.breakEvenPrice === null ? "不可计算" : money.format(result.breakEvenPrice)}`,
    `最大广告成本：${money.format(result.maxAdvertising)}`,
  ].join("\n");
  await navigator.clipboard.writeText(text);
  const button = document.getElementById("copy-result");
  const original = button.textContent;
  button.textContent = "已复制";
  setTimeout(() => { button.textContent = original; }, 1200);
}

function configureCheckout() {
  const checkout = window.PRODUCT_CONFIG?.checkoutUrl?.trim();
  const button = document.getElementById("checkout-button");
  if (checkout) {
    button.href = checkout;
    button.textContent = "购买批量工作簿 US$2.99";
    button.removeAttribute("aria-disabled");
  } else {
    button.href = "#purchase-note";
    button.setAttribute("aria-disabled", "true");
  }
}

if (typeof document !== "undefined") {
  restore();
  document.querySelectorAll("[data-key]").forEach((input) => input.addEventListener("input", render));
  document.getElementById("reset-form").addEventListener("click", () => {
    document.querySelectorAll("[data-key]").forEach((input) => { input.value = input.defaultValue; });
    localStorage.removeItem("profit-compass-inputs");
    render();
  });
  document.getElementById("export-csv").addEventListener("click", exportCsv);
  document.getElementById("copy-result").addEventListener("click", copySummary);
  document.getElementById("print-result").addEventListener("click", () => window.print());
  configureCheckout();
  render();
  if (new URLSearchParams(location.search).has("layout-debug")) {
    const rect = (selector) => { const r = document.querySelector(selector).getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width }; };
    document.documentElement.dataset.layout = JSON.stringify({ innerWidth, docScrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, header: rect(".site-header"), hero: rect(".hero-copy"), lede: rect(".lede"), action: rect(".header-action"), calculator: rect(".calculator-shell") });
  }
}
