import {query} from '@/lib/db';
// Adds the new social-link columns automatically if they are missing (safe, runs once per server start).
const COLS=[['facebook_url','VARCHAR(255) NULL'],['tiktok_url','VARCHAR(255) NULL'],['instagram_url','VARCHAR(255) NULL'],['home_json','TEXT NULL'],['ga_id','VARCHAR(40) NULL'],['gtm_id','VARCHAR(40) NULL'],['pixel_id','VARCHAR(30) NULL'],['gsc_code','VARCHAR(120) NULL']].map(x=>['stores',...x]);
for(const t of ['products','store_products'])COLS.push([t,'meta_title','VARCHAR(160) NULL'],[t,'meta_description','VARCHAR(300) NULL'],[t,'image_alt','VARCHAR(200) NULL']);
let done=false;
export async function ensureCols(){
  if(done)return;
  try{
    // one lookup instead of one per column: much faster cold start
    const have=new Set((await query("SELECT TABLE_NAME t,COLUMN_NAME c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('stores','products','store_products')")).map(r=>r.t+'.'+r.c));
    for(const [t,c,d] of COLS)if(!have.has(t+'.'+c))await query(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`);
    done=true;
    for(const [n,on] of [['ix_p_active','products(is_active,id)'],['ix_p_cat','products(category_id,is_active,id)'],['ix_oi_product','order_items(product_id)']])
      await query(`CREATE INDEX ${n} ON ${on}`).catch(()=>{}); // already exists
  }catch(e){console.error('ensureCols',e.message);}
}
