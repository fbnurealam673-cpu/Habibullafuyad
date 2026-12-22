import {query} from '@/lib/db';import {ensureCols} from '@/lib/ensure';import {orderGroups} from '@/lib/slug';const hj=v=>{try{return v?JSON.parse(v):{}}catch{return {}}};
const list=t=>String(t||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
export async function getStore(slug){
  await ensureCols();
  const key=decodeURIComponent(slug);
  const [s]=await query("SELECT * FROM stores WHERE (slug=? OR custom_domain=?) AND approval_status='approved'",[key,key]);if(!s)return null;
  const [u]=await query('SELECT email FROM users WHERE id=?',[s.owner_id]);
  const pages=await query('SELECT id,title,slug,content FROM store_pages WHERE store_id=? ORDER BY sort_order,id',[s.id]);
  const rows=await query("SELECT p.id,COALESCE(sp.title,p.title_en) title_en,sp.image own,p.image base,p.gallery gal,COALESCE(sp.description,p.description_en) description_en,p.suggested_price,sp.sell_price,COALESCE(sp.meta_title,p.meta_title) meta_title,COALESCE(sp.meta_description,p.meta_description) meta_description,COALESCE(sp.image_alt,p.image_alt) image_alt,COALESCE(c.name_bn,c.name_en,'Products') cat FROM store_products sp JOIN products p ON p.id=sp.product_id LEFT JOIN categories c ON c.id=p.category_id WHERE sp.store_id=? AND sp.is_active=1",[s.id]);
  const products=rows.map(p=>{const gl=v=>{if(Array.isArray(v))return v;try{return JSON.parse(v)||[]}catch{return list(v)}},own=list(p.own),images=own.length?own:[...new Set([...list(p.base),...gl(p.gal)])];return {...p,images,image:images[0]||''};});
  const pub={track:{ga:s.ga_id,gtm:s.gtm_id,pixel:s.pixel_id},gsc:s.gsc_code,home:hj(s.home_json),slug:s.slug,brand:s.brand_name||s.store_name,metaTitle:s.meta_title,metaDesc:s.meta_description,logo:s.logo_url,color:s.primary_color,fcolor:s.footer_color,hero:s.hero_image,heroList:list(s.hero_image),title:s.hero_title,sub:s.hero_subtitle,footer:s.footer_text,ticker:String(s.ticker||'').split('\n').map(x=>x.trim()).filter(Boolean),phone:s.contact_phone,email:s.contact_email||u?.email,address:s.contact_address,pay:s.payment_methods||['COD'],fb:s.facebook_url,tt:s.tiktok_url,ig:s.instagram_url,pages};
  return {s:pub,products,groups:orderGroups(products,pub.home)};
}
