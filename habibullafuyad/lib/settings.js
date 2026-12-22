import {unstable_cache} from 'next/cache';import {query} from '@/lib/db';
// cached across visitors; admin saves clear it through the 'site' tag
const load=unstable_cache(async()=>Object.fromEntries((await query('SELECT k,v FROM main_settings')).map(x=>[x.k,x.v])),['settings'],{revalidate:60,tags:['site']});
export async function getSettings(){try{return await load();}catch{return {};}}
