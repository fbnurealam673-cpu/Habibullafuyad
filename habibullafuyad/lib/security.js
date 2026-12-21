// Small security helpers used by every API route.
const hits=new Map();
export function limited(key,max,windowMs){const now=Date.now(),a=(hits.get(key)||[]).filter(x=>now-x<windowMs);a.push(now);hits.set(key,a);
  if(hits.size>5000)for(const [k,v] of hits)if(!v.some(x=>now-x<windowMs))hits.delete(k);return a.length>max;}
// Behind nginx/Cloudflare the LAST address is the one the proxy added, so a visitor cannot fake it by sending their own header.
export const clientIp=req=>{const x=(req.headers.get('x-forwarded-for')||'').split(',').map(s=>s.trim()).filter(Boolean);return x[x.length-1]||req.headers.get('x-real-ip')||'local';};
export function sameOrigin(req){const o=req.headers.get('origin');if(!o)return true;try{return new URL(o).host===req.headers.get('host');}catch{return false;}}
// Returns a Response when the request must be refused, otherwise null.
export function guard(req,name,max=120,windowMs=60000,maxBytes=2000000){
  if(!sameOrigin(req))return Response.json({error:'Request blocked'},{status:403});
  if((Number(req.headers.get('content-length'))||0)>maxBytes)return Response.json({error:'Request is too large'},{status:413});
  if(limited(name+':'+clientIp(req),max,windowMs))return Response.json({error:'Too many requests. Please wait a minute and try again.'},{status:429});
  return null;
}
// Safe JSON body (bad or empty JSON becomes {} instead of crashing the route)
export async function readJson(req){try{const b=await req.json();return b&&typeof b==='object'&&!Array.isArray(b)?b:{};}catch{return {};}}
// Generic error answer: the real error is only written to the server log, never shown to visitors
export function fail(e,status=500){console.error('[api]',e&&e.message?e.message:e);return Response.json({error:'Something went wrong. Please try again.'},{status});}

// ---- input cleaning ----
export const str=(v,max=255)=>String(v??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').trim().slice(0,max);
export const int=(v,min,max,d=null)=>{const n=parseInt(v,10);return Number.isFinite(n)&&n>=min&&n<=max?n:d;};
export const color=(v,d=null)=>/^#[0-9a-f]{3,8}$/i.test(String(v||'').trim())?String(v).trim():d;
// one safe image/link address: https://..., http://... or /uploads/file.ext (no spaces, quotes, brackets or semicolons)
export const safeUrl=v=>{v=String(v||'').trim();return /^(https?:\/\/[^\s'"()<>;\\]{1,500}|\/uploads\/[a-z0-9._-]{1,100})$/i.test(v)?v:null;};
// a list of addresses (one per line or comma separated), unsafe ones are dropped
export const safeUrls=(v,max=12)=>String(v||'').split(/[\n,]+/).map(safeUrl).filter(Boolean).slice(0,max).join('\n')||null;
export const phoneOk=v=>/^[0-9+\-\s]{6,20}$/.test(String(v||'').trim());
export const emailOk=v=>/^[^\s@]{1,64}@[^\s@]{1,120}\.[^\s@]{2,}$/.test(String(v||'').trim())&&String(v).length<=150;
export const domainOk=d=>/^(?=.{4,150}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(d);
