module.exports = async (req,res) => {
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
 const e=process.env, url=e.SUPABASE_URL||e.VITE_SUPABASE_URL, key=e.SUPABASE_ANON_KEY||e.SUPABASE_KEY_ANON||e.VITE_SUPABASE_PUBLISHABLE_KEY||e.SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return res.status(503).json({error:'ยังไม่ได้ตั้งค่า Supabase'});
 try {
 const b=typeof req.body==='string'?JSON.parse(req.body):req.body;
 if(!b||JSON.stringify(b).length>24000||!['create','read','update'].includes(b.action)||!/^DS-[a-zA-Z0-9-]{6,80}$/.test(b.id)||!/^[a-f0-9]{64}$/.test(b.token))return res.status(400).json({error:'ข้อมูลไม่ถูกต้อง'});
 const r=await fetch(url.replace(/\/$/,'')+'/rest/v1/rpc/ds_demo_action',{method:'POST',headers:{apikey:key,'Content-Type':'application/json',...(key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})},body:JSON.stringify({b})});
 if(!r.ok)return res.status(502).json({error:'ฐานข้อมูลปฏิเสธคำขอ กรุณาตรวจการติดตั้ง SQL'});
 const j=await r.json();return res.status(j.error?403:200).json(j);
 }catch{return res.status(502).json({error:'เชื่อมต่อฐานข้อมูลไม่สำเร็จ'});}
};
