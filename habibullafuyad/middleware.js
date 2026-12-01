import {NextResponse} from 'next/server';
// slug.ROOT_DOMAIN/path -> /store/slug/path ; seller's own domain -> /store/domain/path
export function middleware(req){
  const host=(req.headers.get('host')||'').toLowerCase(),root=process.env.ROOT_DOMAIN||'localhost:3000',bare=host.replace(/^www\./,'');
  if(bare===root||host.startsWith('127.')||host.startsWith('[::'))return NextResponse.next();
  const u=req.nextUrl.clone(),path=u.pathname==='/'?'':u.pathname;
  const key=host.endsWith('.'+root)?host.slice(0,-(root.length+1)):bare;
  u.pathname='/store/'+key+path;return NextResponse.rewrite(u);
}
export const config={matcher:['/((?!api|_next|uploads|favicon.ico).*)']};
