const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type":"application/json; charset=utf-8",
    "cache-control":"no-store", "access-control-allow-origin":"*" }
});

async function isAdmin(request, env) {
  const token = request.headers.get("cookie")?.split(";").map(x=>x.trim())
    .find(x=>x.startsWith("msd_session="))?.slice("msd_session=".length);
  if (!token || !env.SESSION_SECRET) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.SESSION_SECRET),
    {name:"HMAC",hash:"SHA-256"}, false, ["verify"]);
  const bytes = Uint8Array.from(atob(signature.replace(/-/g,"+").replace(/_/g,"/")), c=>c.charCodeAt(0));
  const valid = await crypto.subtle.verify("HMAC", key, bytes, new TextEncoder().encode(payload));
  if (!valid) return false;
  try { return JSON.parse(atob(payload)).exp > Date.now(); } catch { return false; }
}
async function requireAdmin(request, env) {
  if (!await isAdmin(request, env)) return json({error:"غير مصرح"},401);
  return null;
}
export async function onRequestGet({request, env}) {
  if (!env.DB) return json({error:"قاعدة البيانات غير مربوطة. أضف D1 binding باسم DB."},500);
  const url = new URL(request.url);
  if (url.searchParams.get("admin")==="1") {
    const denied = await requireAdmin(request,env); if (denied) return denied;
    const rows = await env.DB.prepare(`
      SELECT c.*, COUNT(k.id) clicks,
      SUM(CASE WHEN k.destination='app' THEN 1 ELSE 0 END) app_clicks,
      SUM(CASE WHEN k.destination='web' THEN 1 ELSE 0 END) web_clicks
      FROM campaigns c LEFT JOIN clicks k ON k.campaign_id=c.id
      GROUP BY c.id ORDER BY c.created_at DESC`).all();
    return json(rows.results || []);
  }
  const rows = await env.DB.prepare(`SELECT id,title,description,code,image_url,is_active,starts_at,ends_at FROM campaigns
    WHERE is_active=1 AND (starts_at IS NULL OR starts_at<=datetime('now'))
    AND (ends_at IS NULL OR ends_at>=datetime('now')) ORDER BY created_at DESC`).all();
  return json(rows.results || []);
}
export async function onRequestPost({request,env}) {
  const denied = await requireAdmin(request,env); if (denied) return denied;
  const body = await request.json().catch(()=>null);
  if (!body || !body.title || !body.app_url || !body.web_url) return json({error:"العنوان ورابط التطبيق ورابط الويب مطلوبة"},400);
  const id = Number(body.id || 0);
  if (id) {
    await env.DB.prepare(`UPDATE campaigns SET title=?,description=?,code=?,app_url=?,web_url=?,image_url=?,is_active=?,starts_at=?,ends_at=?,updated_at=datetime('now') WHERE id=?`)
      .bind(body.title,body.description||"",body.code||"",body.app_url,body.web_url,body.image_url||"",body.is_active?1:0,body.starts_at||null,body.ends_at||null,id).run();
  } else {
    await env.DB.prepare(`INSERT INTO campaigns(title,description,code,app_url,web_url,image_url,is_active,starts_at,ends_at)
      VALUES(?,?,?,?,?,?,?,?,?)`).bind(body.title,body.description||"",body.code||"",body.app_url,body.web_url,body.image_url||"",body.is_active===false?0:1,body.starts_at||null,body.ends_at||null).run();
  }
  return json({ok:true});
}
export async function onRequestDelete({request,env}) {
  const denied = await requireAdmin(request,env); if (denied) return denied;
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return json({error:"معرّف الحملة غير صحيح"},400);
  await env.DB.prepare("DELETE FROM campaigns WHERE id=?").bind(id).run();
  return json({ok:true});
}
