// Demo transport only. Never use for real payments or real personal data.
export function newCredentials(){
 const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
 return {id:'DS-'+crypto.randomUUID(),buyerToken:token(),sellerToken:token()};
}
export async function dealRequest(body,{fetchImpl=fetch}={}){
 const r=await fetchImpl('/api/deal',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(body)});
 const data=await r.json();
 if(!r.ok||data.error)throw new Error(data.error||'Deal request failed');
 return data;
}
export function sellerLink(base,{id,sellerToken}){
 const u=new URL(base);u.search='';u.hash=new URLSearchParams({deal:id,token:sellerToken}).toString();return u.href;
}
export function readInvitation(url){
 const p=new URLSearchParams(new URL(url).hash.slice(1)),id=p.get('deal'),token=p.get('token');
 if(!/^DS-[a-zA-Z0-9-]{6,80}$/.test(id||'')||!/^[a-f0-9]{64}$/.test(token||''))return null;
 return {id,token};
}
