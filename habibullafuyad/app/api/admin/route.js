import {revalidateTag} from 'next/cache';import bcrypt from 'bcryptjs';import {ensurePk} from '@/lib/ensurePk';import {ensureCols} from '@/lib/ensure';import {guard,readJson,fail,str} from '@/lib/security';import {query} from '@/lib/db';import {getSession,setSession} from '@/lib/auth';import {ensurePages,mk,slugify,RESERVED} from '@/lib/pages';import {TYPES} from '@/lib/blocks-def';
const J=(o,s=200)=>Response.json(o,{status:s});
const KEYS=['whatsapp','whatsapp_msg','hero_btn1_link','reg_tagline','site_name','logo','favicon','primary','accent','hero_title','hero_sub','hero_image','meta_title','meta_description','phone','email','address','footer_text','server_ip','cname','ns1','ns2','ga_id','gtm_id','pixel_id','gsc_code','popup_on','popup_delay','popup_product','popup_price','map_embed','fb_url','tg_url','wa_channel','about_short'];
const dom=d=>String(d||'').toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/.*$/,'').trim()||null;
export async function POST(req){
  revalidateTag('site');
  const _g=guard(req,'admin',120,60000);if(_g)return _g;
  const me=await getSession(),b=await readJson(req);
  if(me?.role!=='admin')return J({error:'Admin only'},401);
  try{
    if(b.op==='product'){
      const v=[b.cat||null,b.en,b.bn||b.en,b.desc||null,b.w,b.s||null,b.image||null,b.stock?1:0,b.isnew?1:0,b.active?1:0,JSON.stringify(String(b.gallery||'').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean))];
      await ensureCols();let pid=b.id;
      if(b.id)await query('UPDATE products SET category_id=?,title_en=?,title_bn=?,description_en=?,wholesale_price=?,suggested_price=?,image=?,in_stock=?,is_new=?,is_active=?,gallery=? WHERE id=?',[...v,b.id]);
      else pid=(await query('INSERT INTO products(category_id,title_en,title_bn,description_en,wholesale_price,suggested_price,image,in_stock,is_new,is_active,gallery) VALUES(?,?,?,?,?,?,?,?,?,?,?)',v)).insertId;
      await query('UPDATE products SET meta_title=?,meta_description=?,image_alt=? WHERE id=?',[str(b.meta_title,160)||null,str(b.meta_description,300)||null,str(b.image_alt,200)||null,pid]);
      return J({msg:b.id?'Product updated':'Product published',go:'/admin/products'});
    }
    if(b.op==='delproduct'){await query('UPDATE products SET is_active=0 WHERE id=?',[b.id]);return J({});}
    if(b.op==='addcat'){const slug=String(b.en).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'cat-'+Date.now();await query('INSERT INTO categories(name_en,name_bn,slug) VALUES(?,?,?)',[b.en,b.bn||b.en,slug]);return J({msg:'Category added'});}
    if(b.op==='editcat'){await query('UPDATE categories SET name_en=?,name_bn=? WHERE id=?',[b.en,b.bn||b.en,b.id]);return J({msg:'Category saved'});}
    if(b.op==='delcat'){await query('UPDATE products SET category_id=NULL WHERE category_id=?',[b.id]);await query('DELETE FROM categories WHERE id=?',[b.id]);return J({msg:'Category deleted'});}
    if(b.op==='addpage'){
      await ensurePages();const title=String(b.title||'').trim().slice(0,150);if(!title)return J({error:'Enter a page title'},400);
      let slug=slugify(title)||'page';if(RESERVED.includes(slug)||(await query('SELECT id FROM site_pages WHERE slug=?',[slug])).length)slug=slug+'-'+Math.random().toString(36).slice(2,5);
      const r=await query("INSERT INTO site_pages(slug,title,kind,blocks) VALUES(?,?,'custom',?)",[slug,title,JSON.stringify([mk('hero',{title,sub:'',height:'sm'}),mk('text')])]);
      return J({msg:'Page created',go:'/admin/pages/'+r.insertId});
    }
    if(b.op==='delpage'){await ensurePages();await query("DELETE FROM site_pages WHERE id=? AND kind='custom'",[b.id]);return J({msg:'Page deleted'});}
    if(b.op==='savepage'){
      await ensurePages();const [pg]=await query('SELECT * FROM site_pages WHERE id=?',[b.id]);if(!pg)return J({error:'Page not found'},404);
      let blocks;try{blocks=JSON.parse(b.blocks);}catch{return J({error:'Bad page data'},400);}
      if(!Array.isArray(blocks)||String(b.blocks).length>600000)return J({error:'Page is too large'},400);
      blocks=blocks.filter(x=>x&&TYPES.includes(x.type)).map(x=>({id:String(x.id||'').slice(0,12)||Math.random().toString(36).slice(2,9),type:x.type,props:x.props&&typeof x.props==='object'?x.props:{}}));
      let slug=pg.slug;
      if(pg.kind==='custom'){slug=slugify(b.slug)||pg.slug;if(RESERVED.includes(slug))return J({error:'This address is reserved, choose another'},400);if((await query('SELECT id FROM site_pages WHERE slug=? AND id<>?',[slug,pg.id])).length)return J({error:'This address is already used'},400);}
      const title=String(b.title||'').trim().slice(0,150)||pg.title;
      await query('UPDATE site_pages SET title=?,slug=?,blocks=?,show_in_menu=?,is_published=?,meta_description=? WHERE id=?',[title,slug,JSON.stringify(blocks),b.menu&&pg.kind==='custom'?1:0,pg.kind==='system'||b.pub?1:0,String(b.meta||'').slice(0,300)||null,pg.id]);
      return J({msg:'Saved',slug});
    }
    if(b.op==='settings'){for(const k of Object.keys(b).filter(k=>KEYS.includes(k)||k.startsWith('h_')))await query('INSERT INTO main_settings(k,v) VALUES(?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)',[k,String(b[k]??'')]);return J({msg:'Saved'});}
    if(b.op==='vstatus'){
      const m={approved:['approved','active'],pending:['pending','pending'],rejected:['rejected','rejected'],blocked:['rejected','blocked']}[b.status];if(!m)return J({error:'Bad status'},400);
      await query('UPDATE stores SET approval_status=? WHERE id=?',[m[0],b.id]);if(b.status==='approved')await query('UPDATE stores SET approved_at=NOW() WHERE id=?',[b.id]);
      await query('UPDATE users SET status=? WHERE id=(SELECT owner_id FROM stores WHERE id=?)',[m[1],b.id]);return J({msg:'Vendor status updated'});
    }
    if(b.op==='vpass'){
      const pw=String(b.password||'');if(pw.length<8||pw.length>100)return J({error:'Password must be 8 to 100 characters'},400);
      const r=await query('UPDATE users SET password_hash=? WHERE id=(SELECT owner_id FROM stores WHERE id=?) AND role<>?',[await bcrypt.hash(pw,10),b.id,'admin']);
      if(!r.affectedRows)return J({error:'Vendor not found'},404);return J({msg:'Vendor password reset'});
    }
    if(b.op==='vdomain'){const d=dom(b.domain);if(d&&!/^(?=.{4,150}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(d))return J({error:'Enter a valid domain like myshop.com'},400);await query('UPDATE stores SET custom_domain=? WHERE id=?',[d,b.id]);return J({msg:d?'Domain saved: '+d:'Domain removed'});}
    if(b.op==='vpay'){const a=parseInt(b.amount);if(!a||!['received','payout'].includes(b.kind))return J({error:'Invalid amount'},400);await query('INSERT INTO vendor_ledger(store_id,kind,amount,note) VALUES(?,?,?,?)',[b.id,b.kind,a,b.note||null]);return J({msg:'Recorded'});}
    if(b.op==='import'){
      const rows=Array.isArray(b.rows)?b.rows.slice(0,200):[],cc={},errors=[];let added=0,updated=0,skipped=0;
      const sp=v=>String(v||'').split(/[|\n]+/).map(x=>x.trim()).filter(Boolean),fl=v=>/^(1|yes|true|y)$/i.test(String(v||'').trim())?1:0,num=v=>parseFloat(String(v||'').replace(/[^0-9.]/g,''));
      for(const r of rows){
        try{
          const en=String(r.title_en||'').trim(),w=Math.round(num(r.wholesale_price));
          if(!en||!(w>=0)){skipped++;errors.push(`Row ${r._n}: name and wholesale price are required`);continue;}
          const s=Math.round(num(r.suggested_price))||null,cn=String(r.category||'').trim();let cid=null;
          if(cn){if(!(cn in cc)){const [c]=await query('SELECT id FROM categories WHERE name_en=? OR name_bn=? LIMIT 1',[cn,cn]);if(c)cc[cn]=c.id;else{const ins=await query('INSERT INTO categories(name_en,name_bn,slug) VALUES(?,?,?)',[cn,cn,(cn.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'cat')+'-'+Math.random().toString(36).slice(2,5)]);cc[cn]=ins.insertId;}}cid=cc[cn];}
          const gal=JSON.stringify(sp(r.gallery)),stock=String(r.in_stock||'').trim()===''?1:fl(r.in_stock),isnew=fl(r.is_new),bn=String(r.title_bn||'').trim()||null,desc=String(r.description||'').trim()||null,img=String(r.image||'').trim()||null;
          const [ex]=await query('SELECT id FROM products WHERE title_en=? LIMIT 1',[en]);
          if(ex){
            if(!b.update){skipped++;errors.push(`Row ${r._n}: "${en}" already exists (skipped)`);continue;}
            await query('UPDATE products SET category_id=COALESCE(?,category_id),title_bn=COALESCE(?,title_bn),description_en=COALESCE(?,description_en),wholesale_price=?,suggested_price=?,image=COALESCE(?,image),gallery=?,in_stock=?,is_new=?,is_active=1 WHERE id=?',[cid,bn,desc,w,s,img,gal,stock,isnew,ex.id]);updated++;
          }else{
            await query('INSERT INTO products(category_id,title_en,title_bn,description_en,wholesale_price,suggested_price,image,in_stock,is_new,is_active,gallery) VALUES(?,?,?,?,?,?,?,?,?,1,?)',[cid,en,bn||en,desc,w,s,img,stock,isnew,gal]);added++;
          }
        }catch(e){skipped++;errors.push(`Row ${r._n}: ${e.message}`);}
      }
      return J({added,updated,skipped,errors:errors.slice(0,30)});
    }
    if(b.op==='package'){await ensurePk();const f=String(b.features||'').split('\n').map(x=>x.trim()).filter(Boolean);
      await query('UPDATE packages SET name=?,tagline=?,badge=?,price=?,old_price=?,period=?,description=?,features_en=?,is_active=?,sort_order=? WHERE id=?',[String(b.name||'').slice(0,150),b.tagline||null,b.badge||null,parseInt(b.price)||0,parseInt(b.old_price)||null,b.period||null,b.description||null,JSON.stringify(f),b.active==='0'?0:1,parseInt(b.sort)||0,b.id]);return J({msg:'Package saved'});}
    if(b.op==='changepass'){const [u]=await query('SELECT password_hash FROM users WHERE id=?',[me.id]);if(!u||!(await bcrypt.compare(String(b.current||''),u.password_hash)))return J({error:'Current password is wrong'},400);
      if(String(b.next||'').length<10||b.next!==b.again)return J({error:'New password must be at least 10 characters and both boxes must match'},400);if(String(b.next).length>100)return J({error:'Password is too long'},400);await query('UPDATE users SET password_hash=? WHERE id=?',[await bcrypt.hash(String(b.next),12),me.id]);const [nu]=await query('SELECT * FROM users WHERE id=?',[me.id]);await setSession(nu);return J({msg:'Password changed'});}
    return J({error:'Bad request'},400);
  }catch(e){return e&&String(e.message).includes('Duplicate')?J({error:'Already used'},400):fail(e);}
}
