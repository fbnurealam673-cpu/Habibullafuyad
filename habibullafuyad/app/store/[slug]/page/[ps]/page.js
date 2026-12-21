import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import StoreShell from '@/components/StoreShell';
export const dynamic='force-dynamic';
export default async function Pg({params}){const d=await getStore(params.slug);const pg=d?.s.pages.find(x=>x.slug===params.ps);if(!pg)notFound();
  return <StoreShell s={d.s} groups={d.groups}><div className="max-w-3xl mx-auto px-4 py-10"><h1 className="text-2xl font-bold mb-4">{pg.title}</h1><p className="whitespace-pre-line text-gray-700">{pg.content}</p></div></StoreShell>;}
