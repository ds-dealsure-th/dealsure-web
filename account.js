(()=>{
 const $=id=>document.getElementById(id);let pending=false,callbackMessage='';
 const buttons=[$('loginGoogle'),$('loginApple')];
 const status=$('accountStatus');const text=(message)=>{status.textContent=message;};
 function disable(){buttons.forEach(b=>b.disabled=true);}
 window.refreshMember=async function(){
   if(pending)return;pending=true;disable();$('accountRetry').hidden=true;text('กำลังตรวจสอบระบบเข้าสู่ระบบ…');
   try{const r=await fetch('/api/account',{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error();const info=await r.json();$('accountSignedIn').hidden=!info.email;$('accountSignedOut').hidden=!!info.email;$('accountEmail').textContent=info.email||'';
     buttons[0].disabled=!info.google;buttons[1].disabled=!info.apple;
     $('accountRetry').hidden=!!info.available;
     text(callbackMessage||(info.available?(info.email?'เข้าสู่ระบบแล้ว (ทดลอง)':''):'ระบบเข้าสู่ระบบยังไม่พร้อม'));
     if(!callbackMessage&&!info.email&&info.available&&(!info.google||!info.apple))text('บางช่องทางยังไม่เปิดใช้งาน สามารถสร้างดีลต่อได้โดยไม่ต้องล็อกอิน');
     callbackMessage='';
   }catch{$('accountRetry').hidden=false;text('ยังเชื่อมต่อระบบเข้าสู่ระบบไม่ได้ สามารถสร้างดีลต่อได้ตามปกติ');}finally{pending=false;}
 };
 async function login(provider){if(pending)return;pending=true;disable();text('กำลังเปิดหน้าลงชื่อเข้าใช้…');try{const r=await fetch('/api/account?action=login&provider='+provider,{method:'POST',credentials:'same-origin'});if(!r.ok)throw Error();const result=await r.json();const next=new URL(result.url);if(next.origin!=='https://bjwchpsvwmzbndyxfveu.supabase.co'||next.pathname!=='/auth/v1/authorize')throw Error();location.assign(next.href);}catch{pending=false;callbackMessage='ไม่สามารถเริ่มเข้าสู่ระบบได้ กรุณาลองใหม่';await refreshMember();}}
 buttons[0].onclick=()=>login('google');buttons[1].onclick=()=>login('apple');$('accountRetry').onclick=()=>refreshMember();
 $('accountLogout').onclick=async()=>{if(pending)return;pending=true;$('accountLogout').disabled=true;try{const r=await fetch('/api/account?action=logout',{method:'POST',credentials:'same-origin'});if(!r.ok)throw Error();callbackMessage='ออกจากระบบแล้ว';}catch{callbackMessage='ออกจากระบบไม่สำเร็จ กรุณาลองใหม่';}finally{pending=false;$('accountLogout').disabled=false;await refreshMember();}};
 const url=new URL(location.href);const result=url.searchParams.get('account');if(result){url.searchParams.delete('account');history.replaceState(null,'',url.pathname+url.search+url.hash);callbackMessage=result==='error'?'เข้าสู่ระบบไม่สำเร็จหรือถูกยกเลิก กรุณาลองใหม่':'';show('member');}
})();
