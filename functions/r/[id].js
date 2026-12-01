export async function onRequest({request,env,params}) {
  const id=Number(params.id);
  const url=new URL(request.url);
  const dest=url.searchParams.get("to")==="app"?"app":"web";
  const campaign=await env.DB.prepare("SELECT app_url,web_url FROM campaigns WHERE id=? AND is_active=1").bind(id).first();
  if (!campaign) return new Response("الحملة غير موجودة أو غير نشطة",{status:404});
  const ua=request.headers.get("user-agent")||"";
  const device=/mobile|android|iphone|ipad/i.test(ua)?"mobile":"desktop";
  const source=url.searchParams.get("src")||"direct";
  await env.DB.prepare("INSERT INTO clicks(campaign_id,destination,source,device,user_agent) VALUES(?,?,?,?,?)")
    .bind(id,dest,source.slice(0,120),device,ua.slice(0,500)).run();
  return Response.redirect(dest==="app"?campaign.app_url:campaign.web_url,302);
}
