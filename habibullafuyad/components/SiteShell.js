import {BRAND,CFG} from '@/lib/config';import Link from 'next/link';import {T} from '@/lib/lang';import Form from '@/components/Form';import {getSettings} from '@/lib/settings';import {getCats,menuPages} from '@/lib/pages';import MobileMenu from '@/components/MobileMenu';
// Header (with Category dropdown) + footer of the main website. Shared by the home page, contact, all products and every builder page.
const W='max-w-[1400px] mx-auto px-4 sm:px-6';
export default async function SiteShell({children,S}){
  S=S||await getSettings();const t=T();
  let cats=[],pages=[];try{cats=await getCats();}catch{}pages=await menuPages();
  const PHONE=S.phone||CFG.phone,MAIL=S.email||CFG.email,nm=c=>t(c.name_bn||c.name_en,c.name_en);
  const links=[['/#new',t('টপ সেলিং প্রোডাক্ট','Top Selling Products')],['/products',t('সব প্রোডাক্ট','All Products')],['/register',t('সেলার হোন','Become a Seller')],['/#price',t('অ্যাকাডেমি','Academy')],['/#faq',t('জিজ্ঞাসা','FAQ')],['/contact',t('যোগাযোগ','Contact')],...pages.map(p=>['/p/'+p.slug,p.title])];
  return <div className="bg-white" style={{'--pr':S.primary||'#1e293b','--ac':S.accent||'#f97316'}}>
    <header className="bg-[color:var(--pr)] text-white text-sm relative z-40"><div className={`${W} flex items-center gap-2 sm:gap-6 py-2.5 md:py-3`}>
      <Link href="/" className="text-lg sm:text-xl font-bold flex items-center min-w-0 truncate">{S.logo?<img src={S.logo} alt="" className="h-7 sm:h-8 inline-block mr-1"/>:<span className="text-[color:var(--ac)] mr-1">▣</span>} {S.site_name||BRAND}</Link>
      <nav className="hidden md:flex items-center gap-6 flex-1 ml-4">
        <div className="relative group"><button type="button" className="flex items-center gap-1 py-2">{t('ক্যাটাগরি','Category')} <span className="text-[10px]">▾</span></button>
          <div className="absolute left-0 top-full hidden group-hover:block group-focus-within:block"><div className="bg-white text-slate-800 rounded-xl shadow-2xl border w-64 max-h-96 overflow-y-auto py-2"><Link href="/products" className="flex justify-between px-4 py-2 font-semibold hover:bg-slate-50">{t('সব প্রোডাক্ট','All products')}</Link>{cats.map(c=><Link key={c.id} href={'/products?cat='+c.slug} className="flex justify-between gap-3 px-4 py-2 hover:bg-slate-50"><span>{nm(c)}</span><span className="text-xs text-slate-400">{c.n}</span></Link>)}{!cats.length&&<p className="px-4 py-2 text-slate-400">—</p>}</div></div></div>
        {links.map(([h,l])=><Link key={h} href={h} className="whitespace-nowrap">{l}</Link>)}</nav>
      <Form action="lang" className="ml-auto shrink-0"><input type="hidden" name="l" value={t('en','bn')}/><button>{t('EN','বাংলা')} ▾</button></Form>
      <span className="hidden lg:block bg-[color:var(--ac)] rounded-full px-3 py-1 whitespace-nowrap">Hotline: {PHONE}</span><Link href="/login" className="hidden md:block">Login</Link><Link href="/register" className="bg-white text-slate-900 rounded-full px-3.5 sm:px-4 py-1.5 text-[13px] sm:text-sm font-semibold whitespace-nowrap shrink-0"><span className="sm:hidden">{t('রেজিস্টার','Register')}</span><span className="hidden sm:inline">Start Selling</span></Link>
      <MobileMenu cats={cats.map(c=>({id:c.id,slug:c.slug,n:c.n,label:nm(c)}))} links={links} L={{category:t('ক্যাটাগরি','Category'),all:t('সব প্রোডাক্ট','All products'),login:t('লগইন','Login'),register:t('রেজিস্টার','Register')}}/></div>
</header>
    {children}
    <footer id="foot" className="bg-gradient-to-r from-[color:var(--pr)] via-[color:var(--pr)] to-[color:var(--ac)] text-gray-300 text-sm py-12"><div className={`${W} grid md:grid-cols-4 gap-8`}>
      <div><b className="text-white text-xl">{S.site_name||BRAND}</b><p className="mt-3">{S.address||CFG.address}</p><p className="mt-2">{PHONE}</p><p>{MAIL}</p></div>
      <div><b className="text-white">প্রয়োজনীয় লিংক</b><p className="mt-2 space-y-1"><Link href="/#new" className="block">অ্যাকাডেমি</Link><Link href="/#price" className="block">প্রাইসিং</Link><Link href="/#faq" className="block">সাধারণ জিজ্ঞাসা</Link><Link href="/products" className="block">{t('সব প্রোডাক্ট','All products')}</Link><Link href="/contact" className="block">{t('যোগাযোগ','Contact us')}</Link>{pages.map(p=><Link key={p.slug} href={'/p/'+p.slug} className="block">{p.title}</Link>)}</p></div>
      <div><b className="text-white">কুইক লিংক</b><p className="mt-2 space-y-1"><Link href="/register" className="block">রেজিস্টার</Link><Link href="/login" className="block">লগইন</Link></p></div><div><b className="text-white">আমাদের সাথে থাকুন</b></div></div><p className="text-center mt-8 text-xs">{S.footer_text||`কপিরাইট © ${new Date().getFullYear()} — ${S.site_name||BRAND}`}</p></footer></div>;
}
