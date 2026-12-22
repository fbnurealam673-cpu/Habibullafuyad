import {notFound} from 'next/navigation';import Link from 'next/link';import {query} from '@/lib/db';import {T} from '@/lib/lang';import {ensureCols} from '@/lib/ensure';import SiteShell from '@/components/SiteShell';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){await ensureCols();const [p]=await query('SELECT * FROM products WHERE id=? AND is_active=1',[params.id]);if(!p)return {};
  const title=p.meta_title||p.title_bn||p.title_en,description=p.meta_description||String(p.description_en||'').slice(0,160)||undefined,img=String(p.image||'').split(/[\n,]+/)[0];
  return {title,description,openGraph:{title,description,images:/^https?:/.test(img)?[img]:undefined}};}
const L=v=>String(v||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
export default async function Product({params}){
  await ensureCols();const t=T(),[p]=await query('SELECT p.*,c.name_en cat_en,c.name_bn cat_bn,c.slug cat_slug FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.id=? AND p.is_active=1',[params.id]);if(!p)notFound();
  let g=p.gallery;if(typeof g==='string')try{g=JSON.parse(g)}catch{g=[]};const gal=[...new Set([...L(p.image),...(Array.isArray(g)?g:[])])].filter(Boolean);
  return <SiteShell><main className="max-w-[1100px] mx-auto px-6 py-10 grid md:grid-cols-2 gap-8">
    <div><img src={gal[0]||'/uploads/gallery-1.svg'} alt={p.image_alt||p.title_bn||p.title_en} className="w-full aspect-square object-cover rounded-xl border"/>{gal.length>1&&<div className="grid grid-cols-5 gap-2 mt-3">{gal.slice(1,11).map((u,i)=><img key={i} src={u} alt={`${p.image_alt||p.title_en} ${i+2}`} className="aspect-square object-cover rounded border"/>)}</div>}</div>
    <div>{p.cat_en&&<Link href={'/products?cat='+p.cat_slug} className="text-xs text-gray-500">{t(p.cat_bn||p.cat_en,p.cat_en)}</Link>}<h1 className="text-2xl font-bold mt-1">{t(p.title_bn||p.title_en,p.title_en)}</h1>
      <span className={`inline-block mt-2 text-xs text-white rounded px-2 py-0.5 ${p.in_stock?'bg-emerald-700':'bg-gray-500'}`}>{p.in_stock?'In stock':'Out of stock'}</span>
      <p className="mt-4 text-sm text-gray-600 whitespace-pre-line">{p.description_en}</p>
      <p className="mt-4 text-sm text-gray-500">{t('হোলসেল দাম ও লাভ দেখতে রেজিস্টার করুন।','Register to see wholesale price and profit.')}</p>
      <Link href="/register" className="inline-block mt-3 bg-[color:var(--ac)] text-white rounded-lg px-6 py-2.5 text-sm font-semibold">{t('এই প্রোডাক্ট বিক্রি করুন →','Register to sell this →')}</Link>
      <Link href="/products" className="block mt-4 text-sm text-[color:var(--pr)]">← {t('সব প্রোডাক্ট','All products')}</Link></div></main></SiteShell>;
}
