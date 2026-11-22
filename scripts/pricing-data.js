import { CURRENCIES } from "./market-data.js";
export const PRICING_ENDPOINT = "https://api.pestflow.my/api/v1/subscription/tiers";

export const normalizePricingPayload = (payload, expectedCurrency = "MYR") => {
  if (
    payload?.success !== true ||
    !payload.data ||
    !CURRENCIES.includes(payload.data.currency) ||
    payload.data.currency !== expectedCurrency ||
    !Array.isArray(payload.data.tiers)
  ) {
    throw new Error("Pricing response is not the live pricing API envelope");
  }

  return {
    currency: payload.data.currency,
    currencySymbol: payload.data.currency_symbol || ({ MYR: "RM", SGD: "S$", USD: "$" }[payload.data.currency]),
    tiers: payload.data.tiers,
  };
};

export const resolvePlanPrice = (tier, billing) => {
  const promo = tier?.promo;
  const promoAmount = promo?.[billing];
  const baseAmount = tier?.price?.[billing];

  if (Number.isFinite(promoAmount)) {
    return {
      amount: promoAmount,
      originalAmount: Number.isFinite(promo[`original_${billing}`])
        ? promo[`original_${billing}`]
        : baseAmount,
      promoPercent: Number.isFinite(promo.percent) ? promo.percent : null,
      promoLabel: promo.label || null,
    };
  }

  if (!Number.isFinite(baseAmount)) {
    throw new Error(`Missing ${billing} price for ${tier?.key || "plan"}`);
  }

  return {
    amount: baseAmount,
    originalAmount: null,
    promoPercent: null,
    promoLabel: null,
  };
};
