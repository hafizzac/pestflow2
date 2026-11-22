import "./market.js";
import { pricingEndpoint } from "./market-data.js";
import {
  normalizePricingPayload,
  resolvePlanPrice,
} from "./pricing-data.js";

const current = () => window.PestFlowMarket?.get() || { currency: 'USD', language: 'en' };
const tr = (en, ms) => current().language === 'ms' ? ms : en;
const formatPrice = amount => `${current().currency} ` + new Intl.NumberFormat(current().language === 'ms' ? 'ms-MY' : 'en', {minimumFractionDigits: 0, maximumFractionDigits: 2}).format(amount);
const formatLimit = value => value === 'Unlimited' ? tr('Unlimited', 'Tanpa had') : new Intl.NumberFormat(current().language === 'ms' ? 'ms-MY' : 'en').format(value);

const pricingTranslations = {
  ms: {
    "PestFlow AI assistant": "Pembantu AI PestFlow",
    "Offline field sync": "Sinkronisasi lapangan offline",
    "Dispatch and route planner": "Perancang penghantaran dan laluan",
    "Live technician tracking": "Penjejakan juruteknik langsung",
    "LHDN e-invoicing": "e-Invois LHDN",
    "Multi-branch controls": "Kawalan berbilang cawangan",
    "WhatsApp alerts": "Makluman WhatsApp",
    "SMS alerts": "Makluman SMS",
    "Commission tracking": "Penjejakan komisen",
    "ROI and business analytics": "ROI dan analitik perniagaan",
    "White-label branding": "Penjenamaan white-label",
  },
};

const featureLabels = {
  pestflow_ai_chat: "PestFlow AI assistant",
  offline_sync: "Offline field sync",
  dispatch_planner: "Dispatch and route planner",
  live_tracking: "Live technician tracking",
  lhdn_einvoicing: "LHDN e-invoicing",
  multi_branch: "Multi-branch controls",
  whatsapp_alerts: "WhatsApp alerts",
  sms_alerts: "SMS alerts",
  commission_tracking: "Commission tracking",
  roi_analytics: "ROI and business analytics",
  white_label: "White-label branding",
};

const renderComparison = (root, tiers) => {
  const body = root.querySelector("[data-feature-comparison]");
  const locale = document.documentElement.dataset.locale || "en";
  const dictionary = pricingTranslations[locale] || {};
  if (!body || tiers.length !== 3) return;
  body.innerHTML = Object.entries(featureLabels)
    .map(
      ([key, label]) => `
        <tr>
          <th scope="row">${dictionary[label] || label}</th>
          ${tiers
            .map(
              (tier) =>
                `<td aria-label="${tier.features[key] ? "Included" : "Not included"}">${tier.features[key] ? '<span class="feature-yes">✓</span>' : '<span class="feature-no">—</span>'}</td>`,
            )
            .join("")}
        </tr>`,
    )
    .join("");
};

const renderPricing = (root, tiers, billing) => {
  const yearly = billing === "yearly";

  for (const tier of tiers) {
    const card = root.querySelector(`[data-plan="${tier.key}"]`);
    if (!card) continue;

    const price = card.querySelector("[data-plan-price]");
    const cadence = card.querySelector("[data-plan-cadence]");
    const savings = card.querySelector("[data-plan-savings]");
    const limits = card.querySelector("[data-plan-limits]");
    const resolved = resolvePlanPrice(tier, billing);

    if (price) price.textContent = formatPrice(resolved.amount);
    if (cadence) cadence.textContent = yearly ? tr("/ year", "/ tahun") : tr("/ month", "/ bulan");
    if (savings) {
      savings.textContent = resolved.promoPercent
        ? `${resolved.promoLabel || "Current offer"} · ${resolved.promoPercent}% off`
        : yearly
          ? `${tr("Save", "Jimat")} ${Math.round((1 - resolved.amount / resolvePlanPrice(tier, "monthly").amount / 12) * 100)}% ${tr("vs monthly", "berbanding bulanan")}`
          : tr("Billed monthly", "Dibilkan bulanan");
    }
    if (limits) {
      const branchCount = tier.limits.max_branches;
      const branchLabel = branchCount === 1 ? "branch" : "branches";
      limits.innerHTML = `
        <li>${formatLimit(tier.limits.max_technicians)} ${tr("technicians", "juruteknik")}</li>
        <li>${formatLimit(tier.limits.max_staff)} ${tr("office staff", "staf pejabat")}</li>
        <li>${formatLimit(branchCount)} ${tr(branchLabel,"cawangan")}</li>
        <li>${formatLimit(tier.limits.max_orders_pm)} ${tr("jobs / month", "kerja / bulan")}</li>
      `;
    }
  }
};

const renderPreview = (root, tiers) => {
  for (const tier of tiers) {
    const card = root.querySelector(`[data-preview-plan="${tier.key}"]`);
    if (!card) continue;
    const resolved = resolvePlanPrice(tier, "monthly");
    const price = card.querySelector("[data-preview-price]");
    const limits = card.querySelector("[data-preview-limits]");
    if (price) price.textContent = formatPrice(resolved.amount);
    if (limits) {
      const techs = formatLimit(tier.limits.max_technicians);
      const branches = formatLimit(tier.limits.max_branches);
      limits.textContent = `${techs} ${tr("technicians", "juruteknik")} · ${branches} ${tr(tier.limits.max_branches === 1 ? "branch" : "branches", "cawangan")}`;
    }
  }
};

const pricingRoot = document.querySelector("[data-live-pricing]");
const previewRoot = document.querySelector("[data-pricing-preview]");
let tiers = [];
let billing = "monthly";

const statusText = () => tr(`Current ${current().currency} pricing loaded from PestFlow plan settings.`, `Harga ${current().currency} semasa dimuatkan daripada tetapan pelan PestFlow.`);

if (pricingRoot instanceof HTMLElement || previewRoot instanceof HTMLElement) {
  const billingButtons = pricingRoot
    ? [...pricingRoot.querySelectorAll("[data-billing]")].filter(
        (node) => node instanceof HTMLButtonElement,
      )
    : [];

  const setBilling = (nextBilling) => {
    billing = nextBilling;
    billingButtons.forEach((button) => {
      const active = button.dataset.billing === billing;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("active", active);
    });
    for (const link of pricingRoot?.querySelectorAll("[data-buy-plan]") || []) {
      if (!(link instanceof HTMLAnchorElement)) continue;
      const url = new URL(link.href);
      url.searchParams.set("billing", billing);
      link.href = url.href;
    }
    if (pricingRoot) renderPricing(pricingRoot, tiers, billing);
  };

  billingButtons.forEach((button) =>
    button.addEventListener("click", () => setBilling(button.dataset.billing)),
  );

  const render = () => {
    if (pricingRoot) { renderPricing(pricingRoot, tiers, billing); renderComparison(document, tiers); }
    if (previewRoot) renderPreview(previewRoot, tiers);
  };
  let requestVersion = 0;
  let ready = false;
  const statuses = message => document.querySelectorAll('[data-pricing-status], [data-preview-status]').forEach(el => el.textContent = message);
  const lock = busy => {
    for (const root of [pricingRoot, previewRoot]) if (root) root.setAttribute('aria-busy', String(busy));
    for (const link of document.querySelectorAll('[data-buy-plan]')) link.setAttribute('aria-disabled', String(busy || !ready));
  };
  document.addEventListener('click', event => {
    if (event.target.closest('[data-buy-plan]') && !ready) event.preventDefault();
  }, true);
  const load = async () => {
    const version = ++requestVersion;
    ready = false; tiers = []; lock(true);
    document.querySelectorAll('[data-plan-price], [data-preview-price]').forEach(el => el.textContent = '—');
    statuses(tr('Loading current prices…', 'Memuatkan harga semasa…'));
    await window.PestFlowMarket?.ready;
    if (version !== requestVersion) return;
    const currency = current().currency;
    statuses(tr(`Loading current ${currency} prices…`, `Memuatkan harga ${currency} semasa…`));
    try {
      const response = await fetch(pricingEndpoint(currency), { headers: { Accept: 'application/json' }, mode: 'cors' });
      if (!response.ok) throw new Error('Pricing request failed');
      const pricing = normalizePricingPayload(await response.json(), currency);
      if (version !== requestVersion) return;
      if (pricing.tiers.length !== 3 || !['starter','professional','enterprise'].every(key => pricing.tiers.some(tier => tier.key === key))) throw new Error('Invalid plan list');
      for (const tier of pricing.tiers) for (const cycle of ['monthly','yearly']) resolvePlanPrice(tier, cycle);
      tiers = pricing.tiers; ready = true;
      for (const root of [pricingRoot,previewRoot]) root?.classList.remove('pricing-unavailable');
      render(); setBilling(billing); statuses(statusText());
    } catch {
      if (version !== requestVersion) return;
      statuses(tr('Current prices are unavailable. Please retry or contact sales before buying.', 'Harga semasa tidak tersedia. Cuba semula atau hubungi jualan sebelum membeli.'));
      for (const root of [pricingRoot,previewRoot]) root?.classList.add('pricing-unavailable');
    } finally { if (version === requestVersion) lock(false); }
  };
  addEventListener('pestflow:locale', () => { if (ready) { render(); statuses(statusText()); } });
  addEventListener('pestflow:market', load);
  Promise.resolve(window.PestFlowMarket?.ready).then(load);
}
