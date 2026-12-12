import { NextRequest,NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
export const runtime="nodejs";
function authorized(r:NextRequest){const expected=process.env.ENGINE_ADMIN_TOKEN;const supplied=r.headers.get("authorization")?.replace(/^Bearer\s+/i,"");return Boolean(expected&&supplied&&supplied===expected);}
export async function POST(request:NextRequest){
 if(!authorized(request))return NextResponse.json({error:"Unauthorized"},{status:401});
 try{
  const {leadId}=await request.json();
  if(typeof leadId!=="string")return NextResponse.json({error:"leadId is required"},{status:400});
  const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)throw new Error("Supabase server environment is not configured.");
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:lead,error}=await db.from("connection_leads").select("id,entity_name,entity_type,source_url,source_title,summary,alignment_tags").eq("id",leadId).single();
  if(error||!lead)throw new Error("Lead not found.");
  const evidence=(lead.summary||lead.source_title||lead.entity_name).slice(0,900);
  const subject="A thoughtful connection — It Will Work";
  const body=`Hello,\n\nI came across ${lead.entity_name} while researching people and communities working around ${(lead.alignment_tags||[]).slice(0,3).join(", ")||"growth and meaningful work"}. I appreciated the public context here: ${evidence}\n\nI'm building It Will Work — a space around clear thinking, personal growth, discipline, faith, and the courage to build a better next chapter. The idea is simple: “It will work. In fact, it's already working.” Not as a guarantee, but as a commitment to keep learning and doing the work.\n\nI would be glad to learn more about what you're building and explore whether there's a meaningful conversation or collaboration here. No pressure either way.\n\nWarm regards,\nIt Will Work\nFind Your Ground. Build Your Way Forward.\nhttps://it-will-work.vercel.app\n\n---\nPersonal note: this draft was prepared from public source material and should be reviewed and personalized before use.`;
  const {data,error:insertError}=await db.from("connection_outreach_drafts").insert({lead_id:lead.id,channel:"email",subject,body,personalization_evidence:evidence,status:"draft",consent_basis:"not_verified"}).select("id,subject,body,status").single();
  if(insertError)throw insertError;
  return NextResponse.json({draft:data,notice:"Saved as an internal draft only. No recipient was inferred and nothing was sent."});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Draft creation failed"},{status:500});}
}