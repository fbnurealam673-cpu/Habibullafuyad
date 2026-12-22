'use client';
import {useEffect,useRef,useState} from 'react';
export default function Gallery({images,alt}){
  const [bad,setBad]=useState([]),[sel,setSel]=useState(images[0]),box=useRef(null);
  const drop=u=>setBad(b=>b.includes(u)?b:[...b,u]);
  // catches images that failed before React loaded
  useEffect(()=>{box.current?.querySelectorAll('img[data-u]').forEach(i=>{if(i.complete&&!i.naturalWidth)drop(i.dataset.u)})},[]);
  const ok=images.filter(u=>!bad.includes(u)),main=ok.includes(sel)?sel:ok[0]||'/uploads/gallery-1.svg';
  return <div ref={box}><img src={main} alt={alt} onError={()=>drop(main)} className="w-full aspect-square object-contain rounded-xl border"/>
    {ok.length>1&&<div className="grid grid-cols-5 gap-2 mt-3">{ok.map((u,i)=><button type="button" key={u} onClick={()=>setSel(u)} className={`rounded border-2 overflow-hidden ${u===main?'border-[color:var(--ac)]':'border-transparent'}`}><img loading="lazy" decoding="async" data-u={u} src={u} alt={`${alt} ${i+1}`} onError={()=>drop(u)} className="w-full aspect-square object-cover"/></button>)}</div>}</div>;
}
