'use client';
import {useState,useEffect} from 'react';import Link from 'next/link';import {getCart,setCart} from '@/lib/cart';
const I='border rounded p-2 w-full text-sm';
export default function CheckoutView({s,products}){
  const c=s.color||'#1d4ed8',ms=s.pay.map(x=>{const [name,...r]=x.split(' ');return{name,num:r.join(' ')}});
  const [cart,setC]=useState({}),[buy,setBuy]=useState(false),[f,setF]=useState({name:'',phone:'',address:'',payer:'',trx:''}),[pm,setPm]=useState(ms[0]?.name||'COD'),[done,setDone]=useState(null);
  useEffect(()=>{const b=new URLSearchParams(location.search).get('buy');setBuy(!!b);setC(b?JSON.parse(sessionStorage.getItem('buy_'+s.slug)||'{}'):getCart(s.slug));},[s.slug]);
  const items=products.filter(p=>cart[p.id]),total=items.reduce((a,p)=>a+p.sell_price*cart[p.id],0),m=ms.find(x=>x.name===pm),mfs=/bkash|nagad/i.test(pm),set=k=>e=>setF({...f,[k]:e.target.value});
  async function go(e){e.preventDefault();
    const r=await fetch('/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,pay:pm,slug:s.slug,items:items.map(p=>({product:p.id,qty:cart[p.id]}))})}),j=await r.json();
    if(!r.ok)return alert(j.error);if(buy)sessionStorage.removeItem('buy_'+s.slug);else setCart(s.slug,{});setDone(j.id);}
  if(done)return <div className="max-w-xl mx-auto px-4 py-16 text-center"><div style={{color:c}} className="text-5xl">✓</div><h1 className="text-2xl font-bold mt-3">ধন্যবাদ! আপনার অর্ডার সম্পন্ন হয়েছে</h1><p className="mt-2 text-gray-600">Order #{done} — আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।</p><Link href="/" style={{background:c}} className="inline-block mt-6 text-white px-6 py-2.5">Continue shopping</Link></div>;
  if(!items.length)return <p className="text-center py-20 text-gray-500">Nothing to checkout. <Link href="/" style={{color:c}} className="underline">Go to shop</Link></p>;
  return <form onSubmit={go} className="max-w-4xl mx-auto px-3 sm:px-4 py-6 sm:py-8 grid md:grid-cols-2 gap-6 md:gap-8"><div className="space-y-3"><h1 className="text-xl font-bold">Billing details</h1>
    <input required placeholder="আপনার নাম / Name" value={f.name} onChange={set('name')} className={I}/><input required placeholder="Phone" value={f.phone} onChange={set('phone')} className={I}/><textarea required placeholder="Full address" value={f.address} onChange={set('address')} className={I}/></div>
    <div className="space-y-3"><h2 className="text-xl font-bold">Your order</h2>
      {items.map(p=><div key={p.id} className="flex justify-between text-sm"><span>{p.title_en} × {cart[p.id]}</span><b>{p.sell_price*cart[p.id]}৳</b></div>)}<p className="text-lg font-bold border-t pt-2">Total: {total}৳</p>
      <h3 className="font-bold pt-2">Payment gateway</h3>
      {ms.map(x=><label key={x.name} className="flex items-center gap-2 border rounded p-3 text-sm cursor-pointer"><input type="radio" name="pm" checked={pm===x.name} onChange={()=>setPm(x.name)}/><b>{/bkash/i.test(x.name)?'bKash':/nagad/i.test(x.name)?'Nagad':x.name==='COD'?'Cash on Delivery':x.name}</b></label>)}
      {mfs&&<div className="bg-gray-50 border rounded p-3 text-sm space-y-2"><p>{pm} <b>Send Money</b> করুন <b style={{color:c}}>{total}৳</b> এই নাম্বারে: <b>{m?.num}</b>, তারপর নিচে তথ্য দিন।</p><input required placeholder={`আপনার ${pm} নাম্বার`} value={f.payer} onChange={set('payer')} className={I}/><input required placeholder="Transaction ID (TrxID)" value={f.trx} onChange={set('trx')} className={I}/></div>}
      <button style={{background:c}} className="w-full text-white font-bold py-3">PLACE ORDER</button></div></form>;
}
