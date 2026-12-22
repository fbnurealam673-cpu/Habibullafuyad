'use client';
import Link from 'next/link';import {useEffect,useState} from 'react';
export default function Popup({p,delay}){
  const [on,set]=useState(false);
  useEffect(()=>{if(sessionStorage.getItem('pop'))return;const t=setTimeout(()=>{set(true);sessionStorage.setItem('pop','1');},delay*1000);return()=>clearTimeout(t);},[delay]);
  if(!on)return null;
  return <div onClick={()=>set(false)} className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"><div onClick={e=>e.stopPropagation()} className="relative bg-white text-gray-900 rounded-2xl w-full max-w-xs p-4 text-center shadow-2xl">
    <button type="button" aria-label="Close" onClick={()=>set(false)} className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-red-600 text-white text-lg">✕</button>
    <span className="text-xs font-bold text-red-600">🔥 ট্রেন্ডিং প্রোডাক্ট</span><img src={p.img} alt={p.alt} className="w-full aspect-square object-cover rounded-xl mt-2"/>
    <p className="font-semibold mt-3 line-clamp-2">{p.title}</p>{p.price>0&&<p className="text-2xl font-bold mt-1">৳{p.price}</p>}
    <Link href={'/product/'+p.id} onClick={()=>set(false)} className="block mt-3 bg-[color:var(--ac)] text-white rounded-lg py-2.5 font-semibold">প্রোডাক্ট দেখুন</Link></div></div>;
}
