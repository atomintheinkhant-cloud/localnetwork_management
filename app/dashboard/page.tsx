import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import SignOutButton from "./signout-button";
export const dynamic="force-dynamic";
export default async function DashboardPage(){
 const supabase=await createClient();const {data,error}=await supabase.auth.getClaims();
 const claims=data?.claims as Record<string,unknown>|undefined;const meta=claims?.app_metadata as Record<string,unknown>|undefined;
 if(error||!claims?.sub)redirect("/login");
 if(meta?.role!=="admin")return <main className="shell page"><div className="card"><h1>Admin permission လိုအပ်ပါသည်</h1><p className="muted">Supabase Auth ရှိ app_metadata.role ကို admin သတ်မှတ်ပါ။</p><SignOutButton/></div></main>;
 const {data:vouchers,error:vError}=await supabase.from("vouchers").select("id,code_last4,package_name,status,created_at,expires_at").order("created_at",{ascending:false}).limit(20);
 const rows=vouchers??[];const count=(s:string)=>rows.filter(v=>v.status===s).length;
 return <><header className="topbar"><div className="shell topbar-inner"><div className="brand">LOCAL <span>NETWORK</span></div><nav className="nav-links"><Link href="/dashboard">Dashboard</Link><Link href="/portal">Voucher Portal</Link><SignOutButton/></nav></div></header>
 <main className="shell page"><div className="row"><div><div className="eyebrow">Admin Console</div><h1>Dashboard</h1><p className="muted">Voucher စီမံခန့်ခွဲမှု အကျဉ်းချုပ်</p></div><Link className="button" href="/dashboard/vouchers/new">+ Voucher ထုတ်မယ်</Link></div>
 <div className="notice warning" style={{marginTop:20}}>Router Captive Portal နှင့် Internet Access Control မချိတ်ဆက်ရသေးပါ။ ဒီအဆင့်မှာ Voucher Database နဲ့ Admin Dashboard ကိုသာ ပြင်ဆင်ထားပါသည်။</div>
 <section className="grid stats"><div className="card"><div className="stat-label">ပြထားသော Voucher</div><div className="stat-value">{rows.length}</div></div><div className="card"><div className="stat-label">Active</div><div className="stat-value">{count("active")}</div></div><div className="card"><div className="stat-label">Unused</div><div className="stat-value">{count("unused")}</div></div><div className="card"><div className="stat-label">Expired</div><div className="stat-value">{count("expired")}</div></div></section>
 <section className="card"><div className="row"><h2>နောက်ဆုံးထုတ်ထားသော Voucher များ</h2><Link className="button secondary" href="/dashboard/vouchers/new">Generate</Link></div>
 {vError?<div className="notice warning">Database မချိတ်ဆက်ရသေးပါ။ Supabase Project နှင့် Migration ကို Setup လုပ်ပါ။</div>:rows.length===0?<div className="empty">Voucher မရှိသေးပါ။</div>:<div className="table-wrap"><table><thead><tr><th>Code</th><th>Package</th><th>Status</th><th>Created</th><th>Expiry</th></tr></thead><tbody>{rows.map(v=><tr key={v.id}><td>••••-{v.code_last4}</td><td>{v.package_name}</td><td><span className={v.status==="active"?"pill active":"pill"}>{v.status}</span></td><td>{new Date(v.created_at).toLocaleString()}</td><td>{v.expires_at?new Date(v.expires_at).toLocaleString():"မစတင်ရသေး"}</td></tr>)}</tbody></table></div>}</section></main></>;
}