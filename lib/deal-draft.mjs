// Draft-only rules; no payment or authorization side effects.
export function createDraft({initiator,item,priceSatang,shippingSatang=0,feeSatang=0,feePayer='buyer',productType='ready',listingUrl=''}){
 if(!['buyer','seller'].includes(initiator))throw Error('Invalid initiator');
 if(typeof item!=='string'||!item.trim())throw Error('Item required');
 if(![priceSatang,shippingSatang,feeSatang].every(n=>Number.isSafeInteger(n)&&n>=0)||priceSatang===0)throw Error('Invalid amount');
 if(!['buyer','seller','split'].includes(feePayer))throw Error('Invalid fee payer');
 if(!['ready','made_to_order'].includes(productType))throw Error('Invalid product type');
 if(typeof listingUrl!=='string'||listingUrl.length>2048)throw Error('Invalid listing URL');
 if(listingUrl){const u=new URL(listingUrl);if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw Error('Invalid listing URL');}
 const buyerFee=feePayer==='buyer'?feeSatang:feePayer==='split'?Math.ceil(feeSatang/2):0;
 const sellerFee=feeSatang-buyerFee,subtotal=priceSatang+shippingSatang;
 if(!Number.isSafeInteger(subtotal+feeSatang)||sellerFee>subtotal)throw Error('Invalid total');
 return {productType,listingUrl,revision:1,initiator,inviteRole:initiator==='buyer'?'seller':'buyer',item:item.trim(),priceSatang,shippingSatang,feeSatang,feePayer,buyerPaySatang:subtotal+buyerFee,sellerReceiveSatang:subtotal-sellerFee,stage:'draft',paymentConfirmed:false,buyerAccepted:false,sellerAccepted:false};
}

export function reviseDraft(draft,changes){
 if(draft.stage!=='draft'||draft.paymentConfirmed)throw Error('Draft locked');
 const allowed=['item','priceSatang','shippingSatang','feeSatang','feePayer','productType','listingUrl'];
 if(Object.keys(changes).some(k=>!allowed.includes(k)))throw Error('Invalid change');
 return {...createDraft({...draft,...changes}),revision:draft.revision+1};
}
// Caller must authenticate role and persist revision atomically on server.
export function acceptDraft(draft,role,revision){
 if(draft.stage!=='draft'||draft.paymentConfirmed||revision!==draft.revision||!['buyer','seller'].includes(role))throw Error('Invalid acceptance');
 return {...draft,[role+'Accepted']:true};
}
export function readyForPayment(draft){return draft.stage==='draft'&&!draft.paymentConfirmed&&draft.buyerAccepted===true&&draft.sellerAccepted===true;}
