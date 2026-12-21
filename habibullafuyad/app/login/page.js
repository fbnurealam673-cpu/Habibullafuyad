import {BRAND} from '@/lib/config';import {getSettings} from '@/lib/settings';import AuthShell from '@/components/AuthShell';import LoginForm from '@/components/LoginForm';
export const dynamic='force-dynamic';
export default async function Login(){
  const S=await getSettings(),name=S.site_name||BRAND;
  return <AuthShell S={S} name={name} action={['/register','একাউন্ট খুলুন']}><h1 className="text-3xl font-semibold text-center mt-7">লগইন করুন</h1><LoginForm/></AuthShell>;
}
