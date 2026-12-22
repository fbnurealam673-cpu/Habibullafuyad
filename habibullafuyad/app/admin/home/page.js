import {getSettings} from '@/lib/settings';import Form from '@/components/Form';import {GROUPS} from '@/lib/home';import {I,B} from '@/lib/ui';
export const dynamic='force-dynamic';
export default async function HomeEditor(){
  const S=await getSettings();
  return <div className="max-w-4xl"><h1 className="text-2xl font-bold text-slate-800">Home page</h1><p className="text-sm text-slate-500 mb-5">Edit every text on the main home page and show or hide each section. Leave a box empty to keep the default text. Colors, logo and hero image are in <b>Appearance & SEO</b>.</p>
    <Form action="admin" className="space-y-5"><input type="hidden" name="op" value="settings"/>
      {GROUPS.map(([id,t,rows])=><div key={id} className="bg-white border border-slate-200 rounded-xl shadow-sm p-5"><div className="flex items-center justify-between"><b>{t}</b>{id!=='hero'&&<select name={'h_show_'+id} defaultValue={S['h_show_'+id]||'1'} className="border rounded-lg p-1.5 text-sm"><option value="1">Show section</option><option value="0">Hide section</option></select>}</div>
        <div className="grid md:grid-cols-2 gap-3 mt-3">{rows.map(([k,l,d])=><label key={k} className="text-xs font-semibold text-slate-600"><span className="block mb-1">{l}</span>{k==='vbox_d'?<textarea name={'h_'+k} rows={5} defaultValue={S['h_'+k]||''} placeholder={d} className={I}/>:<input name={'h_'+k} defaultValue={S['h_'+k]||''} placeholder={Array.isArray(d)?d[0]:d} className={I}/>}</label>)}</div></div>)}
      <button className={`${B} px-8`}>Save home page</button></Form></div>;
}
