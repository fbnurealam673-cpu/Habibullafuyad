import {BRAND} from '@/lib/config';import {getSettings} from '@/lib/settings';import {query} from '@/lib/db';import AuthShell from '@/components/AuthShell';import RegisterForm from '@/components/RegisterForm';
export const dynamic='force-dynamic';
export default async function Register({searchParams}){
  const S=await getSettings(),name=S.site_name||BRAND;
  const districts=await query('SELECT id,name_en,name_bn FROM districts ORDER BY name_en');
  const packages=await query('SELECT * FROM packages WHERE is_active=1 ORDER BY sort_order');
  return <AuthShell S={S} name={name} action={['/login','লগিন']}><h1 className="text-3xl font-semibold text-center mt-7">একাউন্ট খুলুন</h1>
    <RegisterForm districts={districts} packages={packages} defaultRef={String(searchParams?.ref||'').slice(0,40)}/></AuthShell>;
}
