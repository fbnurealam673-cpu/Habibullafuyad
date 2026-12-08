'use client';
import {useState,useEffect} from 'react';import Link from 'next/link';import {getCart,setCart} from '@/lib/cart';
export default function CartView({s,products}){
  const [cart,setC]=useState({}),c=s.color||'#1d4ed8';
  useEffect(()=>setC(getCart(s.slug)),[s.slug]);
  const upd=(id,d)=>{const k={...cart},n=(k[id]||0)+d;if(n>0)k[id]=n;else delete k[id];setC(k);setCart(s.slug,k);};
  const items=products.filter(p=>cart[p.id]),total=items.reduce((a,p)=>a+p.sell_price*cart[p.id],0);
  return <div className="max-w-3xl mx-auto px-4 py-8"><h1 className="text-2xl font-bold mb-4">Shopping Cart</h1>
    {!items.length?<p className="text-gray-500">Your cart is empty. <Link href="/" style={{color:c}} className="underline">Continue shopping</Link></p>:<>
      {items.map(p=><div key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b py-3"><img src={p.image} alt="" className="w-16 h-16 object-cover rounded"/><Link href={`/product/${p.id}`} className="flex-1 min-w-[140px] text-sm">{p.title_en}<br/><b style={{color:c}}>{p.sell_price}৳</b></Link>
        <button onClick={()=>upd(p.id,-1)} className="border w-9 h-9">−</button><b>{cart[p.id]}</b><button onClick={()=>upd(p.id,1)} className="border w-9 h-9">＋</button><b className="w-20 text-right">{p.sell_price*cart[p.id]}৳</b><button onClick={()=>upd(p.id,-cart[p.id])} className="text-red-600">✕</button></div>)}
      <p className="text-right text-xl font-bold mt-4">Total: {total}৳</p><Link href="/checkout" style={{background:c}} className="block text-center text-white font-bold py-3 mt-4">PROCEED TO CHECKOUT</Link></>}</div>;
}
