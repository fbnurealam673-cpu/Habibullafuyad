/* import {notFound} from 'next/navigation';import {getStore} from '@/lib/store';import StoreFront from '@/components/StoreFront';
export async function generateMetadata({params}){const d=await getStore(params.slug);return d?{title:d.s.metaTitle||d.s.brand,description:d.s.metaDesc||d.s.sub||undefined,icons:d.s.logo?{icon:d.s.logo}:undefined}:{};}
export const dynamic='force-dynamic';
export default async function Home({params,searchParams}){const d=await getStore(params.slug);if(!d)notFound();return <StoreFront s={d.s} products={d.products} q={searchParams.q||''}/>;}
*/

async function findStoreBySlugOrDomain(db, slugOrDomain) {
  const value = decodeURIComponent(slugOrDomain || "").trim().toLowerCase();
  if (!value) return null;

  const [rows] = await db.execute(
    `SELECT s.*, u.username
     FROM stores s
     LEFT JOIN users u ON u.id = s.user_id
     WHERE LOWER(s.subdomain) = ?
        OR LOWER(s.custom_domain) = ?
        OR LOWER(u.username) = ?
     LIMIT 1`,
    [value, value, value]
  );

  return rows[0] || null;
}
