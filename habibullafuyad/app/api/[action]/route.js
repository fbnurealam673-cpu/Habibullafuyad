import {guard,limited,clientIp,readJson,fail,str,int,phoneOk,emailOk} from '@/lib/security';import {query} from '@/lib/db';import bcrypt from 'bcryptjs';import {setSession,getSession} from '@/lib/auth';import {cookies} from 'next/headers';
const J=(o,s=200)=>Response.json(o,{status:s});
// store names that must not become a subdomain (slug.yourdomain.com)
const RESERVED=['www','admin','api','app','mail','ftp','smtp','ns1','ns2','store','stores','uploads','dashboard','login','register','products','product','contact','support','root','static','cdn','test','faq','videos','top-selling','become-seller'];
// a real bcrypt hash used to keep the timing the same when the account does not exist
const DUMMY='$2a$10$xB3kbcsIi..2y.VNW6oAbuJ6bzgAV4tgP.u6ifoLdGKp38Cb./KiK';
export async function POST(req,{params}){
  const _g=guard(req,'[action]',120,60000);if(_g)return _g;
  if(params.action==='login'||params.action==='register'){const _a=guard(req,'auth',10,600000);if(_a)return _a;}
  const a=params.action,b=await readJson(req),me=await getSession();
  try{
    if(['addp','rmp','settings'].includes(a)&&me?.role!=='seller')return J({error:'Login required'},401);
    if(['approve','newp'].includes(a)&&me?.role!=='admin')return J({error:'Admin only'},401);
    if(a==='lang'){cookies().set('lang',b.l==='en'?'en':'bn',{path:'/',maxAge:31536000,sameSite:'lax'});return J({});}
    if(a==='logout'){cookies().delete('s');return J({go:'/'});}
    if(a==='register'){
      const slug=String(b.store||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,40),name=str(b.name,100),store=str(b.store,60),phone=str(b.phone,20),email=str(b.email,150).toLowerCase(),pw=String(b.password||'');
      if(slug.length<3||RESERVED.includes(slug))return J({error:'Please choose another store name (at least 3 letters or numbers)'},400);
      if(!name||!phone||!phoneOk(phone)||!emailOk(email))return J({error:'Please enter a valid name, phone and email'},400);
      if(pw.length<8||pw.length>100)return J({error:'Password must be 8 to 100 characters'},400);
      const pk=int(b.package,1,1e9),ds=int(b.district,1,1e9);
      if(!pk||!ds||!(await query('SELECT id FROM packages WHERE id=? AND is_active=1',[pk])).length||!(await query('SELECT id FROM districts WHERE id=?',[ds])).length)return J({error:'Please choose a valid package and branch'},400);
      if((await query('SELECT id FROM stores WHERE slug=?',[slug])).length||(await query('SELECT id FROM users WHERE email=? OR phone=?',[email,phone])).length)return J({error:'Email, phone or store name already used'},400);
      const u=await query('INSERT INTO users(name,phone,email,password_hash) VALUES(?,?,?,?)',[name,phone,email,await bcrypt.hash(pw,10)]);
      const r=b.ref?await query('SELECT id FROM stores WHERE slug=?',[str(b.ref,60).toLowerCase()]):[];
      await query('INSERT INTO stores(owner_id,slug,store_name,package_id,district_id,referrer_store_id,brand_name) VALUES(?,?,?,?,?,?,?)',[u.insertId,slug,store,pk,ds,r[0]?.id??null,store]);
      return J({msg:'Registered! Wait for admin approval.',go:'/login'});
    }
    if(a==='login'){
      const id=str(b.id,150).toLowerCase(),pw=String(b.password||'').slice(0,100);
      // 8 wrong tries per account per 15 minutes (works even if someone changes their IP)
      if(limited('acct:'+id,8,900000))return J({error:'Too many attempts. Please wait 15 minutes and try again.'},429);
      const [u]=await query('SELECT * FROM users WHERE email=? OR phone=?',[id,id]);
      const ok=await bcrypt.compare(pw,u?u.password_hash:DUMMY);
      if(!u||!ok)return J({error:'Wrong email/phone or password'},401);
      if(u.status!=='active')return J({error:'Account is waiting for admin approval'},403);
      await setSession(u);return J({go:u.role==='admin'?'/admin':'/dashboard'});
    }
    if(a==='order'){
      const [s]=await query("SELECT id FROM stores WHERE slug=? AND approval_status='approved'",[str(b.slug,60)]);
      const [p]=s?await query('SELECT p.wholesale_price,sp.sell_price FROM store_products sp JOIN products p ON p.id=sp.product_id WHERE sp.store_id=? AND sp.product_id=? AND p.is_active=1',[s.id,int(b.product,1,1e9,0)]):[];
      if(!p)return J({error:'Product not found'},404);
      if(!str(b.name,120)||!phoneOk(b.phone)||!str(b.address,255))return J({error:'Please enter your name, phone and address'},400);
      const q=int(b.qty,1,100,1);
      const o=await query('INSERT INTO orders(store_id,customer_name,customer_phone,customer_address,payment_method,total) VALUES(?,?,?,?,?,?)',[s.id,str(b.name,120),str(b.phone,20),str(b.address,255),str(b.pay||'COD',30),p.sell_price*q]);
      await query('INSERT INTO order_items(order_id,product_id,qty,wholesale_price,sell_price) VALUES(?,?,?,?,?)',[o.insertId,int(b.product,1,1e9),q,p.wholesale_price,p.sell_price]);
      return J({msg:'Order placed! We will call you.'});
    }
    const [s]=me?.role==='seller'?await query('SELECT id FROM stores WHERE owner_id=?',[me.id]):[];
    if(['addp','rmp','settings'].includes(a)&&!s)return J({error:'Store not found'},404);
    if(a==='addp'){
      const pid=int(b.product,1,1e9),price=int(b.price,0,10000000);
      if(!pid||price===null)return J({error:'Please enter a valid price'},400);
      if(!(await query('SELECT id FROM products WHERE id=? AND is_active=1',[pid])).length)return J({error:'Product not found'},404);
      await query('INSERT INTO store_products(store_id,product_id,sell_price) VALUES(?,?,?) ON DUPLICATE KEY UPDATE sell_price=VALUES(sell_price)',[s.id,pid,price]);return J({msg:'Saved to your store'});}
    if(a==='rmp'){await query('DELETE FROM store_products WHERE store_id=? AND product_id=?',[s.id,int(b.product,1,1e9,0)]);return J({});}
    if(a==='settings')return J({error:'Use the vendor dashboard to change store settings'},400);
    if(a==='approve'){const id=int(b.id,1,1e9,0);await query("UPDATE stores SET approval_status='approved',approved_at=NOW() WHERE id=?",[id]);await query("UPDATE users SET status='active' WHERE id=(SELECT owner_id FROM stores WHERE id=?)",[id]);return J({});}
    if(a==='newp'){await query('INSERT INTO products(title_en,title_bn,wholesale_price,suggested_price,image) VALUES(?,?,?,?,?)',[str(b.en,200),str(b.bn||b.en,200),int(b.w,0,10000000,0),int(b.s,0,10000000,null),str(b.img,2000)||null]);return J({msg:'Product added'});}
    return J({error:'Unknown action'},404);
  }catch(e){return fail(e);}
}
