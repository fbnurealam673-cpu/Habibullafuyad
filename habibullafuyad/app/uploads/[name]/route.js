import fs from 'fs';import path from 'path';import {query} from '@/lib/db';
export const dynamic='force-dynamic';
const T={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',mp4:'video/mp4',webm:'video/webm',svg:'image/svg+xml'};
export async function GET(req,{params}){
  const n=params.name,no=()=>new Response('Not found',{status:404});
  if(!/^[a-z0-9._-]+$/i.test(n)||n.includes('..'))return no();
  let b;
  try{b=fs.readFileSync(path.join(process.cwd(),'uploads',n));}
  catch{try{const [r]=await query('SELECT data FROM media_files WHERE name=?',[n]);b=r?.data;}catch{}}
  if(!b)return no();
  const h={'Content-Type':T[n.split('.').pop().toLowerCase()]||'application/octet-stream','Cache-Control':'public, max-age=31536000','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; sandbox"};
  // video players (especially iPhone) ask for the file in pieces
  const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'');
  if(m){const s=+m[1],e=Math.min(m[2]?+m[2]:b.length-1,b.length-1);if(s<=e)return new Response(b.subarray(s,e+1),{status:206,headers:{...h,'Content-Range':`bytes ${s}-${e}/${b.length}`}});}
  return new Response(b,{headers:h});
}
