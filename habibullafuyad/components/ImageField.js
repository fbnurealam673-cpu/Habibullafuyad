'use client';
import {useState} from 'react';
const split=v=>String(v||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
const vid=u=>/\.(mp4|webm)(\?|$)/i.test(u);
const Th=({u,c})=>vid(u)?<video src={u} muted className={c}/>:<img src={u} alt="" className={c}/>;

// "Choose file" upload button + optional pick-from-library. Saves selected URLs in a hidden input (one per line).
export default function ImageField({name,value='',multiple=false,label='Choose file',hint=''}){
  const [sel,setSel]=useState(split(value)),[busy,setBusy]=useState(false),[open,setOpen]=useState(false),[items,setItems]=useState([]),[tab,setTab]=useState('own');
  async function upload(e){
    const files=[...e.target.files];if(!files.length)return;setBusy(true);const urls=[];
    for(const f of files){
      const d=new FormData();d.append('file',f);
      const r=await fetch('/api/media',{method:'POST',body:d}),j=await r.json();
      if(!r.ok)alert(j.error||'Upload failed');else urls.push(j.url);
    }
    setBusy(false);e.target.value='';
    if(urls.length)setSel(multiple?[...sel,...urls.filter(u=>!sel.includes(u))]:[urls[urls.length-1]]);
  }
  async function openLib(){setOpen(true);const r=await fetch('/api/media');const j=await r.json();setItems(j.items||[]);}
  const pick=u=>setSel(multiple?(sel.includes(u)?sel.filter(x=>x!==u):[...sel,u]):[u]);
  const show=items.filter(i=>(tab==='own')===i.own);
  return <div>
    <input type="hidden" name={name} value={sel.join('\n')}/>
    {sel.length>0&&<div className="flex flex-wrap gap-3 mb-3">{sel.map((u,i)=><div key={u} className="relative group">
      <Th u={u} c="w-20 h-20 object-cover rounded-xl border border-slate-200 shadow-sm"/>
      {multiple&&<span className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] rounded px-1">{i+1}</span>}
      <button type="button" onClick={()=>setSel(sel.filter(x=>x!==u))} className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 text-xs shadow">✕</button></div>)}</div>}
    <div className="flex flex-wrap items-center gap-2">
      <label className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-700 text-white rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer shadow-sm">
        <span>{busy?'Uploading…':'📁 '+label}</span>
        <input type="file" accept="image/*" multiple={multiple} className="hidden" onChange={upload} disabled={busy}/></label>
      <button type="button" onClick={openLib} className="border border-slate-300 hover:border-blue-500 text-slate-700 rounded-lg px-4 py-2 text-sm font-semibold">🖼 From library</button>
      <span className="text-xs text-slate-500">{sel.length?`${sel.length} selected`:'No file chosen'}</span></div>
    {hint&&<p className="text-xs text-slate-400 mt-1.5">{hint}</p>}
    {open&&<div className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl">
      <div className="flex items-center gap-3 p-4 border-b"><b className="text-lg">Image library</b>
        <div className="flex gap-1 text-sm">{[['own','My images'],['gal','Gallery']].map(([k,l])=><button type="button" key={k} onClick={()=>setTab(k)} className={`px-3 py-1 rounded-full ${tab===k?'bg-blue-600 text-white':'bg-slate-100'}`}>{l}</button>)}</div>
        <button type="button" onClick={()=>setOpen(false)} className="ml-auto text-xl px-2">✕</button></div>
      <div className="p-4 overflow-y-auto grid grid-cols-3 md:grid-cols-5 gap-3">{show.map(i=><button type="button" key={i.id} onClick={()=>pick(i.url)} className={`relative rounded-xl overflow-hidden border-2 aspect-square ${sel.includes(i.url)?'border-blue-600':'border-transparent'}`}><Th u={i.url} c="w-full h-full object-cover"/>{sel.includes(i.url)&&<span className="absolute top-1 right-1 bg-blue-600 text-white rounded-full w-5 h-5 text-xs">✓</span>}</button>)}
        {!show.length&&<p className="col-span-full text-center text-slate-500 py-10">No images here yet.</p>}</div>
      <div className="p-4 border-t flex justify-between items-center"><span className="text-sm text-slate-500">{sel.length} selected</span><button type="button" onClick={()=>setOpen(false)} className="bg-blue-600 text-white rounded-lg px-6 py-2 text-sm font-semibold">Done</button></div></div></div>}
  </div>;
}
