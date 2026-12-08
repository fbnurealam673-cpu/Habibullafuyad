import {BRAND,CFG} from '@/lib/config';import {notFound} from 'next/navigation';import {T} from '@/lib/lang';import {getSettings} from '@/lib/settings';import {getPage,getCats,latestProducts,searchProducts} from '@/lib/pages';import Blocks from '@/components/Blocks';import SiteShell from '@/components/SiteShell';
// Data the blocks need (settings, categories, product lists). Shared by pages and the home page's extra sections.
export async function blockCtx(blocks,sp={},base='/products'){
  const S=await getSettings(),t=T(),cats=await getCats(),ctx={S,t,cats,base};
  if(blocks.some(b=>b.type==='products'))ctx.products=await latestProducts('',40);
  if(blocks.some(b=>b.type==='productlist'))ctx.list=await searchProducts({q:sp.q,cat:sp.cat,page:sp.page});
  return ctx;
}
export async function pageMeta(slug){const p=await getPage(slug),S=await getSettings();if(!p)return {};return {title:`${p.title} — ${S.site_name||BRAND}`,description:p.meta_description||undefined};}
export default async function PageView({slug,sp={},base}){
  const p=await getPage(slug);if(!p||!p.is_published)notFound();
  const ctx=await blockCtx(p.blocks,sp,base||'/p/'+slug);
  return <SiteShell S={ctx.S}><Blocks blocks={p.blocks} ctx={ctx}/>{!p.blocks.length&&<p className="text-center text-gray-400 py-32">This page is empty.</p>}</SiteShell>;
}
