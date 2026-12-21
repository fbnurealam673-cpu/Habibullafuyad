import {query} from '@/lib/db';
// Adds the new social-link columns automatically if they are missing (safe, runs once per server start).
const COLS=[['facebook_url','VARCHAR(255) NULL'],['tiktok_url','VARCHAR(255) NULL'],['instagram_url','VARCHAR(255) NULL'],['home_json','TEXT NULL']];
let done=false;
export async function ensureCols(){
  if(done)return;
  try{
    for(const [c,d] of COLS){
      const r=await query("SELECT COUNT(*) n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='stores' AND COLUMN_NAME=?",[c]);
      if(!Number(r[0].n))await query(`ALTER TABLE stores ADD COLUMN ${c} ${d}`);
    }
    done=true;
  }catch(e){console.error('ensureCols',e.message);}
}
