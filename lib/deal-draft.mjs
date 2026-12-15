// Draft-only rules; no payment or authorization side effects.
export function createDraft({initiator,item,priceSatang,shippingSatang=0,feeSatang=0,feePayer='buyer'}){
 if(!['buyer','seller'].includes(initiator))throw Error('Invalid initiator');
 if(typeof item!=='string'||!item.trim())throw Error('Item required');
 if(![priceSatang,shippingSatang,feeSatang].every(n=>Number.isSafeInteger(n)&&n>=0)||priceSatang===0)throw Error('Invalid amount');
 if(!['buyer','seller','split'].includes(feePayer))throw Error('Invalid fee payer');
 const buyerFee=feePayer==='buyer'?feeSatang:feePayer==='split'?Math.ceil(feeSatang/2):0;
 const sellerFee=feeSatang-buyerFee,subtotal=priceSatang+shippingSatang;
 if(!Number.isSafeInteger(subtotal+feeSatang)||sellerFee>subtotal)throw Error('Invalid total');
 return {initiator,inviteRole:initiator==='buyer'?'seller':'buyer',item:item.trim(),priceSatang,shippingSatang,feeSatang,feePayer,buyerPaySatang:subtotal+buyerFee,sellerReceiveSatang:subtotal-sellerFee,stage:'draft',paymentConfirmed:false,buyerAccepted:false,sellerAccepted:false};
}
