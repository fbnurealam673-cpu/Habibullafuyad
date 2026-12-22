'use client';
import {useState,useEffect} from 'react';import Link from 'next/link';import {getCart} from '@/lib/cart';import {sl} from '@/lib/slug';import DragScroll from './DragScroll';import Tracking from './Tracking';import {ids} from '@/lib/seo';
const Ico={
  fb:<svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8c-.3 0-1.3-.2-2.4-.2-2.5 0-4.2 1.5-4.2 4.3v2.6H7.5v3.3h2.8V22h3.2z"/></svg>,
  tt:<svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M16.6 2h-3.3v12.9a2.7 2.7 0 1 1-2.7-2.7c.3 0 .5 0 .8.1V8.9a6 6 0 1 0 5.2 5.9V8.5a7.2 7.2 0 0 0 4.2 1.4V6.6a4.2 4.2 0 0 1-4.2-4.6z"/></svg>,
  ig:<svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" className="fill-current"/></svg>};
const Social=({s,c})=>{const L=[['fb','Facebook',s.fb],['tt','TikTok',s.tt],['ig','Instagram',s.ig]].filter(x=>x[2]);
  return L.length?<div className="flex gap-2 mt-4">{L.map(([k,n,u])=><a key={k} href={u} target="_blank" rel="noopener noreferrer" aria-label={n} title={n} style={{background:c}} className="w-9 h-9 rounded-full text-white flex items-center justify-center hover:opacity-80">{Ico[k]}</a>)}</div>:null;};
export default function StoreShell({s,groups=[],children}){
  const c=s.color||'#1d4ed8',h=s.home?.foot||{},[n,setN]=useState(0);
  useEffect(()=>{const f=()=>setN(Object.values(getCart(s.slug)).reduce((a,b)=>a+b,0));f();window.addEventListener('cartchange',f);return()=>window.removeEventListener('cartchange',f);},[s.slug]);
  return <div className="bg-white text-gray-800 min-h-screen flex flex-col">
    <Tracking {...ids(s.track)}/>
    <header className="max-w-6xl mx-auto w-full px-3 sm:px-4 py-3 flex items-center gap-2 sm:gap-4">
      <Link href="/">{s.logo?<img src={s.logo} alt="" className="h-11 w-11 sm:h-14 sm:w-14 shrink-0 rounded-full object-cover"/>:<span style={{borderColor:c,color:c}} className="h-11 w-11 sm:h-14 sm:w-14 shrink-0 rounded-full border-4 flex items-center justify-center font-bold text-lg sm:text-xl">{(s.brand||'S')[0]}</span>}</Link>
      <form action="/" className="flex-1 min-w-0 flex rounded-full border-2 overflow-hidden" style={{borderColor:c}}><input name="q" placeholder="Search for products" className="flex-1 min-w-0 w-full px-3 sm:px-4 py-2 text-base sm:text-sm outline-none"/><button style={{background:c}} className="px-3 sm:px-4 shrink-0 text-white">🔍</button></form>
      <Link href="/cart" className="relative text-2xl shrink-0 pr-2">🛒<span style={{background:c}} className="absolute -top-1 -right-2 text-[10px] text-white rounded-full w-4 h-4 flex items-center justify-center">{n}</span></Link></header>
    <DragScroll className="max-w-6xl mx-auto w-full px-4 pb-2 flex gap-5 text-xs font-semibold border-b">{groups.map(g=><Link key={g} href={'/#'+sl(g)} className="whitespace-nowrap py-1.5">{g}</Link>)}{(s.pages||[]).map(pg=><Link key={pg.slug} href={'/page/'+pg.slug} className="whitespace-nowrap">{pg.title}</Link>)}</DragScroll>
    <main className="flex-1">{children}</main>
    <footer className="border-t-2 mt-8" style={{borderColor:c}}><div className="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-4 gap-8 text-xs">
      <div><b className="text-lg" style={{color:c}}>{s.brand}</b><p className="mt-3 text-gray-600">{s.footer}</p>{s.address&&<p className="mt-3">📍 {s.address}</p>}{s.phone&&<p className="mt-1">💬 WhatsApp: {s.phone}</p>}{s.email&&<p className="mt-1">✉ {s.email}</p>}<Social s={s} c={c}/></div>
      <div className={h.info===false?'hidden':''}><b className="text-lg">information</b>{(s.pages||[]).map(pg=><Link key={pg.slug} href={'/page/'+pg.slug} className="block mt-2">{pg.title}</Link>)}</div>
      <div className={h.shop===false?'hidden':''}><b className="text-lg">Shop By</b>{groups.map(g=><Link key={g} href={'/#'+sl(g)} className="block mt-2 hover:underline">{g}</Link>)}</div>
      <div className={h.support===false?'hidden':''}><b className="text-lg">Support</b>{['Support Center','Shipping','Payment','Order Tracking','How to Order'].map(x=><p key={x} className="mt-2">{x}</p>)}</div></div>
      <div style={{background:s.fcolor||c}} className={`${h.bar===false?'hidden ':''}text-white text-center text-sm py-3`}>Copyright 2026 © {s.brand} All rights reserved.</div></footer>
    {s.phone&&s.home?.wa!==false&&<a href={`https://wa.me/88${s.phone}`} target="_blank" className="fixed bottom-5 right-5 bg-green-500 text-white w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-lg">💬</a>}
  </div>;
}
