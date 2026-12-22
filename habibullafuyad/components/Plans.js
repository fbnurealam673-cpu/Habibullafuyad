import Link from 'next/link';
const arr=v=>{if(Array.isArray(v))return v;try{return JSON.parse(v)||[]}catch{return []}};
export default function Plans({items}){
  return <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{items.map(k=><div key={k.id} className="border rounded-2xl bg-white p-6 flex flex-col shadow-sm">
    {k.badge&&<span className="self-start text-xs font-bold bg-amber-100 text-amber-800 rounded-full px-3 py-1 mb-2">{k.badge}</span>}<b className="text-lg">{k.name}</b>{k.tagline&&<p className="text-sm text-gray-500">{k.tagline}</p>}
    <p className="mt-3">{k.old_price>0&&<s className="text-gray-400 mr-2">৳{k.old_price}</s>}<b className="text-3xl">{k.price>0?'৳'+k.price:'ফ্রি'}</b> <span className="text-sm text-gray-500">{k.period}</span></p>
    <ul className="mt-4 space-y-2 text-sm flex-1">{arr(k.features_en).map((x,i)=>x.startsWith('#')?<li key={i} className="font-bold">{x.slice(1)}</li>:x.startsWith('-')?<li key={i} className="text-gray-400 line-through">✕ {x.slice(1)}</li>:<li key={i}>✓ {x}</li>)}</ul>
    <Link href="/register" className="mt-5 text-center bg-[color:var(--ac)] text-white rounded-lg py-2.5 font-semibold">শুরু করুন</Link></div>)}</div>;
}
