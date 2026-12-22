import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import StoreShell from '@/components/StoreShell';import ProductView from '@/components/ProductView';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){const d=await getStore(params.slug),p=d?.products.find(x=>String(x.id)===params.id);if(!p)return {};
  const title=p.meta_title||`${p.title_en} — ${d.s.brand}`,description=p.meta_description||String(p.description_en||'').slice(0,160)||undefined;return {title,description,openGraph:{title,description,images:/^https?:/.test(p.image)?[p.image]:undefined}};}
export default async function Product({params}){const d=await getStore(params.slug);const p=d?.products.find(x=>String(x.id)===params.id);if(!p)notFound();
  return <StoreShell s={d.s} groups={d.groups}><ProductView s={d.s} p={p}/></StoreShell>;}
