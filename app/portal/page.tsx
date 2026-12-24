"use client";

import Link from "next/link";
import {useState} from "react";

type Activation = {packageName:string;expiresAt:string};

export default function PortalPage() {
  const [code,setCode] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [success,setSuccess] = useState<Activation|null>(null);

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);setError("");setSuccess(null);
    try {
      let deviceId = localStorage.getItem("wifi-voucher-device-id");
      if (!deviceId) {
        deviceId = crypto.randomUUID();
        localStorage.setItem("wifi-voucher-device-id",deviceId);
      }
      const response = await fetch("/api/vouchers/activate",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({code:code.trim().toUpperCase(),deviceId})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Voucher စစ်ဆေး၍မရပါ။");
      setSuccess({packageName:data.packageName,expiresAt:data.expiresAt});
    } catch (e) {
      setError(e instanceof Error ? e.message : "မသိရှိသော Error ဖြစ်နေပါသည်။");
    } finally {setBusy(false);}
  }

  return <main className="form-card card">
    <div className="eyebrow">Wi-Fi Access</div>
    <h1>Voucher Portal</h1>
    <p className="muted">ရရှိထားသော Voucher Code ကို ထည့်သွင်းပါ။</p>
    <form onSubmit={submit}>
      <div className="field">
        <label htmlFor="voucher-code">Voucher Code</label>
        <input id="voucher-code" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" required maxLength={19}/>
      </div>
      <button className="button" type="submit" disabled={busy || !code.trim()} style={{width:"100%"}}>{busy ? "စစ်ဆေးနေသည်..." : "အသုံးပြုမည်"}</button>
    </form>
    {error && <div className="notice error" style={{marginTop:16}}>{error}</div>}
    {success && <div className="notice" style={{marginTop:16}}>
      <strong>Voucher အတည်ပြုပြီးပါပြီ။</strong>
      <p>Package: {success.packageName}<br/>သက်တမ်းကုန်ဆုံးချိန်: {new Date(success.expiresAt).toLocaleString()}</p>
      <p style={{marginBottom:0}}>မှတ်ချက် - Voucher ကို Database တွင် Activate လုပ်ပြီးပါပြီ။ Router မှ Internet Access ဖွင့်ပေးခြင်းကို မချိတ်ဆက်ရသေးပါ။</p>
    </div>}
    <p className="muted" style={{fontSize:12,marginTop:20}}>Device ID ကို ဤ Browser ထဲတွင် သိမ်းထားပါသည်။ Browser data ဖျက်ခြင်း သို့မဟုတ် အခြား Browser သုံးခြင်းဖြင့် Device စစ်ဆေးမှုကို ကျော်လွှားနိုင်နိုင်ပါသည်။</p>
    <p style={{marginTop:20}}><Link className="button secondary" href="/login">Admin Login</Link></p>
  </main>;
}
