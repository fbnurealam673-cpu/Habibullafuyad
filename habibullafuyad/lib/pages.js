import {unstable_cache} from 'next/cache';import {query} from '@/lib/db';import {getSettings} from '@/lib/settings';import {ensureCols} from '@/lib/ensure';import {BLOCKS,TYPES} from '@/lib/blocks-def';
// Builder pages live in table site_pages (created automatically). System pages: home (extra sections), contact, products.
export const uid=()=>Math.random().toString(36).slice(2,9);
export const mk=(type,props={})=>({id:uid(),type,props:{...BLOCKS[type].def,...props}});
export const RESERVED=['admin','api','login','register','dashboard','products','product','p','store','uploads','contact','home','_next'];
export const slugify=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
let ready=false;
export async function ensurePages(){
  if(ready)return;
  await query('CREATE TABLE IF NOT EXISTS site_pages(id INT AUTO_INCREMENT PRIMARY KEY,slug VARCHAR(80) NOT NULL UNIQUE,title VARCHAR(160) NOT NULL,kind VARCHAR(10) NOT NULL DEFAULT \'custom\',blocks MEDIUMTEXT NULL,is_published TINYINT(1) NOT NULL DEFAULT 1,show_in_menu TINYINT(1) NOT NULL DEFAULT 0,sort_order INT NOT NULL DEFAULT 0,meta_description VARCHAR(300) NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) CHARACTER SET utf8mb4');
  const S=await getSettings();
  const seed=[
    ['home','Home page (extra sections)',[],0],
    ['contact','Contact',[mk('hero',{title:'যোগাযোগ করুন',sub:'আমাদের সাথে যেকোনো সময় যোগাযোগ করুন — আমরা আপনার পাশে আছি।',height:'sm'}),mk('contact',{phone:S.phone||'',email:S.email||'',address:S.address||''})],1],
    ['products','All products',[mk('hero',{title:'সব প্রোডাক্ট',sub:'ক্যাটাগরি অনুযায়ী দেখুন অথবা সার্চ করুন।',height:'sm'}),mk('productlist',{title:'',sub:''})],1],
  ];
  for(const [slug,title,blocks,menu] of seed)await query('INSERT IGNORE INTO site_pages(slug,title,kind,blocks,show_in_menu) VALUES(?,?,?,?,?)',[slug,title,'system',JSON.stringify(blocks),0]);
  ready=true;
}
export const parseBlocks=v=>{try{const a=JSON.parse(v||'[]');return Array.isArray(a)?a.filter(b=>b&&TYPES.includes(b.type)):[];}catch{return [];}};
export async function getPage(slug){await ensurePages();const [p]=await query('SELECT * FROM site_pages WHERE slug=?',[slug]);return p?{...p,blocks:parseBlocks(p.blocks)}:null;}
export async function getPageById(id){await ensurePages();const [p]=await query('SELECT * FROM site_pages WHERE id=?',[id]);return p?{...p,blocks:parseBlocks(p.blocks)}:null;}
export const getCats=unstable_cache(async()=>{return query('SELECT c.id,c.name_en,c.name_bn,c.slug,(SELECT COUNT(*) FROM products p WHERE p.category_id=c.id AND p.is_active=1) n FROM categories c ORDER BY c.name_en');},['cats'],{revalidate:60,tags:['site']});
const menuCached=unstable_cache(async()=>{await ensurePages();return query("SELECT title,slug FROM site_pages WHERE kind='custom' AND is_published=1 AND show_in_menu=1 ORDER BY sort_order,id");},['menu'],{revalidate:60,tags:['site']});
export async function menuPages(){try{return await menuCached();}catch{return [];}}
const PCOLS='p.id,p.title_en,p.title_bn,p.image,p.image_alt,p.in_stock,p.is_new,c.slug cat_slug,COALESCE(c.name_bn,c.name_en) cat_bn,c.name_en cat_en';
export async function latestProducts(cat,n=8){
  await ensureCols();n=Math.min(Math.max(parseInt(n)||8,1),40);
  return query(`SELECT ${PCOLS} FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.is_active=1 ${cat?'AND c.slug=?':''} ORDER BY p.id DESC LIMIT ${n}`,cat?[cat]:[]);
}
export async function searchProducts({q='',cat='',page=1,per=35}){
  await ensureCols();const w=['p.is_active=1'],a=[];q=String(q||'').trim().slice(0,80);
  if(q){w.push('(p.title_en LIKE ? OR p.title_bn LIKE ?)');a.push('%'+q+'%','%'+q+'%');}
  if(cat){w.push('c.slug=?');a.push(cat);}
  const [{n}]=await query(`SELECT COUNT(*) n FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE ${w.join(' AND ')}`,a);
  const pages=Math.max(1,Math.ceil(n/per)),pg=Math.min(Math.max(parseInt(page)||1,1),pages);
  const items=await query(`SELECT ${PCOLS} FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE ${w.join(' AND ')} ORDER BY p.id DESC LIMIT ${per} OFFSET ${(pg-1)*per}`,a);
  return {items,total:Number(n),page:pg,pages,q,cat};
}
