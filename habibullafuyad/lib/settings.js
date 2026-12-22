import {cache} from 'react';
import {query} from '@/lib/db';
export const getSettings=cache(async function(){try{const r=await query('SELECT k,v FROM main_settings');return Object.fromEntries(r.map(x=>[x.k,x.v]));}catch{return {};}});
