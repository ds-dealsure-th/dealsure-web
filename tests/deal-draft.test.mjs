import test from 'node:test';
import assert from 'node:assert/strict';
import {createDraft,reviseDraft,acceptDraft,readyForPayment} from '../lib/deal-draft.mjs';
const make=(extra={})=>createDraft({initiator:'seller',item:'Demo',priceSatang:10000,feeSatang:101,...extra});
test('both initiators invite opposite role',()=>{assert.equal(make().inviteRole,'buyer');assert.equal(make({initiator:'buyer'}).inviteRole,'seller');});
test('fee allocation conserves money',()=>{for(const feePayer of ['buyer','seller','split']){const d=make({feePayer});assert.equal(d.buyerPaySatang-d.sellerReceiveSatang,101);}});
test('both parties must accept same revision',()=>{let d=make();d=acceptDraft(d,'buyer',1);assert.equal(readyForPayment(d),false);d=acceptDraft(d,'seller',1);assert.equal(readyForPayment(d),true);d=reviseDraft(d,{priceSatang:12000});assert.equal(readyForPayment(d),false);assert.throws(()=>acceptDraft(d,'buyer',1));});
test('reject unsafe listing links',()=>assert.throws(()=>make({listingUrl:'javascript:alert(1)'})));
test('made to order without listing is supported',()=>assert.equal(make({productType:'made_to_order'}).listingUrl,''));
