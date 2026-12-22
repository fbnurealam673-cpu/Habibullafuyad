'use client';
import {useState,useEffect} from 'react';import Link from 'next/link';import StoreShell from './StoreShell';import DragScroll from './DragScroll';import {sl,orderGroups} from '@/lib/slug';
const HH={m:'min-h-[320px] md:min-h-[420px]',l:'min-h-[400px] md:min-h-[560px]',xl:'min-h-[460px] md:min-h-[700px]'};
function Hero({s,c,hc}){
  const imgs=s.heroList||[],[i,setI]=useState(0);
  useEffect(()=>{if(imgs.length<2)return;const t=setInterval(()=>setI(x=>(x+1)%imgs.length),4000);return()=>clearInterval(t)},[imgs.length]);
  const cur=imgs[i],vid=/\.(mp4|webm)(\?|$)/i.test(cur||'');
  return <section style={{backgroundColor:c}} className={`relative text-white overflow-hidden flex items-center ${HH[hc.h]||HH.l}`}>
    {vid?<video key={cur} src={cur} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover"/>:cur&&<div key={cur} style={{backgroundImage:`url(${cur})`}} className="absolute inset-0 bg-cover bg-center"/>}
    <div style={{background:`linear-gradient(90deg,${c}cc,transparent)`}} className="absolute inset-0"/>
    <div className="relative w-full max-w-6xl mx-auto px-4 py-12"><h1 className="text-3xl sm:text-4xl md:text-6xl font-bold max-w-2xl leading-tight">{s.title||`Welcome to ${s.brand}`}</h1>{s.sub&&<p className="mt-4 max-w-xl text-base md:text-lg opacity-90">{s.sub}</p>}
      <div className="flex flex-wrap gap-3 mt-6"><a href={'#'+sl(s._first||'')} style={{color:c}} className="inline-block bg-white rounded-lg px-6 py-3 font-semibold">{hc.btn||'Shop Now →'}</a>{hc.contact&&s.phone&&<a href={`https://wa.me/88${s.phone}`} target="_blank" className="inline-block border-2 border-white rounded-lg px-6 py-3 font-semibold">Contact us</a>}</div>
      {imgs.length>1&&<div className="flex gap-2 mt-6">{imgs.map((_,j)=><button key={j} onClick={()=>setI(j)} aria-label={'Slide '+(j+1)} className={`w-2.5 h-2.5 rounded-full ${j===i?'bg-white':'bg-white/40'}`}/>)}</div>}</div></section>;
}
export default function StoreFront({s,products,q=''}){
  const hm=s.home||{},hc={show:hm.hero?.show!==false,h:hm.hero?.h||'l',btn:hm.hero?.btn,contact:hm.hero?.contact!==false},cf=hm.cats||{};
  const tk=s.ticker?.length?s.ticker:[s.footer||s.title||s.brand],row=[...tk,...tk,...tk,...tk],c=s.color||'#1d4ed8',groups=orderGroups(products,hm),list=products.filter(p=>p.title_en.toLowerCase().includes(q.toLowerCase()));
  return <StoreShell s={s} groups={groups}>
    <style>{`@keyframes mq{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
    {hc.show&&<Hero s={{...s,_first:groups[0]}} c={c} hc={hc}/>}
    {hm.ticker!==false&&<div style={{background:c}} className="overflow-hidden text-white text-sm py-2"><div className="flex w-max" style={{animation:'mq 30s linear infinite'}}>{[0,1].map(h=><div key={h} className="flex gap-16 pr-16">{row.map((t,i)=><span key={i} className="whitespace-nowrap">● {t}</span>)}</div>)}</div></div>}
    {groups.map((g,gi)=>{const it=list.filter(p=>p.cat===g),o=cf[g]||{},grid=o.layout==='grid';return it.length>0&&<section id={sl(g)} key={g} className={`scroll-mt-4 ${gi%2?'bg-gray-50 py-8':'py-8'}`}><div className="max-w-6xl mx-auto px-4"><h2 style={{borderColor:c}} className="text-xl font-bold inline-block border-b-2 pb-1 mb-4">{o.title||g}</h2>
      {(()=>{const cards=it.map(p=>{const d=p.suggested_price>p.sell_price?Math.round(100-p.sell_price*100/p.suggested_price):0;
        return <div key={p.id} className={grid?'min-w-0':'min-w-[160px] w-[160px] sm:min-w-[190px] sm:w-[190px] shrink-0'}><Link href={`/product/${p.id}`} className="block relative"><img loading="lazy" decoding="async" src={p.image} alt={p.image_alt||p.title_en} draggable={false} className="w-full aspect-square object-cover"/>{d>0&&<span style={{background:c}} className="absolute top-2 left-2 text-white text-[10px] font-bold rounded-full w-9 h-9 flex items-center justify-center">-{d}%</span>}</Link>
          <Link href={`/product/${p.id}`} className="block text-sm mt-2 truncate">{p.title_en}</Link><p className="text-[11px] text-gray-400">{g}</p><p className="text-xs">{d>0&&<s className="text-gray-400">{p.suggested_price}.00৳ </s>}<b style={{color:c}}>{p.sell_price}.00৳</b></p>
          <Link href={`/product/${p.id}`} style={{background:c}} className="block text-center w-full mt-2 text-white text-[11px] font-bold py-2">ADD TO CART</Link></div>;});
        return grid?<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">{cards}</div>:<DragScroll className="flex gap-4 pb-3">{cards}</DragScroll>;})()}</div></section>;})}
    {!list.length&&<p className="text-center py-20 text-gray-500">No products found.</p>}
  </StoreShell>;
}
