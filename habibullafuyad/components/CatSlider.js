'use client';
import Link from 'next/link';import {useRef} from 'react';
export default function CatSlider({items}){
  const r=useRef(null),go=d=>r.current?.scrollBy({left:d*r.current.clientWidth*.8,behavior:'smooth'});
  const B=({d,c,l})=><button type="button" aria-label={l} onClick={()=>go(d)} className={`absolute ${c} top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border shadow text-xl`}>{d<0?'‹':'›'}</button>;
  return <div className="relative px-10"><B d={-1} c="left-0" l="Previous"/><div ref={r} className="flex gap-4 overflow-x-auto scroll-smooth [scrollbar-width:none]">
    {items.map(c=><Link key={c.slug} href={'/products?cat='+c.slug} className="shrink-0 w-28 sm:w-36 text-center"><img src={c.img} alt={c.label} loading="lazy" className="w-full aspect-square object-cover rounded-full border bg-gray-100"/><span className="block mt-2 text-sm font-semibold line-clamp-1">{c.label}</span></Link>)}</div><B d={1} c="right-0" l="Next"/></div>;
}
