import {query} from '@/lib/db';
export async function getSettings(){try{const r=await query('SELECT k,v FROM main_settings');return Object.fromEntries(r.map(x=>[x.k,x.v]));}catch{return {};}}
