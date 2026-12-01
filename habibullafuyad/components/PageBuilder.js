'use client';
import {useState,useMemo} from 'react';import Link from 'next/link';import Blocks from '@/components/Blocks';import MediaPicker from '@/components/MediaPicker';import {BLOCKS,TYPES,COMMON} from '@/lib/blocks-def';
const uid=()=>Math.random().toString(36).slice(2,9);
const IN='border border-slate-300 rounded-lg p-2 w-full bg-white text-sm focus:outline-none focus:border-blue-500';
const clone=o=>JSON.parse(JSON.stringify(o));
function Field({f,val,set,cats}){
  const [k,l,kind,opt]=f;
  const lab=<span className="block text-xs font-semibold text-slate-600 mb-1">{l}</span>;
  if(kind==='image')return <div>{lab}<MediaPicker name={'_'+k} value={val||''} label="Choose image" onChange={v=>set(k,v)}/></div>;
  if(kind==='textarea')return <label className="block">{lab}<textarea rows={4} value={val||''} onChange={e=>set(k,e.target.value)} className={IN}/></label>;
  if(kind==='color')return <label className="block">{lab}<div className="flex gap-2"><input type="color" value={val||'#ffffff'} onChange={e=>set(k,e.target.value)} className="h-9 w-14 rounded border cursor-pointer"/><button type="button" onClick={()=>set(k,'')} className="text-xs text-slate-500 underline">reset</button></div></label>;
  if(kind==='select')return <label className="block">{lab}<select value={val??''} onChange={e=>set(k,e.target.value)} className={IN}>{opt.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>;
  if(kind==='cat')return <label className="block">{lab}<select value={val||''} onChange={e=>set(k,e.target.value)} className={IN}><option value="">All categories</option>{cats.map(c=><option key={c.id} value={c.slug}>{c.name_en}</option>)}</select></label>;
  if(kind==='number')return <label className="block">{lab}<input type="number" value={val??''} onChange={e=>set(k,e.target.value)} className={IN}/></label>;
  if(kind==='items'){const items=val||[],up=(i,kk,v)=>set(k,items.map((x,j)=>j===i?{...x,[kk]:v}:x)),mv=(i,d)=>{const a=[...items],j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];set(k,a);};
    return <div>{lab}<div className="space-y-3">{items.map((it,i)=><div key={i} className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2"><div className="flex items-center text-xs text-slate-500"><b>#{i+1}</b><span className="ml-auto flex gap-2"><button type="button" onClick={()=>mv(i,-1)}>↑</button><button type="button" onClick={()=>mv(i,1)}>↓</button><button type="button" onClick={()=>set(k,items.filter((_,j)=>j!==i))} className="text-red-600">✕</button></span></div>
      {opt.map(sf=><Field key={sf[0]} f={sf} val={it[sf[0]]} set={(kk,v)=>up(i,kk,v)} cats={cats}/>)}</div>)}</div>
      <button type="button" onClick={()=>set(k,[...items,{...f[4]}])} className="mt-2 text-sm text-blue-600 font-semibold">＋ Add item</button></div>;}
  return <label className="block">{lab}<input value={val||''} onChange={e=>set(k,e.target.value)} className={IN}/></label>;
}
export default function PageBuilder({page,cats,products,S,list}){
  const [blocks,setBlocks]=useState(page.blocks),[sel,setSel]=useState(null),[tab,setTab]=useState('add'),[title,setTitle]=useState(page.title),[slug,setSlug]=useState(page.slug),[menu,setMenu]=useState(!!page.show_in_menu),[pub,setPub]=useState(!!page.is_published),[meta,setMeta]=useState(page.meta_description||''),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[dirty,setDirty]=useState(false);
  const custom=page.kind==='custom',url=page.slug==='home'?'/':page.slug==='contact'||page.slug==='products'?'/'+page.slug:'/p/'+page.slug;
  const ch=f=>{setBlocks(f);setDirty(true);setMsg('');};
  const add=t=>{const b={id:uid(),type:t,props:clone(BLOCKS[t].def)};if(t==='contact'){b.props.phone=S.phone||'';b.props.email=S.email||'';b.props.address=S.address||'';}const i=sel==null?blocks.length:sel+1;ch([...blocks.slice(0,i),b,...blocks.slice(i)]);setSel(i);setTab('edit');};
  const move=(i,d)=>{const j=i+d;if(j<0||j>=blocks.length)return;const a=[...blocks];[a[i],a[j]]=[a[j],a[i]];ch(a);setSel(j);};
  const del=i=>{ch(blocks.filter((_,j)=>j!==i));setSel(null);setTab('add');};
  const dup=i=>{const b={...clone(blocks[i]),id:uid()};ch([...blocks.slice(0,i+1),b,...blocks.slice(i+1)]);setSel(i+1);};
  const setProp=(k,v)=>ch(blocks.map((b,i)=>i===sel?{...b,props:{...b.props,[k]:v}}:b));
  const B=sel!=null?blocks[sel]:null;
  const ctx=useMemo(()=>({S,cats,products,list,base:'#',t:(b)=>b}),[S,cats,products,list]);
  async function save(){setBusy(true);setMsg('');try{const r=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'savepage',id:page.id,title,slug,menu,pub,meta,blocks:JSON.stringify(blocks)})}),j=await r.json();if(!r.ok)setMsg('⚠ '+(j.error||'Error'));else{setMsg('✓ Saved');setDirty(false);if(j.slug)setSlug(j.slug);}}catch(e){setMsg('⚠ '+e.message);}setBusy(false);}
  return <div className="-m-2">
    <div className="sticky top-14 z-20 bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-3 flex flex-wrap items-center gap-3 mb-4">
      <Link href="/admin/pages" className="text-sm text-slate-500 hover:text-blue-600">← Pages</Link>
      <input value={title} onChange={e=>{setTitle(e.target.value);setDirty(true);}} className={IN+' !w-64 font-semibold'} placeholder="Page title"/>
      {custom&&<span className="flex items-center text-sm text-slate-500">/p/<input value={slug} onChange={e=>{setSlug(e.target.value);setDirty(true);}} className={IN+' !w-36 !p-1.5'}/></span>}
      {custom&&<label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={menu} onChange={e=>{setMenu(e.target.checked);setDirty(true);}}/>Show in menu</label>}
      <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={pub} onChange={e=>{setPub(e.target.checked);setDirty(true);}}/>Published</label>
      <span className={`text-sm ml-auto ${msg.startsWith('⚠')?'text-red-600':'text-emerald-600'}`}>{msg||(dirty?'Unsaved changes':'')}</span>
      <a href={url} target="_blank" className="text-sm text-blue-600 font-semibold">↗ View</a>
      <button onClick={save} disabled={busy} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl px-6 py-2 text-sm font-semibold shadow disabled:opacity-60">{busy?'Saving…':'Save page'}</button></div>
    <div className="flex gap-4 items-start">
      <aside className="w-80 shrink-0 bg-white border border-slate-200 rounded-2xl shadow-sm sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto">
        <div className="flex border-b text-sm font-semibold">{[['add','＋ Add block'],['edit','✎ Edit block'],['seo','SEO']].map(([k,l])=><button key={k} onClick={()=>setTab(k)} className={`flex-1 py-3 ${tab===k?'text-blue-600 border-b-2 border-blue-600':'text-slate-500'}`}>{l}</button>)}</div>
        <div className="p-4">
          {tab==='add'&&<><p className="text-xs text-slate-500 mb-3">{sel==null?'New blocks are added at the bottom.':'New block goes below the selected block.'}</p><div className="grid grid-cols-2 gap-2">{TYPES.map(t=><button key={t} onClick={()=>add(t)} className="border border-slate-200 hover:border-blue-500 hover:bg-blue-50 rounded-xl p-3 text-center text-xs font-semibold"><span className="block text-2xl mb-1">{BLOCKS[t].icon}</span>{BLOCKS[t].label}</button>)}</div></>}
          {tab==='edit'&&(B?<div key={B.id} className="space-y-3"><div className="flex items-center"><b>{BLOCKS[B.type].icon} {BLOCKS[B.type].label}</b><button onClick={()=>setSel(null)} className="ml-auto text-xs text-slate-500">deselect</button></div>
            {BLOCKS[B.type].fields.map(f=><Field key={f[0]} f={f} val={B.props[f[0]]} set={setProp} cats={cats}/>)}
            {B.type!=='spacer'&&<details className="border-t pt-3"><summary className="text-sm font-semibold cursor-pointer text-slate-600">Style (colors & spacing)</summary><div className="space-y-3 mt-3">{COMMON.filter(f=>!(B.type==='hero'&&f[0]==='py')).map(f=><Field key={f[0]} f={f} val={B.props[f[0]]} set={setProp} cats={cats}/>)}</div></details>}</div>
            :<p className="text-sm text-slate-500">Click a block on the page to edit it.</p>)}
          {tab==='seo'&&<label className="block"><span className="block text-xs font-semibold text-slate-600 mb-1">Meta description (Google)</span><textarea rows={4} value={meta} onChange={e=>{setMeta(e.target.value);setDirty(true);}} className={IN}/></label>}
        </div></aside>
      <div className="flex-1 min-w-0"><div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" style={{'--pr':S.primary||'#1e293b','--ac':S.accent||'#f97316'}} onClickCapture={e=>{if(e.target.closest('a,button,summary'))e.preventDefault();}} onSubmitCapture={e=>e.preventDefault()}>
        {!blocks.length&&<div className="py-32 text-center text-slate-400"><div className="text-5xl">🧱</div><p className="mt-2 font-semibold">This page is empty</p><p className="text-sm">Choose a block on the left to start designing.</p></div>}
        {blocks.map((b,i)=><div key={b.id} onClick={()=>{setSel(i);setTab('edit');}} className={`relative group cursor-pointer outline-2 -outline-offset-2 ${sel===i?'outline outline-blue-500':'hover:outline hover:outline-blue-300'}`}>
          <div className={`absolute top-2 right-2 z-10 flex gap-1 bg-slate-900 text-white rounded-lg text-xs shadow-lg ${sel===i?'':'hidden group-hover:flex'}`}><span className="px-2 py-1.5 opacity-70">{BLOCKS[b.type].label}</span>{[['↑',()=>move(i,-1)],['↓',()=>move(i,1)],['⧉',()=>dup(i)],['✕',()=>del(i)]].map(([l,f])=><button key={l} onClick={e=>{e.stopPropagation();f();}} className="px-2 py-1.5 hover:bg-white/20 rounded">{l}</button>)}</div>
          <div className="pointer-events-auto"><Blocks blocks={[b]} ctx={ctx}/></div></div>)}</div>
        <p className="text-xs text-slate-400 mt-3 text-center">Click any block to edit it · use ↑ ↓ to reorder · remember to press <b>Save page</b></p></div></div></div>;
}
