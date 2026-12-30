import { createClient } from '@supabase/supabase-js';

const SITE = 'https://dealsure-web.vercel.app';
const AUTH = 'https://bjwchpsvwmzbndyxfveu.supabase.co';
const KEY = 'sb_publishable_f9zkeOWhDmcwrgEFFlut4Q_JJi2u_wg';
const PKCE = '__Host-ds-pkce';
const SESSION = '__Host-ds-session';
const providers = ['google', 'apple'];
const headers = () => new Headers({'Cache-Control':'no-store, private','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
const cookie = (name,value,age) => `${name}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
function cookies(request){return Object.fromEntries((request.headers.get('cookie')||'').split(';').map(x=>x.trim().split(/=(.*)/s).slice(0,2)).filter(x=>x.length===2));}
function json(data,status=200,h=headers()){h.set('Content-Type','application/json; charset=utf-8');return new Response(JSON.stringify(data),{status,headers:h});}
function redirect(result,h=headers()){h.set('Location',SITE+'/?account='+result);return new Response(null,{status:303,headers:h});}
function client(values={}){
  return createClient(AUTH,KEY,{global:{fetch:(input,init={})=>fetch(input,{...init,signal:AbortSignal.timeout(8000)})},auth:{flowType:'pkce',storageKey:'ds-auth',persistSession:true,autoRefreshToken:false,detectSessionInUrl:false,storage:{getItem:k=>Object.hasOwn(values,k)?values[k]:null,setItem:(k,v)=>{values[k]=v;},removeItem:k=>{delete values[k];}}}});
}
async function enabled(){
  try{const r=await fetch(AUTH+'/auth/v1/settings',{headers:{apikey:KEY},signal:AbortSignal.timeout(5000),cache:'no-store'});if(!r.ok)throw Error();const x=await r.json();return {available:true,google:x.external?.google===true,apple:x.external?.apple===true};}catch{return {available:false,google:false,apple:false};}
}
export async function GET(request){
  const url=new URL(request.url), c=cookies(request);
  if(url.searchParams.get('action')==='callback'){
    const h=headers();h.append('Set-Cookie',cookie(PKCE,'',0));
    try{
      const code=url.searchParams.get('code');if(!code||!c[PKCE]||c[PKCE].length>3500)return redirect('error',h);
      const obj=JSON.parse(Buffer.from(c[PKCE],'base64url').toString('utf8'));
      if(!obj||typeof obj!=='object'||Array.isArray(obj))return redirect('error',h);
      const safe=Object.fromEntries(Object.entries(obj).filter(([k,v])=>/^ds-auth[-\w]*code-verifier$/.test(k)&&typeof v==='string'));
      const auth=client(safe);const flowId=url.searchParams.get('sb_flow_id');
      const {data,error}=await auth.auth.exchangeCodeForSession(code,flowId?{flowId}:undefined);
      const access=data?.session?.access_token;const expires=data?.session?.expires_in;
      if(error||typeof access!=='string'||!/^[\w.-]+$/.test(access)||access.length>3500||!Number.isFinite(expires)||expires<=0)return redirect('error',h);
      h.append('Set-Cookie',cookie(SESSION,access,Math.min(3600,Math.floor(expires))));
      return redirect('success',h);
    }catch{return redirect('error',h);}
  }
  const status=await enabled();let email=null;let h=headers();
  if(status.available&&c[SESSION]){
    try{const {data,error}=await client().auth.getUser(c[SESSION]);if(!error&&data?.user)email=data.user.email||'บัญชีที่ยืนยันแล้ว';else h.append('Set-Cookie',cookie(SESSION,'',0));}catch{}
  }
  return json({...status,email},200,h);
}
export async function POST(request){
  if(request.headers.get('origin')!==SITE)return json({error:'invalid_origin'},403);
  const action=new URL(request.url).searchParams.get('action');
  if(action==='logout'){
    const h=headers();const token=cookies(request)[SESSION];
    if(token){try{await fetch(AUTH+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+token},signal:AbortSignal.timeout(5000)});}catch{}}
    h.append('Set-Cookie',cookie(SESSION,'',0));h.append('Set-Cookie',cookie(PKCE,'',0));return json({ok:true},200,h);
  }
  if(action!=='login')return json({error:'invalid_action'},400);
  const provider=new URL(request.url).searchParams.get('provider');if(!providers.includes(provider))return json({error:'invalid_provider'},400);
  const status=await enabled();if(!status[provider])return json({error:'provider_unavailable'},503);
  try{const storage={};const {data,error}=await client(storage).auth.signInWithOAuth({provider,options:{redirectTo:SITE+'/api/account?action=callback',skipBrowserRedirect:true}});
    const next=new URL(data?.url||'');if(error||next.origin!==AUTH||next.pathname!=='/auth/v1/authorize')throw Error();
    const encoded=Buffer.from(JSON.stringify(storage)).toString('base64url');if(encoded.length>3500||!Object.keys(storage).length)throw Error();
    const h=headers();h.append('Set-Cookie',cookie(PKCE,encoded,600));return json({url:next.href},200,h);
  }catch{return json({error:'login_failed'},503);}
}
