import {redirect} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
import GenerateVoucherForm from "./form";
export default async function NewVoucherPage(){
 const supabase=await createClient();const {data}=await supabase.auth.getClaims();const claims=data?.claims as Record<string,unknown>|undefined;const meta=claims?.app_metadata as Record<string,unknown>|undefined;
 if(!claims?.sub)redirect("/login");if(meta?.role!=="admin")redirect("/dashboard");
 return <main className="shell page"><div className="row"><div><div className="eyebrow">Voucher Management</div><h1>Voucher ထုတ်မယ်</h1></div><Link className="button secondary" href="/dashboard">Dashboard သို့</Link></div><div className="card" style={{maxWidth:620,marginTop:22}}><GenerateVoucherForm/></div></main>;
}