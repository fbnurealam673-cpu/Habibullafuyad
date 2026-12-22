import {query} from '@/lib/db';
// Adds the new social-link columns automatically if they are missing (safe, runs once per server start).
const COLS=[['facebook_url','VARCHAR(255) NULL'],['tiktok_url','VARCHAR(255) NULL'],['instagram_url','VARCHAR(255) NULL'],['home_json','TEXT NULL'],['ga_id','VARCHAR(40) NULL'],['gtm_id','VARCHAR(40) NULL'],['pixel_id','VARCHAR(30) NULL'],['gsc_code','VARCHAR(120) NULL']].map(x=>['stores',...x]);
for(const t of ['products','store_products'])COLS.push([t,'meta_title','VARCHAR(160) NULL'],[t,'meta_description','VARCHAR(300) NULL'],[t,'image_alt','VARCHAR(200) NULL']);
let done=false;
export async function ensureCols(){
  if(done)return;
  try{
    for(const [t,c,d] of COLS){
      const r=await query("SELECT COUNT(*) n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? AND COLUMN_NAME=?",[t,c]);
      if(!Number(r[0].n))await query(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`);
    }
    done=true;
  }catch(e){console.error('ensureCols',e.message);}
}
