import Form from '@/components/Form';import {I,B} from '@/lib/ui';
export default function Security(){
  const F=({l,n})=><label className="block text-xs font-semibold text-slate-600"><span className="block mb-1">{l}</span><input name={n} type="password" required autoComplete="off" className={I}/></label>;
  return <div className="max-w-xl space-y-5"><div><h1 className="text-3xl font-bold text-slate-800">Security</h1><p className="text-sm text-slate-500 mt-1">Change your admin password. Use at least 10 characters.</p></div>
    <Form action="admin" className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4"><input type="hidden" name="op" value="changepass"/><F l="Current password" n="current"/><F l="New password" n="next"/><F l="New password again" n="again"/><button className={B}>Change password</button></Form>
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 text-sm text-slate-600 space-y-2"><b className="text-slate-800">Before going live</b><p>• Set a long random <code>JWT_SECRET</code> in <code>.env.local</code> (see CODE_GUIDE.md).</p><p>• Use HTTPS (SSL) on your domain.</p><p>• Change the demo vendor password too.</p></div></div>;
}
