import {BRAND,CFG} from '@/lib/config';import Link from 'next/link';import {T} from '@/lib/lang';import Form from '@/components/Form';import PasswordInput from '@/components/PasswordInput';import {getSettings} from '@/lib/settings';
export const dynamic='force-dynamic';
const F='w-full border border-slate-300 rounded-xl pl-11 pr-4 py-3 text-sm bg-white shadow-sm placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500';
export default async function Login(){
  const t=T(),S=await getSettings(),name=S.site_name||BRAND;
  return <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
    <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white p-12 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl"/><div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-indigo-500/30 blur-3xl"/>
      <Link href="/" className="relative flex items-center gap-3 text-2xl font-bold">{S.logo?<img src={S.logo} alt="" className="h-10"/>:<span className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">▣</span>}{name}</Link>
      <div className="relative"><h2 className="text-4xl font-bold leading-tight">{t('আপনার অনলাইন ব্যবসা, এক জায়গা থেকে।','Run your online business from one place.')}</h2><ul className="mt-6 space-y-3 text-blue-100">{[t('অর্ডার ও পেমেন্ট ট্র্যাক করুন','Track orders and payments'),t('হাজারো প্রোডাক্ট থেকে বেছে নিন','Pick from thousands of products'),t('নিজের স্টোর, নিজের ডোমেইন','Your own store and domain')].map(x=><li key={x} className="flex gap-3"><span className="w-6 h-6 rounded-full bg-emerald-400/20 text-emerald-300 flex items-center justify-center text-sm">✓</span>{x}</li>)}</ul></div>
      <p className="relative text-sm text-blue-200/70">© {name}</p></div>
    <div className="flex items-center justify-center p-6"><div className="w-full max-w-md">
      <Link href="/" className="lg:hidden flex items-center justify-center gap-2 text-xl font-bold text-slate-800 mb-6">{S.logo?<img src={S.logo} alt="" className="h-9"/>:<span>▣</span>}{name}</Link>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8">
        <h1 className="text-3xl font-bold text-slate-900">{t('স্বাগতম 👋','Welcome back 👋')}</h1><p className="text-slate-500 mt-1 text-sm">{t('আপনার অ্যাকাউন্টে লগইন করুন','Sign in to your account')}</p>
        <Form action="login" className="space-y-4 mt-7">
          <label className="block"><span className="block text-sm font-semibold text-slate-700 mb-1.5">{t('ইমেইল বা ফোন','Email or phone')}</span><div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">✉</span><input name="id" required autoComplete="username" placeholder={t('ইমেইল বা ফোন নম্বর','you@example.com or 01XXXXXXXXX')} className={F}/></div></label>
          <label className="block"><span className="block text-sm font-semibold text-slate-700 mb-1.5">{t('পাসওয়ার্ড','Password')}</span><div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10">🔒</span><PasswordInput placeholder={t('আপনার পাসওয়ার্ড','Your password')} className={F}/></div></label>
          <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl py-3.5 shadow-lg shadow-blue-600/25 transition">{t('লগইন করুন','Login')} →</button></Form>
        <div className="flex items-center gap-3 my-6 text-xs text-slate-400"><span className="flex-1 h-px bg-slate-200"/>{t('অথবা','OR')}<span className="flex-1 h-px bg-slate-200"/></div>
        <Link href="/register" className="block text-center border-2 border-slate-200 hover:border-blue-500 hover:text-blue-600 rounded-xl py-3 font-semibold text-slate-700 transition">{t('নতুন সেলার অ্যাকাউন্ট খুলুন','Create a seller account')}</Link></div>
      <p className="text-center mt-5 text-sm"><Link href="/" className="text-slate-500 hover:text-blue-600">← {t('ওয়েবসাইটে ফিরে যান','Back to website')}</Link></p></div></div></div>;
}
