import Link from 'next/link';import {query} from '@/lib/db';
// Left dark panel + right form area, used by the login and register pages.
export default async function AuthShell({S,name,action,children}){
  const [c]=await query('SELECT COUNT(*) n FROM products WHERE is_active=1');
  const bn=n=>Number(n).toLocaleString('bn-BD'),phone=S.phone;
  const chips=['বিনিয়োগ লাগে না','রেডি স্টক','সারা দেশে ডেলিভারি','নিজের ব্র্যান্ডে শপ','নিজের ডোমেইন'];
  const help=phone?<>হেল্পলাইন <a href={'tel:'+phone} className="font-semibold underline">{phone}</a></>:null;
  return <div className="min-h-screen lg:grid lg:grid-cols-[minmax(340px,29%)_1fr] bg-[#fafaf7] text-[#141414]">
    <aside className="hidden lg:flex flex-col justify-between bg-[#141414] text-white p-12">
      <div><Link href="/" className="inline-block border border-white/25 rounded-full px-3 py-1.5 text-sm font-semibold">{name}</Link>
        <h2 className="text-4xl font-semibold leading-snug mt-8">স্টক বা কোনো পুঁজি ছাড়াই নিজের অনলাইন শপ শুরু করুন</h2>
        <p className="text-gray-300 mt-6 leading-7">রেডি স্টকের প্রোডাক্ট নিজের ব্র্যান্ডে বিক্রি করুন। স্টক, প্যাকিং আর ডেলিভারি আমরা করি।</p>
        <div className="flex flex-wrap gap-2 mt-6">{chips.map(x=><span key={x} className="bg-white/10 rounded-lg px-3 py-1.5 text-sm">{x}</span>)}</div>
        <div className="border-t border-white/15 mt-8 pt-6 flex gap-10">
          {Number(c.n)>0&&<div><b className="text-2xl">{bn(c.n)}</b><p className="text-xs text-gray-400 mt-1">রেডি প্রোডাক্ট</p></div>}
          <div><b className="text-2xl">৬৪</b><p className="text-xs text-gray-400 mt-1">জেলায় ডেলিভারি</p></div></div></div>
      <p className="text-sm text-gray-300 mt-8">{help}</p></aside>
    <main className="px-4 py-8"><div className="w-full max-w-[592px] mx-auto">
      <div className="flex items-center justify-between"><Link href="/" className="text-2xl font-semibold text-[#d9610d] flex items-center gap-2">{S.logo?<img src={S.logo} alt="" className="h-9"/>:null}{name}</Link>
        <Link href={action[0]} className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm font-semibold bg-white">{action[1]}</Link></div>
      {children}
      <p className="text-center text-sm text-gray-600 mt-6">{help}</p></div></main></div>;
}
