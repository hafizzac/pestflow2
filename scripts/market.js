import { normalizeMarket, MARKETS, CURRENCIES, marketFromCountry, countryFromTrace } from './market-data.js';
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key,value) => { try { localStorage.setItem(key,value); } catch { /* The current session still works when storage is blocked. */ } };
const query = new URLSearchParams(location.search);
let manualSelection = CURRENCIES.includes(query.get('currency')) || Object.hasOwn(MARKETS, query.get('market')) || CURRENCIES.includes(read('pestflow-currency')) || Object.hasOwn(MARKETS, read('pestflow-market'));
let state = normalizeMarket({market:query.get('market') || read('pestflow-market'), currency:query.get('currency') || read('pestflow-currency'), language:query.get('lang') || read('pestflow-locale')});
const label = (en,ms) => state.language === 'ms' ? ms : en;
const syncLinks = () => {
 for(const a of document.querySelectorAll('a[href]')) {
  const url=new URL(a.href,location.href);
  if(url.hostname!=='app.pestflow.my' || !['/register','/register/'].includes(url.pathname)) continue;
  url.searchParams.set('currency',state.currency);url.searchParams.set('lang',state.language);url.searchParams.set('market',state.market);a.href=url.href;
 }
};
const sync = () => {
 document.querySelectorAll('[data-market-select]').forEach(e=>e.value=manualSelection ? state.market : 'auto');
 document.querySelectorAll('[data-currency-select]').forEach(e=>e.value=state.currency);
 document.querySelectorAll('[data-market-language]').forEach(e=>e.value=state.language);
 document.querySelectorAll('[data-market-summary]').forEach(e=>e.textContent=label(`Prices in ${state.currency}. Change currency independently of language.`,`Harga dalam ${state.currency}. Mata wang boleh ditukar berasingan daripada bahasa.`));
 syncLinks();
};
const setState = patch => {
 state=normalizeMarket({...state,...patch});
 if (patch.market || patch.currency) { manualSelection=true; write('pestflow-market',state.market);write('pestflow-currency',state.currency); }
 write('pestflow-locale',state.language);
 sync();dispatchEvent(new CustomEvent('pestflow:market',{detail:{...state}}));
};
const footer=document.querySelector('.footer-bottom') || document.querySelector('footer');
const controls=document.createElement('div');controls.className='market-preferences';
controls.innerHTML=`<label><span>Market / Pasaran</span><select data-market-select aria-label="Market"><option value="auto">Auto · By location / Ikut lokasi</option><option value="global">International</option><option value="MY">Malaysia</option><option value="SG">Singapore</option></select></label><label><span>Currency / Mata wang</span><select data-currency-select aria-label="Currency"><option value="USD">USD · US$</option><option value="MYR">MYR · RM</option><option value="SGD">SGD · S$</option></select></label><label><span>Language / Bahasa</span><select data-market-language aria-label="Website language"><option value="en">English</option><option value="ms">Bahasa Melayu</option></select></label><small data-market-summary></small>`;
footer?.before(controls);
for(const root of document.querySelectorAll('[data-live-pricing], [data-pricing-preview]')) {
 const copy=controls.cloneNode(true);copy.classList.add('pricing-market-preferences');root.prepend(copy);
}
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.matches('[data-market-select]')) {
  if (t.value === 'auto') {
   try {localStorage.removeItem('pestflow-market');localStorage.removeItem('pestflow-currency');} catch {}
   manualSelection=false;state=normalizeMarket({language:state.language});
   window.PestFlowMarket.ready=detectVisitorMarket();sync();dispatchEvent(new CustomEvent('pestflow:market',{detail:{...state}}));
  } else setState({market:t.value,currency:MARKETS[t.value]});
 }
 if(t.matches('[data-currency-select]'))setState({currency:t.value});
 if(t.matches('[data-market-language]')) {setState({language:t.value});window.PestFlowPreferences?.setLocale(state.language);}
});
addEventListener('pestflow:locale',e=>{state={...state,language:e.detail.locale};write('pestflow-locale',state.language);sync();});
const detectVisitorMarket = async () => {
 if (manualSelection) return;
 const controller = new AbortController();
 const timeout = setTimeout(() => controller.abort(), 1800);
 try {
  // Cloudflare's first-party endpoint reports the requesting visitor's country.
  // Only the country code is read; no GPS permission or IP record is collected.
  const response = await fetch('/cdn-cgi/trace', {cache:'no-store', credentials:'omit', signal:controller.signal});
  if (!response.ok) return;
  const country=countryFromTrace(await response.text());
  if (manualSelection) return; // A choice made while detection was pending wins.
  const market=marketFromCountry(country);
  state={...state,market,currency:MARKETS[market]};
  sync();
 } catch { /* Unknown location uses USD. A manual selection is always available. */ }
 finally {clearTimeout(timeout);}
};
window.PestFlowMarket={get:()=>({...state}),ready:detectVisitorMarket()};
window.PestFlowPreferences?.setLocale(state.language);
sync();
