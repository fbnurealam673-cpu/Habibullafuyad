import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import StoreShell from '@/components/StoreShell';import CheckoutView from '@/components/CheckoutView';
export const dynamic='force-dynamic';
export default async function Checkout({params}){const d=await getStore(params.slug);if(!d)notFound();return <StoreShell s={d.s} groups={d.groups}><CheckoutView s={d.s} products={d.products}/></StoreShell>;}
