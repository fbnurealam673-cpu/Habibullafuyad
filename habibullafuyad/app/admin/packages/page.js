import {query} from '@/lib/db';import {ensurePk} from '@/lib/ensurePk';import Form from '@/components/Form';import {I,B} from '@/lib/ui';
export const dynamic='force-dynamic';
const arr=v=>{if(Array.isArray(v))return v;try{return JSON.parse(v)||[]}catch{return []}};
const F=({l,children,w=''})=><label className={`block text-xs font-semibold text-slate-600 ${w}`}><span className="block mb-1">{l}</span>{children}</label>;
export default async function Packages(){
  await ensurePk();const ps=await query('SELECT * FROM packages ORDER BY sort_order,id');
  return <div className="max-w-4xl space-y-5"><div><h1 className="text-3xl font-bold text-slate-800">Packages</h1><p className="text-sm text-slate-500 mt-1">The plans shown on the home page and the register page. Leave features empty to use the default list.</p></div>
    {ps.map(k=><Form key={k.id} action="admin" className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 grid md:grid-cols-2 gap-4"><input type="hidden" name="op" value="package"/><input type="hidden" name="id" value={k.id}/>
      <F l="Package name" w="md:col-span-2"><input name="name" required defaultValue={k.name} className={I}/></F>
      <F l="Price (৳)"><input name="price" type="number" required defaultValue={k.price} className={I}/></F><F l="Old price (৳, crossed out)"><input name="old_price" type="number" defaultValue={k.old_price||''} className={I}/></F>
      <F l="Badge text"><input name="badge" defaultValue={k.badge||''} placeholder="Most popular" className={I}/></F><F l="Period text"><input name="period" defaultValue={k.period||''} placeholder="/year" className={I}/></F>
      <F l="Short line under the name" w="md:col-span-2"><input name="tagline" defaultValue={k.tagline||''} className={I}/></F>
      <F l="Description" w="md:col-span-2"><textarea name="description" rows={3} defaultValue={k.description||''} className={I}/></F>
      <F l="Features (one per line — start a line with # to make a heading)" w="md:col-span-2"><textarea name="features" rows={8} defaultValue={arr(k.features_en).join('\n')} className={I}/></F>
      <F l="Show on website"><select name="active" defaultValue={k.is_active?'1':'0'} className={I}><option value="1">Show</option><option value="0">Hide</option></select></F><F l="Order"><input name="sort" type="number" defaultValue={k.sort_order||0} className={I}/></F>
      <button className={`${B} md:col-span-2`}>Save package</button></Form>)}</div>;
}
