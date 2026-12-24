import {createHash,randomBytes} from "node:crypto";
import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export const runtime="nodejs";
function makeCode(){return randomBytes(8).toString("hex").toUpperCase().match(/.{1,4}/g)!.join("-");}
export async function POST(request:Request){
 const supabase=await createClient();const {data,error:authError}=await supabase.auth.getClaims();const claims=data?.claims as Record<string,unknown>|undefined;const meta=claims?.app_metadata as Record<string,unknown>|undefined;
 if(authError||!claims?.sub||meta?.role!=="admin")return NextResponse.json({error:"Admin login လိုအပ်ပါသည်။"},{status:401});
 const body=await request.json().catch(()=>null) as {packageName?:string;quantity?:number;deviceLimit?:number}|null;
 const durations:Record<string,number>={"30 Minutes":1800,"1 Hour":3600,"2 Hours":7200,"1 Day":86400,"31 Days":2678400,"365 Days":31536000};
 const name=body?.packageName??"";const qty=Number(body?.quantity);const limit=Number(body?.deviceLimit);
 if(!(name in durations)||!Number.isInteger(qty)||qty<1||qty>100||!Number.isInteger(limit)||limit<1||limit>5)return NextResponse.json({error:"Package, quantity သို့မဟုတ် device limit မမှန်ပါ။"},{status:400});
 const codes=Array.from({length:qty},makeCode);const rows=codes.map(code=>({code_hash:createHash("sha256").update(code.replaceAll("-","")).digest("hex"),code_last4:code.slice(-4),package_name:name,duration_seconds:durations[name],device_limit:limit,status:"unused",created_by:claims.sub}));
 const {error}=await supabase.from("vouchers").insert(rows);if(error)return NextResponse.json({error:"Database ထဲသို့ Voucher မသိမ်းနိုင်ပါ။ Migration နှင့် Admin Permission ကို စစ်ပါ။"},{status:500});
 return NextResponse.json({codes});
}