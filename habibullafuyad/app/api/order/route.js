import {guard,readJson,fail,str,int,phoneOk} from '@/lib/security';import {query} from '@/lib/db';
const J=(o,s=200)=>Response.json(o,{status:s});
export async function POST(req){
  const _g=guard(req,'order',20,60000);if(_g)return _g;
  const b=await readJson(req);
  try{
    const [s]=await query("SELECT id FROM stores WHERE slug=? AND approval_status='approved'",[str(b.slug,60)]);
    const items=Array.isArray(b.items)?b.items.slice(0,30):[];
    if(!s||!items.length)return J({error:'Store or items not found'},404);
    const name=str(b.name,120),phone=str(b.phone,20),address=str(b.address,255),pay=str(b.pay||'COD',40),trx=str(b.trx,60),payer=str(b.payer,20);
    if(!name||!address||!phoneOk(phone))return J({error:'Please enter your name, a valid phone number and address'},400);
    if(/bkash|nagad/i.test(pay)&&!trx)return J({error:'Transaction ID required'},400);
    const rows=[];let total=0;
    for(const it of items){
      const pid=int(it&&it.product,1,1e9);if(!pid)continue;
      // price always comes from the database, never from the browser; deleted products cannot be ordered
      const [p]=await query('SELECT p.wholesale_price,sp.sell_price FROM store_products sp JOIN products p ON p.id=sp.product_id WHERE sp.store_id=? AND sp.product_id=? AND p.is_active=1',[s.id,pid]);
      if(!p)continue;const q=int(it.qty,1,100,1);total+=p.sell_price*q;rows.push([pid,q,p.wholesale_price,p.sell_price]);
    }
    if(!rows.length)return J({error:'No valid products'},400);
    const o=await query('INSERT INTO orders(store_id,customer_name,customer_phone,customer_address,payment_method,payment_trx,payer_number,total) VALUES(?,?,?,?,?,?,?,?)',[s.id,name,phone,address,pay,trx||null,payer||null,total]);
    for(const r of rows)await query('INSERT INTO order_items(order_id,product_id,qty,wholesale_price,sell_price) VALUES(?,?,?,?,?)',[o.insertId,...r]);
    return J({msg:'Order placed',id:o.insertId});
  }catch(e){return fail(e);}
}
