'use client';
import {useState} from 'react';import {useRouter} from 'next/navigation';import {getCart,setCart} from '@/lib/cart';
export default function ProductView({s,p}){
  const [q,setQ]=useState(1),[k,setK]=useState(0),r=useRouter(),c=s.color||'#1d4ed8',d=p.suggested_price>p.sell_price?Math.round(100-p.sell_price*100/p.suggested_price):0;
  const add=()=>{const k=getCart(s.slug);k[p.id]=(k[p.id]||0)+q;setCart(s.slug,k);r.push('/cart');};
  const buy=()=>{sessionStorage.setItem('buy_'+s.slug,JSON.stringify({[p.id]:q}));r.push('/checkout?buy=1');};
  return <div className="max-w-5xl mx-auto px-4 py-8 grid md:grid-cols-2 gap-8">
    <div><img src={p.images[k]||p.image} alt={p.image_alt||p.title_en} className="w-full aspect-square object-cover rounded"/>{p.images.length>1&&<div className="flex gap-2 mt-2">{p.images.map((u,j)=><img key={j} src={u} alt={`${p.image_alt||p.title_en} ${j+1}`} onClick={()=>setK(j)} className="w-16 h-16 object-cover rounded cursor-pointer border-2" style={{borderColor:j===k?c:"transparent"}}/>)}</div>}</div>
    <div><h1 className="text-2xl font-bold">{p.title_en}</h1><p className="text-sm text-gray-400 mt-1">{p.cat}</p>
      <p className="mt-3 text-2xl">{d>0&&<s className="text-gray-400 text-lg">{p.suggested_price}.00৳ </s>}<b style={{color:c}}>{p.sell_price}.00৳</b>{d>0&&<span style={{background:c}} className="ml-2 text-white text-xs rounded-full px-2 py-0.5">-{d}%</span>}</p>
      <div className="flex items-center gap-3 mt-5"><span className="text-sm">Quantity</span><button onClick={()=>setQ(Math.max(1,q-1))} className="border w-8 h-8">−</button><b>{q}</b><button onClick={()=>setQ(q+1)} className="border w-8 h-8">＋</button></div>
      <div className="flex gap-3 mt-5"><button onClick={add} style={{borderColor:c,color:c}} className="flex-1 border-2 font-bold py-3">ADD TO CART</button><button onClick={buy} style={{background:c}} className="flex-1 text-white font-bold py-3">BUY NOW</button></div>
      <p className="mt-6 text-sm text-gray-600 whitespace-pre-line">{p.description_en}</p></div></div>;
}
