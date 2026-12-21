import {redirect} from 'next/navigation';import {query} from '@/lib/db';import {getSession} from '@/lib/auth';import Form from '@/components/Form';import {I,B} from '@/lib/ui';
export const dynamic='force-dynamic';
export default async function Admin(){
  const me=await getSession();if(me?.role!=='admin')redirect('/login');
  const ss=await query('SELECT s.id,s.slug,s.approval_status,u.name,u.phone FROM stores s JOIN users u ON u.id=s.owner_id ORDER BY s.id DESC');
  const [c]=await query('SELECT COUNT(*) n FROM orders');
  return <div className="max-w-5xl mx-auto p-6 space-y-8"><div className="flex justify-between"><h1 className="text-2xl font-semibold">Admin Panel (orders: {c.n})</h1><Form action="logout"><button className="text-red-600">Logout</button></Form></div>
    <section><h2 className="font-semibold mb-2">Sellers</h2><table className="w-full bg-white text-sm"><tbody>{ss.map(s=><tr key={s.id} className="border-b"><td className="p-2">{s.slug}</td><td>{s.name}</td><td>{s.phone}</td><td>{s.approval_status}</td><td>{s.approval_status!=='approved'&&<Form action="approve"><input type="hidden" name="id" value={s.id}/><button className={B}>Approve</button></Form>}</td></tr>)}</tbody></table></section>
    <section><h2 className="font-semibold mb-2">Add product</h2><Form action="newp" className="grid md:grid-cols-3 gap-3 bg-white p-4 rounded shadow">
      <input name="en" required placeholder="Title (English)" className={I}/><input name="bn" placeholder="Title (Bangla)" className={I}/><input name="img" placeholder="Image URL" className={I}/>
      <input name="w" type="number" required placeholder="Wholesale price" className={I}/><input name="s" type="number" placeholder="Suggested price" className={I}/><button className={B}>Add</button></Form></section></div>;
}
