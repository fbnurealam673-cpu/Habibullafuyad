import {query} from '@/lib/db';import {getSettings} from '@/lib/settings';import Form from '@/components/Form';import {I,B} from '@/lib/ui';import VendorPassword from '@/components/VendorPassword';
export const dynamic='force-dynamic';
const ST=[['pending','Pending'],['approved','Approved'],['rejected','Rejected'],['blocked','Blocked']];
export default async function Vendors(){
  const S=await getSettings();
  const vs=await query(`SELECT s.id,s.slug,s.store_name,s.approval_status,s.custom_domain,u.name,u.phone,u.email,u.status,pk.name pkg,pk.price,
    (SELECT COALESCE(SUM((oi.sell_price-oi.wholesale_price)*oi.qty),0) FROM orders o JOIN order_items oi ON oi.order_id=o.id WHERE o.store_id=s.id AND o.status='delivered') profit,
    (SELECT COALESCE(SUM(amount),0) FROM vendor_ledger WHERE store_id=s.id AND kind='received') received,
    (SELECT COALESCE(SUM(amount),0) FROM vendor_ledger WHERE store_id=s.id AND kind='payout') paid
    FROM stores s JOIN users u ON u.id=s.owner_id JOIN packages pk ON pk.id=s.package_id ORDER BY s.id DESC`);
  const root=process.env.ROOT_DOMAIN||'localhost:3000';
  return <div className="space-y-4"><h1 className="font-bold text-slate-800 text-2xl">Vendors</h1>
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 text-sm"><b>Domain connection (DNS records to give the vendor)</b><div className="grid md:grid-cols-4 gap-3 mt-2">{[['A record (@)',S.server_ip||'set in Appearance'],['CNAME (www)',S.cname||root],['Nameserver 1',S.ns1||'—'],['Nameserver 2',S.ns2||'—']].map(([a,b])=><div key={a} className="bg-gray-50 rounded p-2"><p className="text-xs text-gray-500">{a}</p><b className="break-all">{b}</b></div>)}</div><p className="text-xs text-gray-500 mt-2">Vendor points the domain to these, then you add the domain below — the vendor's store opens on it.</p></div>
    {vs.map(v=>{const profit=Number(v.profit),rec=Number(v.received),paid=Number(v.paid);return <details key={v.id} className="bg-white border border-slate-200 rounded-xl shadow-sm" open={v.approval_status==='pending'}>
      <summary className="p-4 cursor-pointer flex flex-wrap gap-3 items-center"><b>{v.store_name}</b><span className="text-gray-500 text-sm">{v.slug}.{root} • {v.name} • {v.phone}</span><span className={`ml-auto text-xs rounded px-2 py-0.5 ${v.approval_status==='approved'?'bg-green-100 text-green-700':'bg-yellow-100 text-yellow-700'}`}>{v.approval_status}</span></summary>
      <div className="p-4 border-t grid md:grid-cols-2 xl:grid-cols-4 gap-5 text-sm">
        <div><b>Approval</b><Form action="admin" className="flex gap-2 mt-2"><input type="hidden" name="op" value="vstatus"/><input type="hidden" name="id" value={v.id}/><select name="status" defaultValue={v.status==='blocked'?'blocked':v.approval_status} className={I}>{ST.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select><button className={B}>Save</button></Form><p className="mt-2 text-gray-500">Package: {v.pkg} (৳{v.price})</p></div>
        <div><b>Payment account</b><div className="mt-2 space-y-1"><p>Package fee received: ৳{rec} / ৳{v.price} (due ৳{Math.max(0,v.price-rec)})</p><p>Vendor profit (delivered orders): ৳{profit}</p><p>Paid out to vendor: ৳{paid}</p><p className="font-bold">Payable to vendor: ৳{profit-paid}</p></div>
          <Form action="admin" className="flex gap-1 mt-2"><input type="hidden" name="op" value="vpay"/><input type="hidden" name="id" value={v.id}/><select name="kind" className="border rounded p-1"><option value="received">Received</option><option value="payout">Paid out</option></select><input name="amount" type="number" required placeholder="৳" className="border rounded p-1 w-20"/><input name="note" placeholder="Note" className="border rounded p-1 flex-1 min-w-0"/><button className="bg-blue-600 text-white rounded px-2">Add</button></Form></div>
        <div><b>Reset vendor password</b><VendorPassword id={v.id} login={v.email||v.phone}/></div>
        <div><b>Vendor domain</b><Form action="admin" className="flex gap-2 mt-2"><input type="hidden" name="op" value="vdomain"/><input type="hidden" name="id" value={v.id}/><input name="domain" defaultValue={v.custom_domain||''} placeholder="myshop.com" className={I}/><button className={B}>Save</button></Form><p className="mt-2 text-gray-500">{v.custom_domain?`Live on ${v.custom_domain} once DNS points to the server.`:'No custom domain. Subdomain works.'}</p></div></div></details>;})}
    {!vs.length&&<p className="text-gray-500">No vendors yet.</p>}</div>;
}
