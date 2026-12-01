import fs from 'fs';import path from 'path';
const T={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',mp4:'video/mp4',webm:'video/webm',svg:'image/svg+xml'};
export async function GET(_,{params}){
  const n=params.name;if(!/^[a-z0-9._-]+$/i.test(n)||n.includes('..'))return new Response('Not found',{status:404});
  try{const b=fs.readFileSync(path.join(process.cwd(),'uploads',n));return new Response(b,{headers:{'Content-Type':T[n.split('.').pop().toLowerCase()]||'application/octet-stream','Cache-Control':'public, max-age=31536000','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; sandbox"}});}
  catch{return new Response('Not found',{status:404});}
}
