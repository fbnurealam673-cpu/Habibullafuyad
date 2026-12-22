import HomeView from '@/components/HomeView';import {getSettings} from '@/lib/settings';import {gsc} from '@/lib/seo';import {BRAND} from '@/lib/config';
export const dynamic='force-dynamic';
export async function generateMetadata(){const S=await getSettings();return {...(S.meta_title&&{title:S.meta_title}),...(S.meta_description&&{description:S.meta_description}),verification:gsc(S.gsc_code)};}
export default async function Home({searchParams}){const S=await getSettings();
  const ld={'@context':'https://schema.org','@type':'Organization',name:S.site_name||BRAND,telephone:S.phone||undefined,email:S.email||undefined,sameAs:[S.fb_url,S.tg_url,S.wa_channel].filter(Boolean)};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld).replace(/</g,'\\u003c')}}/><HomeView searchParams={searchParams}/></>;}
