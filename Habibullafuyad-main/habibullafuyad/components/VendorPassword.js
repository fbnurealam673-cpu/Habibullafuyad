'use client';
import {useState} from 'react';
// Admin tool: set a new password for a vendor (with a random-password generator)
export default function VendorPassword({id,login}){
  const [pw,setPw]=useState(''),[show,setShow]=useState(true),[busy,setBusy]=useState(false);
  const gen=()=>{const c='abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';const a=new Uint32Array(10);crypto.getRandomValues(a);setPw(Array.from(a,x=>c[x%c.length]).join(''));setShow(true);};
  const go=async e=>{
    e.preventDefault();
    if(pw.length<8)return alert('Password must be at least 8 characters');
    if(!window.confirm('Reset this vendor\'s password now? The old password will stop working.'))return;
    setBusy(true);
    try{
      const r=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'vpass',id,password:pw})});
      const j=await r.json();
      if(!r.ok)return alert(j.error||'Error');
      alert('Password reset done.\n\nLogin: '+login+'\nNew password: '+pw+'\n\nGive this to the vendor and ask them to keep it safe.');
      setPw('');
    }finally{setBusy(false);}
  };
  return <form onSubmit={go} className="mt-2 space-y-2">
    <div className="flex gap-2"><input type={show?'text':'password'} value={pw} onChange={e=>setPw(e.target.value)} placeholder="New password (min 8)" autoComplete="new-password" className="border border-slate-300 rounded-xl p-2.5 w-full min-w-0 bg-white text-base sm:text-sm"/>
      <button type="button" onClick={()=>setShow(!show)} className="border border-slate-300 rounded-xl px-3 text-sm" aria-label="Show or hide">{show?'🙈':'👁'}</button></div>
    <div className="flex gap-2"><button type="button" onClick={gen} className="border border-slate-300 hover:bg-slate-50 rounded-xl px-4 py-2 text-sm font-semibold">🎲 Generate</button>
      <button disabled={busy} className="bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-xl px-5 py-2 text-sm font-semibold shadow-md disabled:opacity-60">{busy?'Saving…':'Reset password'}</button></div>
    <p className="text-xs text-gray-500">Vendor logs in with: {login}</p>
  </form>;
}
