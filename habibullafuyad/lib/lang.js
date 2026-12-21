import {cookies} from 'next/headers';
export function T(){const bn=(cookies().get('lang')?.value||'bn')==='bn';return (b,e)=>bn?b:e;}
