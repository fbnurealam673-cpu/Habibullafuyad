import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import {gsc} from '@/lib/seo';import StoreFront from '@/components/StoreFront';
export async function generateMetadata({params}){const d=await getStore(params.slug);return d?{title:d.s.metaTitle||d.s.brand,description:d.s.metaDesc||d.s.sub||undefined,verification:gsc(d.s.gsc),icons:d.s.logo?{icon:d.s.logo}:undefined}:{};}
export const dynamic='force-dynamic';
export default async function Home({params,searchParams}){const d=await getStore(params.slug);if(!d)notFound();return <StoreFront s={d.s} products={d.products} q={searchParams.q||''}/>;}
