import {query} from '@/lib/db';
// Adds the editable package columns automatically if they are missing.
const COLS=[['tagline','VARCHAR(160) NULL'],['badge','VARCHAR(40) NULL'],['period','VARCHAR(30) NULL'],['description','TEXT NULL']];
let done=false;
export async function ensurePk(){
  if(done)return;
  try{for(const [c,d] of COLS){const r=await query("SELECT COUNT(*) n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='packages' AND COLUMN_NAME=?",[c]);if(!Number(r[0].n))await query(`ALTER TABLE packages ADD COLUMN ${c} ${d}`);}done=true;}
  catch(e){console.error('ensurePk',e.message);}
}
