import {getSettings} from '@/lib/settings';import Form from '@/components/Form';import MediaPicker from '@/components/MediaPicker';import {I,B} from '@/lib/ui';
export const dynamic='force-dynamic';
const G=({t,d,children})=><div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5"><b className="text-base">{t}</b>{d&&<p className="text-xs text-slate-500">{d}</p>}<div className="grid md:grid-cols-2 gap-4 mt-4">{children}</div></div>;
const L=({l,children,w=''})=><label className={`block text-xs font-semibold text-slate-600 ${w}`}><span className="block mb-1">{l}</span>{children}</label>;
export default async function Appearance(){
  const S=await getSettings();
  const T=(k,l,ph='',w='')=><L key={k} l={l} w={w}><input name={k} defaultValue={S[k]||''} placeholder={ph} className={I}/></L>;
  const C=(k,l,d)=><L key={k} l={l}><input name={k} type="color" defaultValue={S[k]||d} className="h-11 w-full rounded-lg border"/></L>;
  return <div className="max-w-4xl"><h1 className="text-2xl font-bold text-slate-800">Appearance & SEO</h1><p className="text-sm text-slate-500 mb-5">Customize the main website (landing page).</p>
    <Form action="admin" className="space-y-5"><input type="hidden" name="op" value="settings"/>
      <G t="Site identity">{T('site_name','Site name','My Website','md:col-span-2')}<L l="Logo"><MediaPicker name="logo" value={S.logo}/></L><L l="Icon (favicon)"><MediaPicker name="favicon" value={S.favicon}/></L></G>
      <G t="SEO" d="Shown in Google search results.">{T('meta_title','Meta title','','md:col-span-2')}<L l="Meta description" w="md:col-span-2"><textarea name="meta_description" rows={3} defaultValue={S.meta_description||''} className={I}/></L></G>
      <G t="Colors">{C('primary','Main (dark) color','#1e293b')}{C('accent','Accent (buttons) color','#f97316')}</G>
      <G t="Hero buttons" d="The main button opens Register or Login. The second button opens WhatsApp with this number."><L l="Main button opens"><select name="hero_btn1_link" defaultValue={S.hero_btn1_link||'register'} className={I}><option value="register">Register page</option><option value="login">Login page</option></select></L>{T('whatsapp','WhatsApp number','01XXXXXXXXX')}{T('whatsapp_msg','Message typed in WhatsApp','Hello, I want to know more','md:col-span-2')}{T('reg_tagline','Tagline on the register page','Open your store in just 2 minutes','md:col-span-2')}</G>
      <G t="Hero section">{T('hero_title','Hero title','','md:col-span-2')}{T('hero_sub','Hero subtitle','','md:col-span-2')}<L l="Hero background image" w="md:col-span-2"><MediaPicker name="hero_image" value={S.hero_image}/></L></G>
      <G t="Contact & footer">{T('phone','Hotline number')}{T('email','Email')}{T('address','Address','','md:col-span-2')}{T('footer_text','Copyright / footer text','','md:col-span-2')}</G>
      <G t="Domain & DNS" d="Shown in Vendors so you can tell vendors what to point their domain to.">{T('server_ip','Server IP (A record)')}{T('cname','CNAME target (www)')}{T('ns1','Nameserver 1')}{T('ns2','Nameserver 2')}</G>
      <button className={`${B} px-8`}>Save changes</button></Form></div>;
}
