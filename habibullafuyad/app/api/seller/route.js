import {guard,readJson,fail,str,int,color,safeUrl,safeUrls,domainOk} from '@/lib/security';import {query} from '@/lib/db';import {getSession} from '@/lib/auth';import {gsc} from '@/lib/seo';import {ensureCols} from '@/lib/ensure';
const J=(o,s=200)=>Response.json(o,{status:s}),ST=['pending','confirmed','shipped','delivered','cancelled'];
const slugify=t=>(String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'page')+'-'+Math.random().toString(36).slice(2,6);
export async function POST(req){
  const _g=guard(req,'seller',120,60000);if(_g)return _g;
  const me=await getSession(),b=await readJson(req);
  if(me?.role!=='seller')return J({error:'Login required'},401);
  try{
    const [s]=await query('SELECT id FROM stores WHERE owner_id=?',[me.id]);
    if(!s)return J({error:'Store not found'},404);
    if(b.op==='product'){
      await ensureCols();
      const price=int(b.price,0,10000000);if(price===null)return J({error:'Please enter a valid price'},400);
      const [w]=await query('SELECT wholesale_price FROM products WHERE id=?',[int(b.product,1,1e9,0)]);
      if(!w)return J({error:'Product not found'},404);
      if(price<w.wholesale_price)return J({error:'Price cannot be lower than the wholesale price ('+w.wholesale_price+'৳)'},400);
      const imgs=safeUrls([b.main,b.gallery].filter(Boolean).join('\n'),12);
      await query('UPDATE store_products SET sell_price=?,title=?,image=?,description=? WHERE store_id=? AND product_id=?',[price,str(b.title,200)||null,imgs,str(b.desc,5000)||null,s.id,int(b.product,1,1e9,0)]);await query('UPDATE store_products SET meta_title=?,meta_description=?,image_alt=? WHERE store_id=? AND product_id=?',[str(b.meta_title,160)||null,str(b.meta_description,300)||null,str(b.image_alt,200)||null,s.id,int(b.product,1,1e9,0)]);return J({msg:'Product updated'});}
    await ensureCols();
    // social links must be real http(s) addresses
    const url=v=>{v=String(v||'').trim();if(!v)return null;v=/^https?:\/\//i.test(v)?v:'https://'+v;return safeUrl(v);};
    if(b.op==='home'){
      const h={hero:{show:b.hero_show!=='0',h:['s','m','l'].includes(b.hero_h)?b.hero_h:'l',btn:str(b.hero_btn,40),contact:b.hero_contact!=='0'},ticker:b.ticker_show!=='0',wa:b.wa_show!=='0',foot:{info:b.foot_info!=='0',shop:b.foot_shop!=='0',support:b.foot_support!=='0',bar:b.foot_bar!=='0'},cats:{}};
      for(let i=0;i<100&&b['cat_name_'+i]!==undefined;i++)h.cats[str(b['cat_name_'+i],80)]={show:b['cat_show_'+i]!=='0',title:str(b['cat_title_'+i],60),layout:b['cat_layout_'+i]==='grid'?'grid':'row',order:int(b['cat_order_'+i],-1000,1000,0)};
      await query('UPDATE stores SET home_json=? WHERE id=?',[JSON.stringify(h),s.id]);return J({msg:'Home page saved'});}
    if(b.op==='design'){await query('UPDATE stores SET brand_name=?,logo_url=?,primary_color=?,footer_color=?,hero_image=?,hero_title=?,hero_subtitle=?,footer_text=?,ticker=? WHERE id=?',[str(b.brand,120)||null,safeUrl(b.logo),color(b.color,'#1d4ed8'),color(b.fcolor),safeUrls(b.hero),str(b.title,200)||null,str(b.sub,255)||null,str(b.footer,255)||null,str(b.ticker,2000)||null,s.id]);return J({msg:'Store design saved'});}
    if(b.op==='contact'){await query('UPDATE stores SET contact_phone=?,contact_email=?,contact_address=?,facebook_url=?,tiktok_url=?,instagram_url=? WHERE id=?',[str(b.cphone,20)||null,str(b.email,150)||null,str(b.address,255)||null,url(b.facebook),url(b.tiktok),url(b.instagram),s.id]);return J({msg:'Social links & contact saved'});}
    if(b.op==='payment'){
      const num=v=>String(v||'').replace(/[\s+-]/g,'').replace(/^88/,'');const list=[];
      if(b.cod)list.push('COD');
      for(const [k,n] of [['bkash','bKash'],['nagad','Nagad']])if(b[k+'_on']){const x=num(b[k+'_num']);if(!/^01\d{9}$/.test(x))return J({error:n+' number must be 11 digits, like 01XXXXXXXXX'},400);list.push(n+' '+x);}
      if(!list.length)return J({error:'Turn on at least one payment method'},400);
      await query('UPDATE stores SET payment_methods=? WHERE id=?',[JSON.stringify(list),s.id]);return J({msg:'Payment settings saved'});}
    if(b.op==='seo'){
      const root=(process.env.ROOT_DOMAIN||'').toLowerCase().replace(/:\d+$/,'');
      const d=String(b.domain||'').toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/.*$/,'').trim()||null;
      if(d&&(!domainOk(d)||(root&&(d===root||d.endsWith('.'+root)))))return J({error:'Enter a valid domain like myshop.com'},400);
      await query('UPDATE stores SET meta_title=?,meta_description=?,custom_domain=? WHERE id=?',[str(b.meta_title,160)||null,str(b.meta_description,300)||null,d,s.id]);await query('UPDATE stores SET ga_id=?,pixel_id=?,gsc_code=? WHERE id=?',[str(b.ga_id,40)||null,str(b.pixel_id,30)||null,str(gsc(b.gsc_code)?.google,120)||null,s.id]);return J({msg:'Saved'});}
    if(b.op==='addpage'){const title=str(b.title,120);if(!title)return J({error:'Enter a page title'},400);await query('INSERT INTO store_pages(store_id,title,slug,content) VALUES(?,?,?,?)',[s.id,title,slugify(title),str(b.content,20000)]);return J({msg:'Page added'});}
    if(b.op==='delpage'){await query('DELETE FROM store_pages WHERE id=? AND store_id=?',[int(b.id,1,1e9,0),s.id]);return J({});}
    if(b.op==='status'&&ST.includes(b.status)){await query('UPDATE orders SET status=? WHERE id=? AND store_id=?',[b.status,int(b.id,1,1e9,0),s.id]);return J({msg:'Status updated'});}
    return J({error:'Bad request'},400);
  }catch(e){return e&&String(e.message).includes('Duplicate')?J({error:'This domain is already used'},400):fail(e);}
}
