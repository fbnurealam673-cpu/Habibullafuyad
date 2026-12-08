import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import StoreShell from '@/components/StoreShell';import ProductView from '@/components/ProductView';
export const dynamic='force-dynamic';
export default async function Product({params}){const d=await getStore(params.slug);const p=d?.products.find(x=>String(x.id)===params.id);if(!p)notFound();
  return <StoreShell s={d.s} groups={d.groups}><ProductView s={d.s} p={p}/></StoreShell>;}
