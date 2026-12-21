'use client';
import {useState} from 'react';
const F='w-full border border-gray-300 rounded-lg px-3 py-3.5 text-sm bg-white focus:outline-none focus:border-[#d9610d] focus:ring-2 focus:ring-[#d9610d]/20';
export default function LoginForm(){
  const [see,setSee]=useState(false),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
  async function submit(e){
    e.preventDefault();setErr('');setBusy(true);
    try{
      const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
      const j=await r.json().catch(()=>({}));
      if(r.ok){location.href=j.go||'/dashboard';return;}
      setErr(j.error||'লগইন হয়নি, আবার চেষ্টা করুন');
    }catch{setErr('ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন');}
    setBusy(false);
  }
  return <form onSubmit={submit}>
    <div className="bg-white border border-gray-200 rounded-xl p-4 mt-7">
      <label className="block"><span className="block text-sm font-semibold mb-2">মোবাইল নম্বর বা ইমেইল</span><input name="id" required autoComplete="username" placeholder="01XXXXXXXXX" className={F}/></label>
      <label className="block mt-4"><span className="block text-sm font-semibold mb-2">পাসওয়ার্ড</span><span className="relative block"><input name="password" type={see?'text':'password'} required autoComplete="current-password" placeholder="আপনার পাসওয়ার্ড" className={F+' pr-16'}/><button type="button" onClick={()=>setSee(!see)} className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#d9610d]">{see?'লুকান':'দেখুন'}</button></span></label></div>
    {err&&<p role="alert" className="mt-4 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">{err}</p>}
    <div className="bg-white border border-gray-200 rounded-xl p-3 mt-6"><button disabled={busy} className="w-full bg-[#d9610d] hover:bg-[#bf540a] text-white font-semibold rounded-lg py-3.5 disabled:opacity-60">{busy?'অপেক্ষা করুন…':'লগইন করুন'}</button></div>
  </form>;
}
