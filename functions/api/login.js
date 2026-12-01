const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
export async function onRequestPost({request,env}) {
  const {password}=await request.json().catch(()=>({}));
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return json({error:"إعداد أسرار الإدارة غير مكتمل في Cloudflare"},500);
  if (typeof password!=="string" || password!==env.ADMIN_PASSWORD) return json({error:"كلمة المرور غير صحيحة"},401);
  const payload=btoa(JSON.stringify({exp:Date.now()+8*60*60*1000}));
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.SESSION_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const sig=b64(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(payload)));
  return new Response(JSON.stringify({ok:true}),{headers:{
    "content-type":"application/json; charset=utf-8",
    "set-cookie":`msd_session=${payload}.${sig}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`
  }});
}
