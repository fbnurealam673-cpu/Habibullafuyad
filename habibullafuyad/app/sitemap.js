import {headers} from 'next/headers';import {query} from '@/lib/db';
export const dynamic='force-dynamic';
export default async function sitemap(){const b='https://'+headers().get('host');
  const [p,g]=await Promise.all([query('SELECT id FROM products WHERE is_active=1 ORDER BY id DESC LIMIT 5000').catch(()=>[]),import('@/lib/pages').then(m=>m.menuPages()).catch(()=>[])]);
  return ['','/products','/top-selling','/videos','/faq','/become-seller','/contact',...g.map(x=>'/p/'+x.slug),...p.map(x=>'/product/'+x.id)].map(u=>({url:b+u}));}
