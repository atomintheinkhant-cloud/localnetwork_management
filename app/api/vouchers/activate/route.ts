import {createHash} from "node:crypto";
import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({error:"Server configuration မပြည့်စုံပါ။ Admin ကို ဆက်သွယ်ပါ။"},{status:500});
  }

  const body = await request.json().catch(() => null) as {code?:string; deviceId?:string} | null;
  const code = body?.code?.trim().toUpperCase() ?? "";
  const deviceId = body?.deviceId ?? "";
  if (!/^[A-F0-9]{4}(-[A-F0-9]{4}){3}$/.test(code) || !/^[A-F0-9-]{16,80}$/.test(deviceId)) {
    return NextResponse.json({error:"Voucher Code သို့မဟုတ် Device ID မမှန်ပါ။"},{status:400});
  }

  const supabase = createClient(url, serviceKey, {auth:{autoRefreshToken:false,persistSession:false}});
  const fingerprint = createHash("sha256").update(deviceId).digest("hex");
  const {data,error} = await supabase.rpc("activate_voucher",{p_code:code,p_device_fingerprint:fingerprint});
  if (error) {
    console.error("activate_voucher failed:",error.message);
    return NextResponse.json({error:"Voucher စစ်ဆေးရာတွင် Server Error ဖြစ်နေပါသည်။"},{status:500});
  }

  const result = data as {ok?:boolean;reason?:string;package_name?:string;expires_at?:string}|null;
  if (!result?.ok) {
    const messages:Record<string,string> = {
      invalid_input:"ဖြည့်သွင်းထားသော အချက်အလက် မမှန်ပါ။",
      invalid_code:"Voucher Code မမှန်ပါ။",
      revoked:"ဤ Voucher ကို ပိတ်သိမ်းထားပါသည်။",
      expired:"ဤ Voucher သက်တမ်းကုန်ဆုံးသွားပါပြီ။",
      device_limit:"ဤ Voucher ၏ Device အသုံးပြုခွင့် ပြည့်သွားပါပြီ။"
    };
    return NextResponse.json({error:messages[result?.reason ?? ""] ?? "Voucher ကို အသုံးပြု၍မရပါ။"},{status:400});
  }
  return NextResponse.json({ok:true,packageName:result.package_name,expiresAt:result.expires_at});
}
