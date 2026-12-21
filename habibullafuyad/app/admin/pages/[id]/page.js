import {notFound} from 'next/navigation';import {getPageById,getCats,latestProducts,searchProducts} from '@/lib/pages';import {getSettings} from '@/lib/settings';import PageBuilder from '@/components/PageBuilder';
export const dynamic='force-dynamic';
export default async function Builder({params}){
  const p=await getPageById(params.id);if(!p)notFound();
  const [S,cats,products,list]=await Promise.all([getSettings(),getCats(),latestProducts('',40),searchProducts({per:8})]);
  return <PageBuilder key={p.id} page={{id:p.id,slug:p.slug,title:p.title,kind:p.kind,blocks:p.blocks,show_in_menu:p.show_in_menu,is_published:p.is_published,meta_description:p.meta_description}} cats={cats.map(c=>({id:c.id,slug:c.slug,name_en:c.name_en,name_bn:c.name_bn,n:Number(c.n)}))} products={JSON.parse(JSON.stringify(products))} S={{primary:S.primary,accent:S.accent,phone:S.phone,email:S.email,address:S.address}} list={{...JSON.parse(JSON.stringify(list)),items:JSON.parse(JSON.stringify(list.items))}}/>;
}
