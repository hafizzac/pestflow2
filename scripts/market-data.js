export const CURRENCIES = ['USD', 'MYR', 'SGD'];
export const MARKETS = { global: 'USD', MY: 'MYR', SG: 'SGD' };
export function normalizeMarket(input = {}) {
  const market = Object.hasOwn(MARKETS, input.market) ? input.market : 'global';
  return {
    market,
    currency: CURRENCIES.includes(input.currency) ? input.currency : MARKETS[market],
    language: input.language === 'ms' ? 'ms' : 'en',
  };
}
export function pricingEndpoint(currency = 'USD') {
  if (!CURRENCIES.includes(currency)) throw new Error('Unsupported billing currency');
  return `https://api.pestflow.my/api/v1/subscription/tiers?currency=${currency}`;
}

export function marketFromCountry(country) {
  const code = typeof country === 'string' ? country.trim().toUpperCase() : '';
  return code === 'MY' || code === 'SG' ? code : 'global';
}
export function countryFromTrace(trace) {
  return typeof trace === 'string' ? trace.match(/^loc=([A-Z]{2})\r?$/m)?.[1] || null : null;
}
