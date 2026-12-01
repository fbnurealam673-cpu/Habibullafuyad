import {BRAND} from '@/lib/config';import {getSettings} from '@/lib/settings';import Link from 'next/link';import {query} from '@/lib/db';import Form from '@/components/Form';
export const dynamic='force-dynamic';
const F='w-full border border-gray-200 rounded-lg px-3 py-3 text-sm bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500';
const L=({c,r=1})=><label className="block text-sm font-semibold mb-1.5 mt-4">{c}{r?<span className="text-red-500"> *</span>:null}</label>;
export default async function Register(){
  const S=await getSettings(),brandName=S.site_name||BRAND;
  const ds=await query('SELECT * FROM districts ORDER BY name_en'),pk=await query('SELECT * FROM packages WHERE is_active=1 ORDER BY sort_order');
  return <div className="min-h-screen bg-gradient-to-br from-blue-700 via-blue-700 to-indigo-900 px-4 py-10">
    <div className="mx-auto w-fit bg-white/10 rounded-2xl px-5 py-3 flex items-center gap-3 text-white"><span className="w-10 h-10 rounded-lg bg-white text-blue-700 flex items-center justify-center text-xl">🏪</span><div><b className="block leading-tight">{brandName}</b><span className="text-xs italic">{S.reg_tagline||'মাত্র ২ মিনিটে আপনার স্টোর চালু করুন'}</span></div></div>
    <div className="bg-white rounded-3xl max-w-3xl mx-auto mt-8 p-8 shadow-xl">
      <h1 className="text-2xl font-bold">সেলার অ্যাকাউন্ট তৈরি করুন</h1><p className="text-sm text-gray-500">ফ্রি সাবডোমেইন স্টোরফ্রন্ট, ইম্পোর্ট করার জন্য হাজারো প্রোডাক্ট — কোনো ইনভেন্টরি লাগবে না।</p>
      <Form action="register">
        <div className="grid md:grid-cols-2 gap-x-4"><div><L c="আপনার নাম"/><input name="name" required placeholder="পুরো নাম" className={F}/></div>
          <div><L c="ফোন"/><div className="flex"><span className="border border-r-0 border-gray-200 bg-gray-50 rounded-l-lg px-3 flex items-center text-sm font-semibold">+88</span><input name="phone" required placeholder="01XXXXXXXXX" className={F+' rounded-l-none'}/></div></div>
          <div><L c="ইমেইল"/><input name="email" type="email" required placeholder="you@example.com" className={F}/></div>
          <div><L c="পাসওয়ার্ড"/><input name="password" type="password" required minLength={8} placeholder="কমপক্ষে ৮ অক্ষর" className={F}/></div></div>
        <L c="স্টোরের নাম"/><input name="store" required placeholder="যেমন: Save71" className={F}/>
        <L c="রেফারেল সেলার আইডি (ঐচ্ছিক)" r={0}/><input name="ref" placeholder="যে সেলার আপনাকে রেফার করেছেন তার স্টোর আইডি (যেমন: save71)" className={F}/><p className="text-[11px] text-gray-400 mt-1">রেফারকারী সেলার কমিশন পাবেন।</p>
        <L c="ব্রাঞ্চ"/><select name="district" required className={F}><option value="">ব্রাঞ্চ বেছে নিন</option>{ds.map(d=><option key={d.id} value={d.id}>{d.name_bn} ({d.name_en})</option>)}</select><p className="text-[11px] text-gray-400 mt-1">আপনার হাব ব্রাঞ্চ নির্বাচন করুন।</p>
        <L c="প্ল্যান বেছে নিন" r={0}/><div className="flex flex-wrap gap-3">{pk.map((k,i)=><label key={k.id} className="relative w-56 border-2 border-gray-200 rounded-xl p-4 cursor-pointer has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50"><input type="radio" name="package" value={k.id} defaultChecked={i===0} className="sr-only"/><span className="absolute -top-2.5 right-3 bg-yellow-400 text-[10px] font-bold rounded-full px-2 py-0.5">জনপ্রিয়</span><b className="block text-sm leading-snug">{k.name}</b><span className="block mt-3"><s className="text-xs text-gray-400">৳{k.old_price}</s> <b className="text-xl">৳{k.price}</b><span className="text-xs text-gray-400">/বছর</span></span></label>)}</div>
        <button className="w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg py-3">আমার স্টোর তৈরি করুন</button></Form>
      <p className="text-center text-sm text-gray-600 mt-6">ইতিমধ্যে অ্যাকাউন্ট আছে? <Link href="/login" className="text-blue-600 font-semibold">সাইন ইন করুন</Link></p></div></div>;
}
