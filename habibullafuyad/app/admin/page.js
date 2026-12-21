import Link from 'next/link';import {query} from '@/lib/db';import DashboardLive from '@/components/DashboardLive';
export const dynamic='force-dynamic';
const n=async(sql)=>Number(Object.values((await query(sql))[0])[0]||0);
const pc=(a,b)=>b>0?Math.min(100,Math.round(a*100/b)):0;
// ---- Rules used by the live dashboard (change the numbers here if you want) ----
const NEW_DAYS=30;      // product added in the last 30 days = "New", older = "Old"
const VIRAL_UNITS=5;    // sold this many units in the last 7 days = "Viral"
const WIN_UNITS=3;      // sold this many units in total = "Winning"
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const p2=x=>String(x).padStart(2,'0');
async function liveData(){
  const OK="o.status IN ('confirmed','shipped','delivered')";
  const vT=await n('SELECT COUNT(*) FROM stores'),vA=await n("SELECT COUNT(*) FROM stores WHERE approval_status='approved'");
  const pT=await n('SELECT COUNT(*) FROM products'),pA=await n('SELECT COUNT(*) FROM products WHERE is_active=1'),pS=await n('SELECT COUNT(*) FROM products WHERE is_active=1 AND in_stock=1'),pO=await n('SELECT COUNT(*) FROM products WHERE is_active=1 AND in_stock=0');
  const pNew=await n(`SELECT COUNT(*) FROM products WHERE is_active=1 AND created_at>=DATE_SUB(NOW(),INTERVAL ${NEW_DAYS} DAY)`);
  const sold=await n(`SELECT COUNT(DISTINCT oi.product_id) FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE ${OK}`);
  const pend=await n("SELECT COUNT(DISTINCT oi.product_id) FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.status='pending'");
  const wins=await query(`SELECT p.id,p.title_en n,p.created_at,SUM(oi.qty) q,SUM(CASE WHEN o.created_at>=DATE_SUB(NOW(),INTERVAL 7 DAY) THEN oi.qty ELSE 0 END) q7 FROM order_items oi JOIN orders o ON o.id=oi.order_id JOIN products p ON p.id=oi.product_id WHERE ${OK} AND p.is_active=1 GROUP BY p.id,p.title_en,p.created_at HAVING SUM(oi.qty)>=${WIN_UNITS} ORDER BY q DESC`);
  const viral=await n(`SELECT COUNT(*) FROM (SELECT oi.product_id FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE ${OK} AND o.created_at>=DATE_SUB(NOW(),INTERVAL 7 DAY) GROUP BY oi.product_id HAVING SUM(oi.qty)>=${VIRAL_UNITS}) x`);
  const tO=await n('SELECT COUNT(*) FROM orders'),dO=await n("SELECT COUNT(*) FROM orders WHERE status='delivered'");
  const profit=await n("SELECT COALESCE(SUM((oi.sell_price-oi.wholesale_price)*oi.qty),0) FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.status='delivered'");
  // 7-day orders
  const rows=await query("SELECT DATE_FORMAT(created_at,'%m-%d') d,COUNT(*) c,SUM(status IN ('cancelled','returned')) x FROM orders WHERE created_at>=DATE_SUB(CURDATE(),INTERVAL 6 DAY) GROUP BY d");
  const m=Object.fromEntries(rows.map(r=>[r.d,r])),days=[];
  for(let i=6;i>=0;i--){const t=new Date();t.setDate(t.getDate()-i);const l=p2(t.getMonth()+1)+'-'+p2(t.getDate());days.push({l,c:Number(m[l]?.c||0),x:Number(m[l]?.x||0)});}
  // timeline: products sold (%) and vendors added, per day (10 days) and per month (6 months)
  const tl=async(fmt,from,len,key,lab)=>{
    const sr=await query(`SELECT DATE_FORMAT(o.created_at,'${fmt}') k,COUNT(DISTINCT oi.product_id) c FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE ${OK} AND o.created_at>=${from} GROUP BY k`);
    const vr=await query(`SELECT DATE_FORMAT(created_at,'${fmt}') k,COUNT(*) c FROM stores WHERE created_at>=${from} GROUP BY k`);
    const sm=Object.fromEntries(sr.map(r=>[r.k,Number(r.c)])),vm=Object.fromEntries(vr.map(r=>[r.k,Number(r.c)])),out=[];
    for(let i=len-1;i>=0;i--){const t=new Date();if(key==='d')t.setDate(t.getDate()-i);else{t.setDate(1);t.setMonth(t.getMonth()-i);}
      const k=key==='d'?p2(t.getMonth()+1)+'-'+p2(t.getDate()):t.getFullYear()+'-'+p2(t.getMonth()+1);
      out.push({l:lab(t),sold:pc(sm[k]||0,pA),v:vm[k]||0});}
    return out;};
  const daily=await tl('%m-%d','DATE_SUB(CURDATE(),INTERVAL 9 DAY)',10,'d',t=>p2(t.getDate()));
  const monthly=await tl('%Y-%m',"DATE_SUB(DATE_FORMAT(CURDATE(),'%Y-%m-01'),INTERVAL 5 MONTH)",6,'m',t=>MON[t.getMonth()]);
  const age=d=>(Date.now()-new Date(d).getTime())/86400000;
  return {v:{val:vA,total:vT,pct:pc(vA,vT)},p:{val:pA,total:pT,pct:pc(pA,pT)},s:{val:pS,total:pA,pct:pc(pS,pA)},o:{val:pO,total:pA,pct:pc(pO,pA)},sold:{val:sold,total:pA,pct:pc(sold,pA)},pend:{val:pend,total:pA,pct:pc(pend,pA)},win:{val:wins.length,total:pA,pct:pc(wins.length,pA)},
    nw:{val:pNew,total:pA,pct:pc(pNew,pA)},old:{val:Math.max(0,pA-pNew),total:pA,pct:pc(Math.max(0,pA-pNew),pA)},vir:{val:viral,total:pA,pct:pc(viral,pA)},
    top:wins.slice(0,8).map(w=>({n:w.n,q:Number(w.q),q7:Number(w.q7),tag:Number(w.q7)>=VIRAL_UNITS?'viral':(age(w.created_at)<=NEW_DAYS?'new':'old')})),
    rules:{newDays:NEW_DAYS,viral:VIRAL_UNITS,win:WIN_UNITS},daily,monthly,
    ring:pc(dO,tO),totalOrders:tO,delivered:dO,profit,orders:days,weekOrders:days.reduce((a,b)=>a+b.c,0),weekBad:days.reduce((a,b)=>a+b.x,0)};
}
const BG={pending:'bg-amber-100 text-amber-700',confirmed:'bg-blue-100 text-blue-700',shipped:'bg-indigo-100 text-indigo-700',delivered:'bg-emerald-100 text-emerald-700',cancelled:'bg-rose-100 text-rose-700'};
export default async function Dash(){
  const live=await liveData();
  const v=[await n("SELECT COUNT(*) FROM stores WHERE approval_status='approved'"),await n("SELECT COUNT(*) FROM stores WHERE approval_status='pending'"),await n('SELECT COUNT(*) FROM products WHERE is_active=1'),await n('SELECT COUNT(*) FROM orders'),await n("SELECT COALESCE(SUM((oi.sell_price-oi.wholesale_price)*oi.qty),0) FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.status='delivered'")];
  const os=await query('SELECT o.*,s.slug FROM orders o JOIN stores s ON s.id=o.store_id ORDER BY o.id DESC LIMIT 8'),pv=await query("SELECT s.id,s.store_name,s.slug,u.name,u.phone FROM stores s JOIN users u ON u.id=s.owner_id WHERE s.approval_status='pending' ORDER BY s.id DESC LIMIT 6");
  const C=[['Active vendors',v[0],'🏪','from-blue-500 to-blue-700'],['Pending vendors',v[1],'⏳','from-amber-400 to-orange-500'],['Products',v[2],'📦','from-violet-500 to-purple-700'],['Orders',v[3],'🧾','from-sky-500 to-cyan-600'],['Vendor profit','৳'+v[4].toLocaleString('en-US'),'💰','from-emerald-500 to-teal-600']];
  return <div className="space-y-6"><div><h1 className="text-xl sm:text-2xl font-bold text-slate-800">Welcome back 👋</h1><p className="text-slate-500 text-sm mt-1">Here is what is happening on your platform.</p></div>
    <DashboardLive d={live}/>
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">{C.map(([a,b,i,g])=><div key={a} className={`bg-gradient-to-br ${g} text-white rounded-xl p-3 sm:p-4 shadow-md`}><div className="text-xl sm:text-2xl">{i}</div><b className="text-lg sm:text-xl block mt-2">{b}</b><span className="text-xs sm:text-sm opacity-90">{a}</span></div>)}</div>
    <div className="flex flex-wrap gap-3">{[['/admin/products','＋ Add product'],['/admin/import','📥 Import CSV'],['/admin/media','🖼 Media'],['/admin/home','🏡 Edit home page']].map(([h,t])=><Link key={h} href={h} className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm hover:border-blue-400 hover:text-blue-600 transition">{t}</Link>)}</div>
    <div className="grid xl:grid-cols-3 gap-6"><div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div className="px-5 py-4 font-bold">Latest orders</div><table><thead><tr><th>Order</th><th>Vendor</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>{os.map(o=><tr key={o.id}><td className="font-semibold">#{o.id}</td><td>{o.slug}</td><td>{o.customer_name}</td><td className="font-semibold">৳{o.total}</td><td><span className={`text-xs rounded-full px-2.5 py-1 font-semibold ${BG[o.status]||''}`}>{o.status}</span></td></tr>)}</tbody></table>{!os.length&&<p className="p-5 text-sm text-slate-500">No orders yet.</p>}</div>
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm"><div className="px-5 py-4 font-bold flex justify-between">Pending vendors<Link href="/admin/vendors" className="text-sm text-blue-600 font-semibold">View all</Link></div><div className="px-5 pb-5 space-y-3">{pv.map(x=><div key={x.id} className="flex items-center gap-3 text-sm"><span className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">{x.store_name[0]}</span><div className="min-w-0"><b className="block truncate">{x.store_name}</b><span className="text-slate-500">{x.name} · {x.phone}</span></div></div>)}{!pv.length&&<p className="text-sm text-slate-500">No pending vendors 🎉</p>}</div></div></div></div>;
}
