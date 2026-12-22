import {SignJWT,jwtVerify} from 'jose';import {cookies} from 'next/headers';import crypto from 'crypto';import {query} from '@/lib/db';
const key=()=>{const k=process.env.JWT_SECRET||'';if(process.env.NODE_ENV==='production'&&(k.length<24||/^change[-_]?(me|this)/i.test(k)))throw new Error('Set a strong JWT_SECRET (24+ characters) in .env.local');return new TextEncoder().encode(k||'dev-secret');};
// fingerprint of the current password: when the password changes/resets, every older login stops working
const fp=h=>crypto.createHash('sha256').update(String(h||'')).digest('hex').slice(0,16);
export async function setSession(u){const t=await new SignJWT({id:u.id,role:u.role,ph:fp(u.password_hash)}).setProtectedHeader({alg:'HS256'}).setExpirationTime('7d').sign(key());cookies().set('s',t,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'&&process.env.COOKIE_SECURE!=='0',path:'/',maxAge:604800});}
// Valid only while the account still exists, is active and the password is unchanged (blocked vendors are logged out at once)
export async function getSession(){const t=cookies().get('s')?.value;if(!t)return null;
  try{const p=(await jwtVerify(t,key())).payload;const [u]=await query('SELECT id,role,status,password_hash FROM users WHERE id=?',[p.id]);
    if(!u||u.status!=='active'||u.role!==p.role||fp(u.password_hash)!==p.ph)return null;return {id:u.id,role:u.role};}catch{return null}}
