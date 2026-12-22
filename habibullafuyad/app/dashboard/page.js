import Link from 'next/link';
import {redirect} from 'next/navigation';
import {query} from '@/lib/db';
import {getSession} from '@/lib/auth';
import {ensureCols} from '@/lib/ensure';
import Form from '@/components/Form';
import ImageField from '@/components/ImageField';
import MediaLibrary from '@/components/MediaLibrary';
import {I,B} from '@/lib/ui';
export const dynamic='force-dynamic';

const TABS=[['overview','Overview','🏠'],['orders','Orders','🧾'],['products','Products','📦'],['design','Store design','🎨'],['home','Home page','🏡'],['payment','Payment','💳'],['social','Social & contact','🔗'],['pages','Menu pages','📄'],['media','Media','🖼'],['domain','Domain & SEO','🌐']];
const ST=[['pending','Pending'],['confirmed','Confirmed'],['shipped','Shipped'],['delivered','Complete'],['cancelled','Cancel']];
const BG={pending:'bg-amber-100 text-amber-700',confirmed:'bg-sky-100 text-sky-700',shipped:'bg-indigo-100 text-indigo-700',delivered:'bg-emerald-100 text-emerald-700',cancelled:'bg-rose-100 text-rose-700'};
const list=v=>String(v||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
const taka=n=>'৳'+Number(n||0).toLocaleString('en-US');
const when=d=>{const x=new Date(d);return x.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})+' · '+x.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});};

const Card=({t,d,children,className=''})=><section className={`bg-white border border-slate-200 rounded-2xl shadow-sm p-6 ${className}`}>{t&&<h2 className="font-bold text-lg text-slate-800">{t}</h2>}{d&&<p className="text-sm text-slate-500 mt-0.5">{d}</p>}<div className={t?'mt-5':''}>{children}</div></section>;
const Field=({l,children,w='',hint})=><label className={`block text-sm font-semibold text-slate-700 ${w}`}><span className="block mb-1.5">{l}</span>{children}{hint&&<span className="block text-xs font-normal text-slate-400 mt-1">{hint}</span>}</label>;
const Head=({t,d})=><div className="mb-6"><h1 className="text-2xl md:text-3xl font-bold text-slate-900">{t}</h1>{d&&<p className="text-slate-500 mt-1">{d}</p>}</div>;
const Hidden=({op,id,name='id'})=><><input type="hidden" name="op" value={op}/>{id!=null&&<input type="hidden" name={name} value={id}/>}</>;
const Badge=({s})=><span className={`text-xs font-bold rounded-full px-3 py-1 ${BG[s]||'bg-slate-100 text-slate-600'}`}>{(ST.find(x=>x[0]===s)||[0,s])[1]}</span>;

function Orders({os,items,limit}){
  const rows=limit?os.slice(0,limit):os;
  if(!rows.length)return <Card><div className="text-center py-10"><div className="text-5xl">🧾</div><p className="font-semibold mt-2">No orders yet</p><p className="text-sm text-slate-500">When a customer orders from your website, it will appear here.</p></div></Card>;
  return <div className="space-y-4">{rows.map(o=>{const its=items.filter(i=>i.order_id===o.id),qty=its.reduce((a,i)=>a+i.qty,0),mfs=/bkash|nagad/i.test(o.payment_method||'');
    return <div key={o.id} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 px-5 py-3 bg-slate-50 border-b border-slate-200"><b className="text-lg">Order #{o.id}</b><span className="text-xs text-slate-500">{when(o.created_at)}</span><span className="ml-auto"><Badge s={o.status}/></span></div>
      <div className="grid lg:grid-cols-3 gap-6 p-5">
        <div className="lg:col-span-1"><p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-2">Ordered products ({qty} pcs)</p>
          <div className="space-y-3">{its.map(i=><div key={i.id} className="flex items-center gap-3"><img src={list(i.image)[0]||''} alt="" className="w-14 h-14 rounded-xl object-cover bg-slate-100 border"/><div className="min-w-0 flex-1"><p className="font-semibold text-sm truncate">{i.title}</p><p className="text-xs text-slate-500">{taka(i.sell_price)} each</p></div><div className="text-right"><span className="inline-block bg-blue-600 text-white text-xs font-bold rounded-lg px-2 py-1">Qty {i.qty}</span><p className="text-sm font-bold mt-1">{taka(i.sell_price*i.qty)}</p></div></div>)}</div>
          <p className="flex justify-between border-t mt-3 pt-3 font-bold"><span>Total</span><span className="text-blue-700 text-lg">{taka(o.total)}</span></p></div>
        <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-2">Customer</p><p className="font-semibold">{o.customer_name}</p><a href={'tel:'+o.customer_phone} className="text-blue-600 text-sm block mt-0.5">📞 {o.customer_phone}</a><p className="text-sm text-slate-600 mt-2">📍 {o.customer_address}</p></div>
        <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-2">Payment</p><p className="font-semibold">{o.payment_method}</p>{mfs&&<div className="text-sm text-slate-600 mt-1 space-y-0.5"><p>TrxID: <b className="text-slate-800">{o.payment_trx||'—'}</b></p><p>Sender: <b className="text-slate-800">{o.payer_number||'—'}</b></p></div>}
          <Form action="seller" className="flex gap-2 mt-4"><Hidden op="status" id={o.id}/><select name="status" defaultValue={o.status} className="flex-1 border border-slate-300 rounded-lg p-2 text-sm bg-white">{ST.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><button className={B}>Update</button></Form></div>
      </div></div>;})}</div>;
}

export default async function Dashboard({searchParams}){
  const me=await getSession();if(me?.role!=='seller')redirect('/login');
  await ensureCols();
  const tab=TABS.some(t=>t[0]===searchParams?.tab)?searchParams.tab:'overview';
  const [s]=await query('SELECT * FROM stores WHERE owner_id=?',[me.id]);
  const root=process.env.ROOT_DOMAIN||'localhost:3000',url=`http://${s.slug}.${root}`,c=s.primary_color||'#1d4ed8';
  const os=await query('SELECT * FROM orders WHERE store_id=? ORDER BY id DESC LIMIT 100',[s.id]);
  const items=os.length?await query('SELECT oi.*,COALESCE(sp.title,p.title_en) title,COALESCE(sp.image,p.image) image FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id LEFT JOIN store_products sp ON sp.product_id=p.id AND sp.store_id=o.store_id WHERE o.store_id=? AND oi.order_id IN (SELECT id FROM (SELECT id FROM orders WHERE store_id=? ORDER BY id DESC LIMIT 100) x)',[s.id,s.id]):[];
  const ps=tab==='products'?await query('SELECT p.*,sp.sell_price,sp.title t,sp.image i,sp.description d,sp.meta_title mt,sp.meta_description md,sp.image_alt ia FROM products p LEFT JOIN store_products sp ON sp.product_id=p.id AND sp.store_id=? WHERE p.is_active=1 ORDER BY (sp.sell_price IS NULL),p.id DESC',[s.id]):[];
  const pgs=tab==='pages'?await query('SELECT * FROM store_pages WHERE store_id=? ORDER BY id',[s.id]):[];
  const cats=tab==='home'?(await query("SELECT DISTINCT COALESCE(c.name_bn,c.name_en,'Products') cat FROM store_products sp JOIN products p ON p.id=sp.product_id LEFT JOIN categories c ON c.id=p.category_id WHERE sp.store_id=?",[s.id])).map(r=>r.cat):[];
  const hm=(()=>{try{return s.home_json?JSON.parse(s.home_json):{}}catch{return {}}})(),Sel=(n,v)=><select name={n} defaultValue={v} className={I}><option value="1">Show</option><option value="0">Hide</option></select>;
  const [{n:mine}]=await query('SELECT COUNT(*) n FROM store_products WHERE store_id=? AND is_active=1',[s.id]);
  const rev=os.filter(o=>o.status==='delivered').reduce((a,o)=>a+Number(o.total),0),pending=os.filter(o=>o.status==='pending').length;
  const pay=Array.isArray(s.payment_methods)?s.payment_methods:['COD'],find=r=>pay.find(x=>r.test(x)),numOf=x=>x?x.split(' ').slice(1).join(' '):'';
  const bk=find(/^bkash/i),ng=find(/^nagad/i);

  return <div className="adm min-h-screen bg-slate-100 text-slate-800 lg:flex">
    <aside className="lg:w-64 lg:min-h-screen lg:sticky lg:top-0 lg:h-screen shrink-0 bg-gradient-to-b from-slate-900 via-slate-900 to-blue-950 text-slate-300 flex flex-col">
      <div className="p-5 flex items-center gap-3">{s.logo_url?<img src={s.logo_url} alt="" className="w-11 h-11 rounded-xl object-cover"/>:<span style={{background:c}} className="w-11 h-11 rounded-xl text-white font-bold text-xl flex items-center justify-center">{(s.store_name||'S')[0]}</span>}<div className="min-w-0"><b className="block text-white truncate">{s.store_name}</b><span className="text-xs text-slate-400">Vendor panel</span></div></div>
      <nav className="px-3 pb-3 flex lg:flex-col gap-1 overflow-x-auto text-sm">{TABS.map(([k,t,i])=><Link key={k} href={'/dashboard?tab='+k} className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl whitespace-nowrap transition ${k===tab?'bg-blue-600 text-white shadow-lg shadow-blue-900/40':'hover:bg-white/10 hover:text-white'}`}><span className="text-base">{i}</span>{t}{k==='orders'&&pending>0&&<span className="ml-auto bg-amber-400 text-slate-900 text-[11px] font-bold rounded-full px-2">{pending}</span>}</Link>)}</nav>
      <div className="hidden lg:block mt-auto p-4 border-t border-white/10 space-y-2 text-sm"><a href={url} target="_blank" className="block bg-white/10 hover:bg-white/20 rounded-xl px-4 py-2.5 text-center text-white font-semibold">↗ View my website</a><Form action="logout"><button className="w-full text-slate-400 hover:text-white py-2">⏻ Logout</button></Form></div>
    </aside>
    <main className="flex-1 min-w-0 p-4 md:p-8 max-w-5xl">
      <div className="lg:hidden flex gap-2 mb-4"><a href={url} target="_blank" className="flex-1 text-center bg-slate-900 text-white rounded-xl py-2.5 text-sm font-semibold">↗ View website</a><Form action="logout"><button className="border border-slate-300 bg-white rounded-xl px-4 py-2.5 text-sm">Logout</button></Form></div>

      {tab==='overview'&&<><Head t={`Welcome back, ${s.store_name} 👋`} d="Here is how your website is doing."/>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">{[['Total orders',os.length,'🧾','from-blue-500 to-blue-700'],['Pending orders',pending,'⏳','from-amber-400 to-orange-500'],['Completed sales',taka(rev),'💰','from-emerald-500 to-teal-600'],['Products in store',mine,'📦','from-violet-500 to-purple-700']].map(([a,b,i,g])=><div key={a} className={`bg-gradient-to-br ${g} text-white rounded-2xl p-5 shadow-sm`}><div className="text-2xl opacity-90">{i}</div><b className="text-2xl md:text-3xl block mt-2">{b}</b><span className="text-sm opacity-90">{a}</span></div>)}</div>
        <div className="flex items-center justify-between mb-3"><h2 className="font-bold text-lg">Latest orders</h2><Link href="/dashboard?tab=orders" className="text-blue-600 text-sm font-semibold">See all →</Link></div><Orders os={os} items={items} limit={3}/></>}

      {tab==='orders'&&<><Head t="Orders" d="Which customer ordered which product, and how many."/><Orders os={os} items={items}/></>}

      {tab==='products'&&<><Head t="Products" d="Add products to your website, set your price, and upload your own product photos."/>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">{ps.map(p=>{const imgs=p.i?list(p.i):[...new Set([...list(p.image),...(()=>{try{return Array.isArray(p.gallery)?p.gallery:JSON.parse(p.gallery||'[]')}catch{return []}})()])],on=!!p.sell_price;
          return <div key={p.id} className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${on?'border-blue-300':'border-slate-200'}`}>
            <div className="relative"><img src={imgs[0]||''} alt="" className="h-48 w-full object-cover bg-slate-100"/>{on&&<span className="absolute top-3 left-3 bg-emerald-500 text-white text-xs font-bold rounded-full px-3 py-1">In my store</span>}{imgs.length>1&&<span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs rounded-full px-2.5 py-1">🖼 {imgs.length}</span>}</div>
            <div className="p-4"><p className="font-semibold truncate">{p.t||p.title_en}</p><p className="text-xs text-slate-500">Wholesale {taka(p.wholesale_price)}{p.suggested_price?` · Suggested ${taka(p.suggested_price)}`:''}</p>
              <Form action="addp" className="flex gap-2 mt-3"><input type="hidden" name="product" value={p.id}/><input name="price" type="number" required placeholder="Your price" defaultValue={p.sell_price||p.suggested_price||''} className={I}/><button className={`${B} whitespace-nowrap`}>{on?'Update':'Add'}</button></Form>
              {on&&<><details className="mt-3 group"><summary className="cursor-pointer text-blue-600 text-sm font-semibold list-none">✏ Edit product page & images</summary>
                <Form action="seller" className="space-y-4 mt-4"><Hidden op="product"/><input type="hidden" name="product" value={p.id}/><input type="hidden" name="price" value={p.sell_price}/>
                  <Field l="Product title"><input name="title" defaultValue={p.t||''} placeholder={p.title_en} className={I}/></Field>
                  <Field l="Main image"><ImageField name="main" value={imgs[0]||''} label="Choose file" hint="Shown on the shop page and as the first product image."/></Field>
                  <Field l="Gallery images"><ImageField name="gallery" value={imgs.slice(1).join('\n')} multiple label="Choose files" hint="Add as many extra photos as you like — customers can click them on the product page."/></Field>
                  <Field l="Description"><textarea name="desc" rows={4} defaultValue={p.d||''} className={I}/></Field>
                  <Field l="SEO meta title"><input name="meta_title" maxLength={160} defaultValue={p.mt||''} className={I}/></Field><Field l="SEO meta description"><textarea name="meta_description" maxLength={300} rows={2} defaultValue={p.md||''} className={I}/></Field><Field l="Image alt text"><input name="image_alt" maxLength={200} defaultValue={p.ia||''} className={I}/></Field>
                  <button className={`${B} w-full`}>Save product</button></Form></details>
                <Form action="rmp"><input type="hidden" name="product" value={p.id}/><button className="text-rose-600 text-xs mt-3">Remove from my store</button></Form></>}</div></div>;})}</div></>}

      {tab==='design'&&<><Head t="Store design" d="Everything customers see at the top and bottom of your website."/>
        <Form action="seller" className="space-y-5"><Hidden op="design"/>
          <Card t="Brand"><div className="grid md:grid-cols-2 gap-5"><Field l="Brand name"><input name="brand" defaultValue={s.brand_name||''} className={I}/></Field><Field l="Logo"><ImageField name="logo" value={s.logo_url} label="Choose logo"/></Field>
            <Field l="Theme color"><input name="color" type="color" defaultValue={c} className="h-12 w-full rounded-xl border border-slate-300 cursor-pointer"/></Field><Field l="Footer color"><input name="fcolor" type="color" defaultValue={s.footer_color||c} className="h-12 w-full rounded-xl border border-slate-300 cursor-pointer"/></Field></div></Card>
          <Card t="Hero section" d="The big banner on your home page."><div className="grid md:grid-cols-2 gap-5"><Field l="Slider images or video" w="md:col-span-2"><ImageField name="hero" value={s.hero_image} multiple label="Choose files" hint="Add several images for an auto slider."/></Field><Field l="Title"><input name="title" defaultValue={s.hero_title||''} className={I}/></Field><Field l="Description"><input name="sub" defaultValue={s.hero_subtitle||''} className={I}/></Field></div></Card>
          <Card t="Text & footer"><div className="grid gap-5"><Field l="Sliding text bar" hint="One text per line. They slide automatically."><textarea name="ticker" rows={3} defaultValue={s.ticker||''} className={I}/></Field><Field l="Footer text"><input name="footer" defaultValue={s.footer_text||''} className={I}/></Field></div></Card>
          <button className={`${B} px-10 py-3`}>Save design</button></Form></>}

      {tab==='home'&&<><Head t="Home page" d="Choose which parts of your home page are shown, and how they look."/>
        <Form action="seller" className="space-y-5"><Hidden op="home"/>
          <Card t="Hero banner" d="The big banner at the top."><div className="grid md:grid-cols-2 gap-5"><Field l="Show hero banner">{Sel('hero_show',hm.hero?.show===false?'0':'1')}</Field>
            <Field l="Hero height"><select name="hero_h" defaultValue={hm.hero?.h||'l'} className={I}><option value="m">Medium</option><option value="l">Large</option><option value="xl">Extra large</option></select></Field>
            <Field l="Main button text"><input name="hero_btn" defaultValue={hm.hero?.btn||''} placeholder="Shop Now →" className={I}/></Field><Field l="Show Contact button (WhatsApp)">{Sel('hero_contact',hm.hero?.contact===false?'0':'1')}</Field></div></Card>
          <Card t="Other parts"><div className="grid md:grid-cols-2 gap-5"><Field l="Sliding text bar">{Sel('ticker_show',hm.ticker===false?'0':'1')}</Field><Field l="WhatsApp floating button">{Sel('wa_show',hm.wa===false?'0':'1')}</Field>
            <Field l="Footer: information links">{Sel('foot_info',hm.foot?.info===false?'0':'1')}</Field><Field l="Footer: shop by category">{Sel('foot_shop',hm.foot?.shop===false?'0':'1')}</Field><Field l="Footer: support links">{Sel('foot_support',hm.foot?.support===false?'0':'1')}</Field><Field l="Footer: copyright bar">{Sel('foot_bar',hm.foot?.bar===false?'0':'1')}</Field></div></Card>
          <Card t="Product sections" d="Each category on your home page. Order 1 shows first; leave 0 for automatic order.">{cats.length?<div className="space-y-4">{cats.map((g,i)=>{const o=hm.cats?.[g]||{};return <div key={g} className="border border-slate-200 rounded-xl p-4 grid md:grid-cols-4 gap-3"><input type="hidden" name={'cat_name_'+i} value={g}/><div className="md:col-span-4 font-bold">{g}</div>
            <Field l="Section">{Sel('cat_show_'+i,o.show===false?'0':'1')}</Field><Field l="Heading"><input name={'cat_title_'+i} defaultValue={o.title||''} placeholder={g} className={I}/></Field>
            <Field l="Layout"><select name={'cat_layout_'+i} defaultValue={o.layout||'row'} className={I}><option value="row">Slider row</option><option value="grid">Grid</option></select></Field><Field l="Order"><input name={'cat_order_'+i} type="number" min="0" defaultValue={o.order||0} className={I}/></Field></div>;})}</div>:<p className="text-sm text-slate-500">Add products to your website first, then they appear here by category.</p>}</Card>
          <button className={`${B} px-10 py-3`}>Save home page</button></Form></>}
      {tab==='payment'&&<><Head t="Payment methods" d="Choose how customers can pay and set your account numbers. You can change a number any time."/>
        <Form action="seller" className="space-y-5"><Hidden op="payment"/>
          {[['bkash','bKash','#e2136e',bk,'Customers send money to this bKash number, then enter their number and TrxID at checkout.'],['nagad','Nagad','#f6921e',ng,'Customers send money to this Nagad number, then enter their number and TrxID at checkout.']].map(([k,n,col,cur,d])=><Card key={k}>
            <div className="flex items-center gap-4"><span style={{background:col}} className="w-12 h-12 rounded-xl text-white font-bold flex items-center justify-center">{n[0]}</span><div className="flex-1"><b className="text-lg">{n}</b><p className="text-sm text-slate-500">{d}</p></div>
              <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer"><input type="checkbox" name={k+'_on'} value="1" defaultChecked={!!cur} className="w-5 h-5 accent-blue-600"/>Enable</label></div>
            <div className="mt-4 md:max-w-sm"><Field l={`${n} number`} hint="11 digits, like 01XXXXXXXXX"><input name={k+'_num'} inputMode="numeric" defaultValue={numOf(cur)} placeholder="01XXXXXXXXX" className={I}/></Field></div></Card>)}
          <Card><div className="flex items-center gap-4"><span className="w-12 h-12 rounded-xl bg-emerald-600 text-white text-xl flex items-center justify-center">💵</span><div className="flex-1"><b className="text-lg">Cash on Delivery</b><p className="text-sm text-slate-500">Customer pays when the product arrives.</p></div><label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer"><input type="checkbox" name="cod" value="1" defaultChecked={pay.includes('COD')} className="w-5 h-5 accent-blue-600"/>Enable</label></div></Card>
          <button className={`${B} px-10 py-3`}>Save payment settings</button></Form></>}

      {tab==='social'&&<><Head t="Social media & contact" d="These icons and details appear in your website footer."/>
        <Form action="seller" className="space-y-5"><Hidden op="contact"/>
          <Card t="Social media links" d="Leave a box empty to hide that icon."><div className="grid gap-5">
            {[['facebook','Facebook','https://facebook.com/yourpage',s.facebook_url,'#1877f2','f'],['tiktok','TikTok','https://tiktok.com/@yourname',s.tiktok_url,'#111827','♪'],['instagram','Instagram','https://instagram.com/yourname',s.instagram_url,'#d62976','◎']].map(([k,n,ph,v,col,ic])=><div key={k} className="flex items-end gap-3"><span style={{background:col}} className="w-11 h-11 rounded-xl text-white font-bold flex items-center justify-center shrink-0 mb-px">{ic}</span><Field l={n+' link'} w="flex-1"><input name={k} defaultValue={v||''} placeholder={ph} className={I}/></Field></div>)}</div></Card>
          <Card t="Contact details"><div className="grid md:grid-cols-2 gap-5"><Field l="WhatsApp number" hint="Used for the Contact button"><input name="cphone" defaultValue={s.contact_phone||''} className={I}/></Field><Field l="Email"><input name="email" defaultValue={s.contact_email||''} className={I}/></Field><Field l="Address" w="md:col-span-2"><input name="address" defaultValue={s.contact_address||''} className={I}/></Field></div></Card>
          <Card t="Tracking & Search Console"><div className="grid md:grid-cols-2 gap-5">{[['ga_id','Google Analytics ID','G-XXXXXXXXXX'],['gtm_id','Tag Manager ID','GTM-XXXXXXX'],['pixel_id','Facebook Pixel ID',''],['gsc_code','Search Console meta tag or code','']].map(([k,l,ph])=><Field key={k} l={l}><input name={k} defaultValue={s[k]||''} placeholder={ph} className={I}/></Field>)}</div></Card>
          <button className={`${B} px-10 py-3`}>Save</button></Form></>}

      {tab==='pages'&&<><Head t="Menu pages" d="Extra pages shown in your menu, like About us or Delivery info."/>
        <Card t="Your pages"><div className="space-y-2 mb-5">{pgs.map(g=><div key={g.id} className="flex justify-between items-center border border-slate-200 rounded-xl p-3 text-sm"><span className="font-semibold">📄 {g.title}</span><Form action="seller"><Hidden op="delpage" id={g.id}/><button className="text-rose-600 font-semibold">Remove</button></Form></div>)}{!pgs.length&&<p className="text-sm text-slate-500">No pages yet.</p>}</div>
          <Form action="seller" className="grid gap-3 border-t pt-5"><Hidden op="addpage"/><input name="title" required placeholder="Page title (e.g. About us)" className={I}/><textarea name="content" rows={4} placeholder="Page content" className={I}/><button className={B}>Add page to menu</button></Form></Card></>}

      {tab==='media'&&<><Head t="Media library" d="Upload your photos here, or use the shared Gallery."/><Card><MediaLibrary/></Card></>}

      {tab==='domain'&&<><Head t="Domain & SEO" d="Your own domain name and how your website appears on Google."/>
        <Form action="seller" className="space-y-5"><Hidden op="seo"/>
          <Card t="Your website address"><p className="text-sm text-slate-500 mb-4">Current address: <a href={url} target="_blank" className="text-blue-600 font-semibold">{url}</a></p><Field l="Your own domain (optional)" hint="Example: myshop.com — point its A record to your server IP first, then save here."><input name="domain" defaultValue={s.custom_domain||''} className={I}/></Field></Card>
          <Card t="Google search (SEO)"><div className="grid gap-5"><Field l="Meta title"><input name="meta_title" defaultValue={s.meta_title||''} className={I}/></Field><Field l="Meta description"><textarea name="meta_description" rows={3} defaultValue={s.meta_description||''} className={I}/></Field></div></Card>
          <button className={`${B} px-10 py-3`}>Save</button></Form></>}
    </main></div>;
}
