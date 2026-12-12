import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { discoverPublicItems, inferEntityType, scoreDiscovery } from "@/lib/connection-engine";

export const runtime = "nodejs";
export const maxDuration = 60;
function suppliedToken(request: NextRequest) {
  return request.headers.get("authorization")?.replace(/^Bearer\s+/i,"");
}
function adminAuthorized(request: NextRequest) {
  const supplied=suppliedToken(request);
  return Boolean(supplied && process.env.ENGINE_ADMIN_TOKEN && supplied===process.env.ENGINE_ADMIN_TOKEN);
}
function discoveryAuthorized(request: NextRequest) {
  const supplied=suppliedToken(request);
  return Boolean(supplied && [process.env.ENGINE_ADMIN_TOKEN,process.env.CRON_SECRET].filter(Boolean).some(secret=>secret===supplied));
}
function database() {
  const url=process.env.SUPABASE_URL;
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) throw new Error("Supabase server environment is not configured.");
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
export async function GET(request: NextRequest) {
  // Vercel Cron invokes routes with GET; route its authenticated request into discovery.
  if(process.env.CRON_SECRET && suppliedToken(request)===process.env.CRON_SECRET) return POST(request);
  if(!adminAuthorized(request)) return NextResponse.json({error:"Unauthorized"},{status:401});
  try {
    const db=database();
    const [leads,runs,drafts]=await Promise.all([
      db.from("connection_leads").select("id,entity_name,entity_type,website_url,source_url,summary,alignment_tags,relevance_score,status,last_seen_at").order("relevance_score",{ascending:false}).limit(100),
      db.from("connection_engine_runs").select("*").order("started_at",{ascending:false}).limit(10),
      db.from("connection_outreach_drafts").select("id,status,created_at").order("created_at",{ascending:false}).limit(100)
    ]);
    if(leads.error) throw leads.error;
    if(runs.error) throw runs.error;
    if(drafts.error) throw drafts.error;
    const draftRows=drafts.data ?? [];
    return NextResponse.json({leads:leads.data ?? [],runs:runs.data ?? [],draftCounts:{total:draftRows.length,pending:draftRows.filter(d=>d.status==="draft").length,approved:draftRows.filter(d=>d.status==="approved").length,sent:draftRows.filter(d=>d.status==="sent").length}});
  } catch(error) { return NextResponse.json({error:error instanceof Error?error.message:"Engine status unavailable"},{status:503}); }
}
export async function POST(request: NextRequest) {
  if(!discoveryAuthorized(request)) return NextResponse.json({error:"Unauthorized"},{status:401});
  let runId: string|undefined;
  try {
    const db=database();
    const {data:run,error:runError}=await db.from("connection_engine_runs").insert({source:"google_news_rss",query_label:"growth audience discovery",status:"running"}).select("id").single();
    if(runError) throw runError;
    runId=run.id;
    const items=await discoverPublicItems();
    let upserted=0,errors=0;
    for(const item of items) {
      try {
        const {score,tags}=scoreDiscovery(item.title,item.description);
        const {error}=await db.from("connection_leads").upsert({
          entity_name:item.title.slice(0,240),entity_type:inferEntityType(item.title,item.description),
          website_url:item.link,source_url:item.link,source_title:item.title.slice(0,240),
          summary:item.description,alignment_tags:tags,relevance_score:score,
          status:score>=45?"qualified":"discovered",last_seen_at:new Date().toISOString()
        },{onConflict:"website_url"});
        if(error) throw error;
        upserted++;
      } catch { errors++; }
    }
    await db.from("connection_engine_runs").update({discovered_count:items.length,inserted_count:upserted,error_count:errors,status:"completed",finished_at:new Date().toISOString()}).eq("id",runId);
    return NextResponse.json({ok:true,discovered:items.length,upserted,errors,note:"Public-source discovery only. No personal emails harvested and no messages sent."});
  } catch(error) {
    if(runId) { try { await database().from("connection_engine_runs").update({status:"failed",finished_at:new Date().toISOString()}).eq("id",runId); } catch {} }
    return NextResponse.json({error:error instanceof Error?error.message:"Discovery failed"},{status:500});
  }
}