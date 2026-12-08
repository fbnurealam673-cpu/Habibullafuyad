'use client';
import {useState,useEffect,useRef} from 'react';import {createPortal} from 'react-dom';
const vid=u=>/\.(mp4|webm)$/i.test(u);
const Th=({u,c='',bad,onBad})=>vid(u)?<video src={u} muted className={c}/>:bad?<div className={c+' bg-slate-100 text-slate-400 text-[10px] flex items-center justify-center text-center'}>missing</div>:<img src={u} alt="" className={c} onError={()=>onBad&&onBad(u)}/>;
export default function MediaPicker({name,value='',multiple=false,label='Choose image',onChange}){
  const [sel,setSel]=useState(String(value||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean)),[open,setOpen]=useState(false),[items,setItems]=useState([]),[tab,setTab]=useState('own'),[busy,setBusy]=useState(false),[bad,setBad]=useState({});
  const onBad=u=>setBad(b=>b[u]?b:{...b,[u]:1});
  const first=useRef(true);useEffect(()=>{if(first.current){first.current=false;return;}onChange&&onChange(sel.join('\n'));},[sel]);
  const load=async()=>{const r=await fetch('/api/media');const j=await r.json();setItems(j.items||[]);};
  useEffect(()=>{if(open)load();},[open]);
  async function up(e){setBusy(true);for(const f of e.target.files){const d=new FormData();d.append('file',f);const r=await fetch('/api/media',{method:'POST',body:d});if(!r.ok)alert((await r.json()).error);}setBusy(false);e.target.value='';load();}
  const pick=u=>setSel(multiple?(sel.includes(u)?sel.filter(x=>x!==u):[...sel,u]):[u]);
  const hasGal=items.some(i=>!i.own),show=items.filter(i=>(tab==='own')===i.own&&!bad[i.url]),hidden=items.filter(i=>(tab==='own')===i.own&&bad[i.url]).length;
  return <div><input type="hidden" name={name} value={sel.join('\n')}/>
    <div className="flex flex-wrap gap-2 mb-2">{sel.map(u=><div key={u} className="relative"><Th u={u} bad={bad[u]} onBad={onBad} c="w-16 h-16 object-cover rounded-lg border"/><button type="button" onClick={()=>setSel(sel.filter(x=>x!==u))} className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 text-xs">×</button></div>)}</div>
    <button type="button" onClick={()=>setOpen(true)} className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-lg px-4 py-2 text-sm text-blue-600 font-semibold">＋ {label}</button>
    {open&&typeof document!=='undefined'&&createPortal(<div className="fixed inset-0 z-[1000] bg-black/50 flex items-center justify-center p-4" onClick={e=>{if(e.target===e.currentTarget)setOpen(false);}}><div className="bg-white rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl">
      <div className="flex items-center gap-3 p-4 border-b"><b className="text-lg">Media library</b>{hasGal&&<div className="flex gap-1 text-sm">{[['own','My media'],['gal','Gallery']].map(([k,l])=><button type="button" key={k} onClick={()=>setTab(k)} className={`px-3 py-1 rounded-full ${tab===k?'bg-blue-600 text-white':'bg-slate-100'}`}>{l}</button>)}</div>}
        <label className="ml-auto bg-blue-600 text-white rounded-lg px-4 py-2 text-sm cursor-pointer font-semibold">{busy?'Uploading…':'⬆ Upload'}<input type="file" accept="image/*,video/mp4,video/webm" multiple className="hidden" onChange={up}/></label><button type="button" onClick={()=>setOpen(false)} className="text-xl px-2">✕</button></div>
      <div className="flex-1 min-h-0 overflow-y-auto p-4"><div className="grid grid-cols-3 md:grid-cols-5 gap-3 auto-rows-[7rem]">{show.map(i=><button type="button" key={i.id} onClick={()=>pick(i.url)} className={`relative h-28 rounded-lg overflow-hidden border-2 bg-slate-100 ${sel.includes(i.url)?'border-blue-600':'border-transparent'}`}><Th u={i.url} onBad={onBad} c="absolute inset-0 w-full h-full object-cover"/>{sel.includes(i.url)&&<span className="absolute top-1 right-1 bg-blue-600 text-white rounded-full w-5 h-5 text-xs">✓</span>}</button>)}{!show.length&&<p className="col-span-full text-center text-slate-500 py-10">No images yet. Click Upload.</p>}</div>{hidden>0&&<p className="text-xs text-slate-400 mt-3">{hidden} missing file(s) hidden.</p>}</div>
      <div className="p-4 border-t flex justify-between items-center"><span className="text-sm text-slate-500">{sel.length} selected</span><button type="button" onClick={()=>setOpen(false)} className="bg-slate-900 text-white rounded-lg px-5 py-2 text-sm font-semibold">Done</button></div></div></div>,document.body)}</div>;
}
