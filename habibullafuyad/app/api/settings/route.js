import {revalidateTag} from 'next/cache';import {guard,readJson,fail,str,color,safeUrl,safeUrls,domainOk} from '@/lib/security';import {query} from '@/lib/db';import {getSession} from '@/lib/auth';
// Old "store settings" endpoint (the vendor dashboard now uses /api/seller). Kept working, with every value checked.
export async function POST(req){
  revalidateTag('site');
  const _g=guard(req,'settings',60,60000);if(_g)return _g;
  const me=await getSession(),b=await readJson(req);
  if(me?.role!=='seller')return Response.json({error:'Login required'},{status:401});
  try{
    const root=(process.env.ROOT_DOMAIN||'').toLowerCase();
    const dom=String(b.domain||'').toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/.*$/,'').trim()||null;
    if(dom&&(!domainOk(dom)||dom===root||dom.endsWith('.'+root)))return Response.json({error:'Enter a valid domain like myshop.com'},{status:400});
    const pay=JSON.stringify(String(b.pay||'').split(',').map(x=>str(x,60)).filter(Boolean).slice(0,6));
    await query('UPDATE stores SET brand_name=?,logo_url=?,primary_color=?,footer_color=?,hero_image=?,hero_title=?,hero_subtitle=?,contact_phone=?,contact_email=?,contact_address=?,footer_text=?,ticker=?,meta_title=?,meta_description=?,payment_methods=?,custom_domain=? WHERE owner_id=?',
      [str(b.brand,120)||null,safeUrl(b.logo),color(b.color,'#1d4ed8'),color(b.fcolor),safeUrls(b.hero),str(b.title,200)||null,str(b.sub,255)||null,str(b.cphone,20)||null,str(b.email,150)||null,str(b.address,255)||null,str(b.footer,255)||null,str(b.ticker,2000)||null,str(b.meta_title,160)||null,str(b.meta_description,300)||null,pay,dom,me.id]);
    return Response.json({msg:'Store updated'});
  }catch(e){return e&&String(e.message).includes('Duplicate')?Response.json({error:'This domain is already used'},{status:400}):fail(e);}
}
