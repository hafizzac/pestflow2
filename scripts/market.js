import { normalizeMarket, MARKETS, CURRENCIES, marketFromCountry, countryFromTrace } from './market-data.js';
// Market and currency follow the visitor's country automatically. There is no visible picker:
// an explicit ?market= / ?currency= link (e.g. a campaign) is the only override.
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key,value) => { try { localStorage.setItem(key,value); } catch { /* The current session still works when storage is blocked. */ } };
// Choices saved by the removed footer picker must not pin visitors to a stale market.
try { localStorage.removeItem('pestflow-market'); localStorage.removeItem('pestflow-currency'); } catch { /* storage blocked */ }
const query = new URLSearchParams(location.search);
const explicitOverride = CURRENCIES.includes(query.get('currency')) || Object.hasOwn(MARKETS, query.get('market'));
let state = normalizeMarket({market:query.get('market'), currency:query.get('currency'), language:query.get('lang') || read('pestflow-locale')});
const syncLinks = () => {
 for(const a of document.querySelectorAll('a[href]')) {
  const url=new URL(a.href,location.href);
  if(url.hostname!=='app.pestflow.my' || !['/register','/register/'].includes(url.pathname)) continue;
  url.searchParams.set('currency',state.currency);url.searchParams.set('lang',state.language);url.searchParams.set('market',state.market);a.href=url.href;
 }
};
addEventListener('pestflow:locale',e=>{state={...state,language:e.detail.locale};write('pestflow-locale',state.language);syncLinks();});
const detectVisitorMarket = async () => {
 if (explicitOverride) return;
 const controller = new AbortController();
 const timeout = setTimeout(() => controller.abort(), 1800);
 try {
  // Cloudflare's first-party endpoint reports the requesting visitor's country.
  // Only the country code is read; no GPS permission or IP record is collected.
  const response = await fetch('/cdn-cgi/trace', {cache:'no-store', credentials:'omit', signal:controller.signal});
  if (!response.ok) return;
  const market=marketFromCountry(countryFromTrace(await response.text()));
  state={...state,market,currency:MARKETS[market]};
  syncLinks();
 } catch { /* Unknown location uses the international market (USD). */ }
 finally {clearTimeout(timeout);}
};
// Pricing waits on `ready` before loading prices for the detected currency.
window.PestFlowMarket={get:()=>({...state}),ready:detectVisitorMarket()};
window.PestFlowPreferences?.setLocale(state.language);
syncLinks();
