import bcrypt from 'bcryptjs';import {query} from '@/lib/db';import Link from 'next/link';import {redirect} from 'next/navigation';import {getSession} from '@/lib/auth';import Form from '@/components/Form';import AdminNav from '@/components/AdminNav';import AdminTop from '@/components/AdminTop';
export default async function AdminLayout({children}){
  const me=await getSession();if(me?.role!=='admin')redirect('/login');
  const [wu]=await query('SELECT password_hash FROM users WHERE id=?',[me.id]);const weak=wu?await bcrypt.compare('admin123',wu.password_hash):false;
  return <div className="adm min-h-screen flex bg-slate-50 text-slate-800">
    <aside id="adm-side" className="w-64 shrink-0 bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 text-slate-300 text-sm flex flex-col fixed lg:sticky inset-y-0 left-0 z-50 lg:z-auto -translate-x-full lg:translate-x-0 transition-transform duration-200 top-0 h-screen">
      <div className="px-5 py-6 flex items-center gap-3"><span className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-lg shadow-lg">⚙</span><div><b className="text-white block leading-tight">Admin Panel</b><span className="text-xs text-slate-400">Manage your platform</span></div></div>
      <AdminNav/><div className="p-4 border-t border-white/10"><Form action="logout"><button className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 hover:text-white">⏻ Logout</button></Form></div></aside>
    <div className="flex-1 min-w-0 flex flex-col"><AdminTop/><main className="p-3 sm:p-5 md:p-8 max-w-[1400px] w-full">{weak&&<Link href="/admin/security" className="block bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-3 mb-5 text-sm font-semibold">⚠ You are still using the default admin password. Click here to change it now.</Link>}{children}</main></div></div>;
}
