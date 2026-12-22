import {BRAND} from '@/lib/config';import Link from 'next/link';import {query} from '@/lib/db';import {T} from '@/lib/lang';import {getSettings} from '@/lib/settings';import {D} from '@/lib/home';import {gsc} from '@/lib/seo';import {getCats} from '@/lib/pages';import {ensureCols} from '@/lib/ensure';import CatSlider from '@/components/CatSlider';import Plans from '@/components/Plans';import Branches from '@/components/Branches';import Anim from '@/components/Anim';import HeroArt from '@/components/HeroArt';import SiteShell from '@/components/SiteShell';import Blocks from '@/components/Blocks';import Reveal from '@/components/Reveal';import {getPage} from '@/lib/pages';import {blockCtx} from '@/components/PageView';
const W='max-w-[1400px] mx-auto px-4 sm:px-6';
const H=({a,b})=><div className="text-center mb-8"><h2 className="text-2xl md:text-3xl font-bold text-slate-900">{a}</h2><span className="block w-14 h-1 rounded-full bg-red-600 mx-auto mt-3"/><p className="text-sm text-gray-500 mt-3">{b}</p></div>;
function Video({title,url}){
  const u=String(url||'').trim(),yt=u.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/),file=/^(https?:\/\/|\/uploads\/)[^\s"']+\.(mp4|webm)(\?.*)?$/i.test(u);
  return <div className="rv rounded-2xl overflow-hidden border bg-white shadow-sm"><div className="aspect-video bg-slate-900 flex items-center justify-center text-white">
    {yt?<iframe className="w-full h-full" src={'https://www.youtube-nocookie.com/embed/'+yt[1]} title={title} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>
    :file?<video className="w-full h-full" src={u} controls preload="metadata" playsInline/>
    :<div className="text-center"><span className="inline-flex w-16 h-16 rounded-full bg-red-600 items-center justify-center text-2xl">▶</span><p className="text-sm text-slate-300 mt-3">ভিডিও শীঘ্রই আসছে</p></div>}</div>
    <p className="font-semibold p-4">{title}</p></div>;
}
export default async function HomeView({searchParams,only}){
  await ensureCols();const show=Math.min(480,Math.max(24,parseInt(searchParams?.show)||24));
  const [S,ps,hp]=await Promise.all([getSettings(),query('SELECT * FROM products WHERE is_active=1 ORDER BY '+(only==='products'?'(SELECT COUNT(*) FROM order_items o WHERE o.product_id=products.id) DESC,':'')+'id DESC LIMIT '+(show+1)),getPage('home').catch(()=>null)]);
  const t=T(),X=k=>S['h_'+k]||(Array.isArray(D[k])?t(D[k][0],D[k][1]):D[k]),on=id=>(!only||only===id)&&S['h_show_'+id]!=='0';
  const wn=String(S.whatsapp||'').replace(/\D/g,''),wa=wn?`https://wa.me/${wn.length===11&&wn[0]==='0'?'88'+wn:wn}${S.whatsapp_msg?'?text='+encodeURIComponent(S.whatsapp_msg):''}`:null;
  const hb=hp?.blocks||[],hctx=!only&&hb.length?await blockCtx(hb,{},'/products'):null,im=p=>String(p.image||'').split(/[\n,]+/)[0];
  const ticks=String(X('ticker_text')).split('|').map(x=>x.trim()).filter(Boolean);
  const rows=await getCats(),imgs=await query('SELECT category_id,MAX(id) id FROM products WHERE is_active=1 GROUP BY category_id'),
    pics=imgs.length?await query('SELECT category_id,image FROM products WHERE id IN ('+imgs.map(()=>'?').join(',')+')',imgs.map(x=>x.id)):[];
  const cats=rows.filter(c=>c.n>0).map(c=>({slug:c.slug,label:t(c.name_bn||c.name_en,c.name_en),img:String(pics.find(x=>x.category_id===c.id)?.image||'').split(/[\n,]+/)[0]||'/uploads/gallery-1.svg'}));
  const plans=await query('SELECT * FROM packages WHERE is_active=1 ORDER BY sort_order,id').catch(()=>[]);
  const br=[1,2,3,4,5,6,7,8].map(i=>({name:X('br'+i+'n'),addr:X('br'+i+'a')||'',man:X('br'+i+'m'),phone:X('br'+i+'p')||'',map:X('br'+i+'g')})).filter(b=>b.name);
  const vl=String(X('vbox_l'));
  return <SiteShell S={S}><Reveal/><Anim/>
    {!only&&<section style={S.hero_image?{backgroundImage:`url(${S.hero_image})`,backgroundSize:'cover',backgroundPosition:'center'}:undefined} className="relative overflow-hidden bg-[color:var(--pr)] text-white flex items-center lg:min-h-[640px]"><div className={`${W} relative z-10 grid lg:grid-cols-2 gap-8 items-center py-14 md:py-20 w-full`}>
      <div className="hero-in"><span className="inline-block text-xs border border-white/20 bg-white/10 rounded-full px-3 py-1 mb-3">{X('hero_badge')}</span>
        <h1 className="text-3xl md:text-4xl xl:text-5xl font-bold !leading-snug">{S.hero_title||'পণ্য না কিনেই শুরু করুন আপনার অনলাইন ব্যবসা'}</h1><p className="text-base text-gray-300 mt-3">{S.hero_sub||'নিজের স্টোর থেকে আয়ের নতুন পথ।'}</p>
        <div className="flex flex-wrap gap-3 mt-5"><Link href={S.hero_btn1_link==='login'?'/login':'/register'} className="bg-red-600 hover:bg-red-700 transition hover:-translate-y-0.5 rounded-lg px-6 py-3 font-semibold">{X('hero_btn1')}</Link>
          {wa&&<a href={wa} target="_blank" rel="noopener noreferrer" className="border border-white/30 hover:bg-white/10 transition rounded-lg px-6 py-3">{X('hero_btn2')}</a>}</div>
        <p className="text-xs text-gray-400 mt-3">{X('hero_note')}</p>
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-5 max-w-lg">{[1,2,3].map(i=><div key={i} className="bg-white/10 border border-white/10 rounded-lg px-3 py-2"><b className="text-xl">{X('s'+i+'n')}</b><p className="text-xs text-gray-300">{X('s'+i+'l')}</p></div>)}</div></div>
      <div className="hidden sm:block w-full max-w-[380px] mx-auto"><HeroArt t={t}/></div></div></section>}
    {on('ticker')&&ticks.length>0&&<div className="ticker bg-red-600 text-white py-2.5 overflow-hidden"><div className="ticker-track">{[0,1].map(n=><div key={n} aria-hidden={n===1} className="ticker-group">{[0,1,2].flatMap(r=>ticks.map((x,i)=><span key={r+'-'+i} className="px-6 text-sm font-semibold whitespace-nowrap">★ {x}</span>))}</div>)}</div></div>}
    {!only&&cats.length>0&&<section className={`${W} py-10`}><H a={t('প্রোডাক্ট ক্যাটাগরি','Product categories')} b=""/><CatSlider items={cats}/></section>}
    {on('products')&&<section id="new" className="bg-gray-50 py-12"><div className={W}><H a={X('new_t')} b={X('new_s')}/>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">{ps.slice(0,show).map(p=><div key={p.id} className="rv card flex flex-col bg-white rounded-xl border p-2.5"><Link href={'/product/'+p.id} className="block overflow-hidden rounded-lg"><img loading="lazy" decoding="async" src={im(p)} alt={p.image_alt||p.title_bn||p.title_en} loading="lazy" className="w-full aspect-square object-cover"/></Link>
        <Link href={'/product/'+p.id} className="text-sm font-semibold mt-2 line-clamp-2 min-h-[2.5rem]">{p.title_bn||p.title_en}</Link><Link href="/register" className="block mt-2 text-center bg-[color:var(--pr)] hover:bg-red-600 transition text-white rounded-lg text-sm py-2">দাম দেখুন</Link></div>)}</div>
      {!ps.length&&<p className="text-center text-gray-500">এখনো কোনো প্রোডাক্ট যোগ করা হয়নি।</p>}
      <div className="flex flex-wrap justify-between gap-3 mt-8"><div>{ps.length>show&&<Link href={(only?'/top-selling':'/')+'?show='+(show+24)} scroll={false} className="inline-block bg-slate-900 text-white rounded-full px-8 py-2.5 text-sm font-semibold">{t('আরও দেখুন','Load more')}</Link>}</div><Link href="/products" className="inline-block border-2 border-slate-900 hover:bg-slate-900 hover:text-white transition rounded-full px-8 py-2.5 text-sm font-semibold">সব প্রোডাক্ট দেখুন</Link></div></div></section>}
    {on('video')&&<section id="video" className={`${W} py-12`}><H a={X('video_t')} b={X('video_s')}/><div className="grid md:grid-cols-2 gap-5 items-stretch"><Video title={X('v1t')} url={X('v1u')}/><div className="rounded-2xl border bg-white shadow-sm p-8 flex flex-col justify-center items-start"><h3 className="text-2xl font-bold">{X('vbox_t')}</h3><p className="mt-3 text-gray-600 whitespace-pre-line">{X('vbox_d')}</p><Link href={/^(\/|https?:)/.test(vl)?vl:'/register'} className="mt-5 bg-[color:var(--ac)] text-white rounded-lg px-6 py-3 font-semibold">{X('vbox_b')}</Link></div></div></section>}
    {on('features')&&<section className={`${W} py-10`}><H a={X('feat_t')} b={X('feat_s')}/><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map(i=><div key={i} className="rv card border rounded-xl p-5 bg-white"><div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-lg">{['📦','🌐','🔀','💳'][i-1]}</div><b className="block mt-3">{X('f'+i+'t')}</b><p className="text-sm text-gray-500 mt-1">{X('f'+i+'d')}</p></div>)}</div></section>}
    {on('plans')&&plans.length>0&&<section id="packages" className={`${W} py-12`}><H a={X('plan_t')} b=""/><Plans items={plans}/></section>}
    {on('branch')&&br.length>0&&<section id="branches" className="bg-slate-50 py-12"><div className={W}><H a={X('br_t')} b=""/><Branches items={br}/></div></section>}
    {on('faq')&&<section id="faq" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12"><H a={X('faq_t')} b=""/>{[1,2,3,4,5].map(i=><details key={i} open={i===1} className="rv border rounded-lg px-4 py-3 mb-2 bg-white"><summary className="font-semibold cursor-pointer">{X('q'+i)}</summary><p className="text-sm text-gray-500 mt-2">{X('a'+i)}</p></details>)}</section>}
    {on('cta')&&<section className="max-w-[1400px] mx-auto px-4 sm:px-6 pb-12"><div className="bg-[color:var(--pr)] rounded-2xl text-center text-white py-12"><h2 className="text-3xl font-bold">{X('cta_t')}</h2><p className="text-sm text-gray-300 mt-2">{X('cta_s')}</p><Link href="/register" className="inline-block mt-6 bg-[color:var(--ac)] rounded-full px-8 py-3 font-semibold">{X('cta_b')}</Link></div></section>}
    {hctx&&<Blocks blocks={hb} ctx={hctx}/>}
  </SiteShell>;
}
