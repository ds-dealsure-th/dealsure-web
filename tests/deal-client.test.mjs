import test from 'node:test';
import assert from 'node:assert/strict';
import {newCredentials,sellerLink,readInvitation,dealRequest} from '../lib/deal-client.mjs';
test('role credentials are distinct',()=>{const c=newCredentials();assert.match(c.buyerToken,/^[a-f0-9]{64}$/);assert.match(c.sellerToken,/^[a-f0-9]{64}$/);assert.notEqual(c.buyerToken,c.sellerToken);});
test('seller invitation excludes buyer credential',()=>{const c=newCredentials();const link=sellerLink('https://example.com/',c);assert.ok(!link.includes(c.buyerToken));assert.deepEqual(readInvitation(link),{id:c.id,token:c.sellerToken});assert.equal(new URL(link).search,'');});
test('invalid invitation rejected',()=>assert.equal(readInvitation('https://example.com/#deal=DS-invalid&token=bad'),null));
test('transport rejects denied requests',async()=>assert.rejects(dealRequest({}, {fetchImpl:async()=>({ok:false,json:async()=>({error:'Access denied'})})}),/Access denied/));
test('transport sends POST without cache',async()=>{await dealRequest({action:'read'},{fetchImpl:async(url,options)=>{assert.equal(url,'/api/deal');assert.equal(options.method,'POST');assert.equal(options.cache,'no-store');return {ok:true,json:async()=>({stage:'share'})};}});});
