'use client';
import {useState,useEffect} from 'react';
export default function MediaLibrary(){
  const [items,setItems]=useState([]),[busy,setBusy]=useState(false),[bad,setBad]=useState({});
  const load=async()=>{const r=await fetch('/api/media');const j=await r.json();setItems(j.items||[]);};
  useEffect(()=>{load();},[]);
  async function up(e){setBusy(true);for(const f of e.target.files){const d=new FormData();d.append('file',f);const r=await fetch('/api/media',{method:'POST',body:d});if(!r.ok)alert((await r.json()).error);}setBusy(false);e.target.value='';load();}
  async function del(id){if(!confirm('Delete this file?'))return;const r=await fetch('/api/media?id='+id,{method:'DELETE'});if(!r.ok)return alert((await r.json()).error);load();}
  const V=u=>/\.(mp4|webm)$/i.test(u);
  return <div><label className="inline-block bg-blue-600 text-white rounded-lg px-5 py-2.5 text-sm cursor-pointer font-semibold shadow-sm">{busy?'Uploading…':'⬆ Upload images / video'}<input type="file" accept="image/*,video/mp4,video/webm" multiple className="hidden" onChange={up}/></label>
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4 auto-rows-max">{items.map(i=><div key={i.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm"><div className="relative h-36 bg-slate-100">{V(i.url)?<video src={i.url} muted className="absolute inset-0 w-full h-full object-cover"/>:bad[i.url]?<div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">File missing</div>:<img src={i.url} alt="" className="absolute inset-0 w-full h-full object-cover" onError={()=>setBad(b=>({...b,[i.url]:1}))}/>}</div>
      <div className="p-2 text-xs flex justify-between items-center"><span className="truncate">{i.own?(i.name||'file'):'Shared gallery'}</span>{i.own&&<button onClick={()=>del(i.id)} className="text-red-600">Delete</button>}</div></div>)}</div>
    {!items.length&&<p className="text-slate-500 mt-6">No media yet.</p>}</div>;
}
