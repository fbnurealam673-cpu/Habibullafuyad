import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import StoreShell from '@/components/StoreShell';import CartView from '@/components/CartView';
export const dynamic='force-dynamic';
export default async function Cart({params}){const d=await getStore(params.slug);if(!d)notFound();return <StoreShell s={d.s} groups={d.groups}><CartView s={d.s} products={d.products}/></StoreShell>;}
