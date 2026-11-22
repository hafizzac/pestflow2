import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeMarket, pricingEndpoint } from '../scripts/market-data.js';
import { normalizePricingPayload } from '../scripts/pricing-data.js';
test('global defaults to USD and English without geography assumptions',()=>assert.deepEqual(normalizeMarket(),{market:'global',currency:'USD',language:'en'}));
test('country, currency and language remain separate choices',()=>{
 assert.deepEqual(normalizeMarket({market:'SG',currency:'USD',language:'ms'}),{market:'SG',currency:'USD',language:'ms'});
 assert.deepEqual(normalizeMarket({market:'MY'}),{market:'MY',currency:'MYR',language:'en'});
});
test('unsupported currencies are not presented as billable',()=>{
 assert.equal(normalizeMarket({currency:'EUR'}).currency,'USD');assert.throws(()=>pricingEndpoint('EUR'));
 assert.equal(normalizeMarket({market:'__proto__'}).market,'global');
});
test('public pricing accepts requested currencies and rejects mismatched API replies',()=>{
 for(const currency of ['USD','MYR','SGD']){
  assert.equal(new URL(pricingEndpoint(currency)).searchParams.get('currency'),currency);
  assert.equal(normalizePricingPayload({success:true,data:{currency,tiers:[]}},currency).currency,currency);
 }
 assert.throws(()=>normalizePricingPayload({success:true,data:{currency:'MYR',tiers:[]}},'USD'));
});

test('country detection selects MYR/SGD and uses USD for other countries', async()=>{
 const { marketFromCountry,countryFromTrace,MARKETS }=await import('../scripts/market-data.js');
 for(const [country,currency] of [['MY','MYR'],['SG','SGD'],['US','USD'],['DE','USD'],[null,'USD']]) assert.equal(MARKETS[marketFromCountry(country)],currency);
 assert.equal(countryFromTrace('ip=not-stored\nloc=MY\ntls=TLSv1.3\n'),'MY');
 assert.equal(countryFromTrace('loc=SG\r\n'),'SG');
 assert.equal(countryFromTrace('<html>loc=MY</html>'),null);
});
