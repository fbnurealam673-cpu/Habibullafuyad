'use client';
import {useEffect,useState} from 'react';

// Count-up number hook (smooth "TikTok style" counting)
function useCount(to,on,ms=1400){
  const [v,setV]=useState(0);
  useEffect(()=>{
    if(!on){setV(0);return;}
    let raf,t0;
    const step=t=>{if(!t0)t0=t;const p=Math.min((t-t0)/ms,1),e=1-Math.pow(1-p,3);setV(Math.round(to*e));if(p<1)raf=requestAnimationFrame(step);};
    raf=requestAnimationFrame(step);
    return()=>cancelAnimationFrame(raf);
  },[to,on,ms]);
  return v;
}
const Num=({to,on,suffix=''})=>{const v=useCount(to,on);return <>{v.toLocaleString('en-US')}{suffix}</>;};

export default function DashboardLive({d}){
  const [on,setOn]=useState(false),[per,setPer]=useState('d');
  useEffect(()=>{const t=setTimeout(()=>setOn(true),150);return()=>clearTimeout(t);},[]);

  // ring
  const R=82,C=2*Math.PI*R,ring=Math.min(Math.max(d.ring,0),100);
  // line chart
  const W=320,H=130,P=10,mx=Math.max(1,...d.orders.map(x=>x.c));
  const pts=d.orders.map((x,i)=>[P+i*((W-2*P)/Math.max(1,d.orders.length-1)),H-P-(x.c/mx)*(H-2*P-10)]);
  const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const area=line+` L${pts[pts.length-1][0]} ${H-P} L${pts[0][0]} ${H-P} Z`;
  // bars
  const bx=Math.max(1,...d.orders.map(x=>x.x));

  const bars=[
    ['Vendors',d.v.val,d.v.total,d.v.pct,'from-cyan-400 to-blue-500','#22d3ee','Approved vendors out of all vendors'],
    ['Products',d.p.val,d.p.total,d.p.pct,'from-violet-400 to-fuchsia-500','#a78bfa','Active products out of all products'],
    ['In stock',d.s.val,d.s.total,d.s.pct,'from-emerald-400 to-green-500','#34d399','In-stock products out of active products'],
    ['Out of stock',d.o.val,d.o.total,d.o.pct,'from-red-400 to-red-600','#f87171','Active products that are out of stock'],
    ['Sold',d.sold.val,d.sold.total,d.sold.pct,'from-amber-300 to-orange-500','#fbbf24','Products sold (confirmed / shipped / delivered orders)'],
    ['Pending',d.pend.val,d.pend.total,d.pend.pct,'from-rose-400 to-pink-600','#fb7185','Products waiting in pending orders'],
    ['Winning',d.win.val,d.win.total,d.win.pct,'from-yellow-300 to-lime-400','#facc15',`Best sellers (${d.rules.win}+ units sold)`],
    ['New products',d.nw.val,d.nw.total,d.nw.pct,'from-sky-300 to-indigo-500','#7dd3fc',`Added in the last ${d.rules.newDays} days`],
    ['Old products',d.old.val,d.old.total,d.old.pct,'from-slate-300 to-slate-500','#cbd5e1',`Added more than ${d.rules.newDays} days ago`],
    ['Viral products',d.vir.val,d.vir.total,d.vir.pct,'from-fuchsia-400 to-orange-500','#f0abfc',`${d.rules.viral}+ units sold in the last 7 days`],
  ];
  const tl=per==='d'?d.daily:d.monthly,tmx=Math.max(1,...tl.map(x=>x.sold)),vmx=Math.max(1,...tl.map(x=>x.v));
  const TAG={viral:['🔥 Viral','text-fuchsia-300 bg-fuchsia-500/15'],new:['✨ New','text-sky-300 bg-sky-500/15'],old:['📦 Old','text-slate-300 bg-slate-500/20']};

  return <div className="dl rounded-2xl p-3 sm:p-4 md:p-5 text-slate-200" style={{background:'radial-gradient(1200px 500px at 0% 0%,#0f2236 0%,#0a1220 55%,#070d18 100%)',border:'1px solid #16263a',boxShadow:'0 20px 50px -20px rgba(0,0,0,.6)'}}>
    <style>{`
      @keyframes dlPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(1.6)}}
      @keyframes dlShine{0%{transform:translateX(-120%)}100%{transform:translateX(320%)}}
      @keyframes dlFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
      .dl-card{background:rgba(15,27,44,.75);border:1px solid #17283d;border-radius:20px;backdrop-filter:blur(6px)}
      .dl-fill{position:relative;overflow:hidden}
      .dl-fill:after{content:'';position:absolute;top:0;bottom:0;width:35%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:dlShine 2.4s ease-in-out infinite}
    `}</style>

    <div className="flex items-center justify-between gap-2 mb-4">
      <h2 className="text-sm sm:text-base md:text-lg font-extrabold tracking-[.1em] text-slate-100">STORE DASHBOARD</h2>
      <span className="flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] sm:text-xs font-bold text-emerald-300" style={{background:'#10213a'}}><i className="w-2 h-2 rounded-full bg-emerald-400" style={{animation:'dlPulse 1.6s infinite',boxShadow:'0 0 10px #34d399'}}/>SYSTEM LIVE</span>
    </div>

    <div className="grid lg:grid-cols-12 gap-3 md:gap-4">
      {/* LEFT: ring + quick stats */}
      <div className="lg:col-span-3 flex flex-col items-center lg:items-start">
        <div className="relative w-[130px] h-[130px] sm:w-[150px] sm:h-[150px] mx-auto" style={{animation:'dlFloat 5s ease-in-out infinite'}}>
          <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
            <defs><filter id="dlGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
            <circle cx="100" cy="100" r={R} fill="none" stroke="#14243a" strokeWidth="16"/>
            <circle cx="100" cy="100" r={R} fill="none" stroke="#06e6ff" strokeWidth="16" strokeLinecap="round" filter="url(#dlGlow)" strokeDasharray={C} strokeDashoffset={on?C*(1-ring/100):C} style={{transition:'stroke-dashoffset 1.6s cubic-bezier(.22,1,.36,1)'}}/>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center"><b className="text-2xl sm:text-3xl font-extrabold text-white"><Num to={Math.round(ring)} on={on} suffix="%"/></b><span className="text-[9px] tracking-widest text-slate-400 mt-0.5">ORDER SUCCESS</span></div>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-1 gap-2 lg:gap-3 mt-4 w-full text-center lg:text-left">
          {[['TOTAL ORDERS',d.totalOrders,'text-white',''],['DELIVERED',d.delivered,'text-white',''],['VENDOR PROFIT',d.profit,'text-emerald-400','৳']].map(([l,v,c,pre])=><div key={l}><p className="text-[9px] sm:text-[10px] tracking-wider text-slate-400">{l}</p><b className={`text-base sm:text-lg font-bold ${c}`}>{pre}<Num to={v} on={on}/></b></div>)}
        </div>
      </div>

      {/* RIGHT */}
      <div className="lg:col-span-9 grid sm:grid-cols-2 gap-3 md:gap-4 content-start min-w-0">
        <div className="dl-card p-3 sm:p-4">
          <div className="flex justify-between items-baseline"><b className="text-cyan-300 tracking-wider text-[11px] sm:text-xs">ORDERS · 7 DAYS</b><span className="text-white font-semibold text-[11px] sm:text-xs"><Num to={d.weekOrders} on={on}/> orders</span></div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full mt-2 max-h-[90px]">
            <defs><linearGradient id="dlArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#06b6d4" stopOpacity=".55"/><stop offset="1" stopColor="#06b6d4" stopOpacity="0"/></linearGradient></defs>
            <path d={area} fill="url(#dlArea)" style={{opacity:on?1:0,transition:'opacity 1s ease .9s'}}/>
            <path d={line} fill="none" stroke="#22e0ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={on?0:1} style={{transition:'stroke-dashoffset 1.6s ease',filter:'drop-shadow(0 0 6px #22e0ff)'}}/>
          </svg>
          <div className="flex justify-between text-[10px] text-slate-500 mt-1">{d.orders.map(x=><span key={x.l}>{x.l}</span>)}</div>
        </div>

        <div className="dl-card p-3 sm:p-4">
          <div className="flex justify-between items-baseline"><b className="text-rose-400 tracking-wider text-[11px] sm:text-xs">CANCELLED / RETURNED</b><b className="text-rose-400 text-[11px] sm:text-xs"><Num to={d.weekBad} on={on}/> alerts</b></div>
          <div className="flex items-end justify-between h-[90px] mt-2 px-2">
            {d.orders.map((x,i)=><div key={x.l} className="flex flex-col items-center justify-end h-full w-full"><i className="block w-[7px] rounded-full" style={{height:on?`${Math.max(x.x/bx*100,x.x?12:5)}%`:'0%',background:'linear-gradient(#ff2d6f,#c2154a)',boxShadow:'0 0 10px rgba(255,45,111,.55)',transition:`height 1s cubic-bezier(.22,1,.36,1) ${i*.1}s`}}/></div>)}
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 mt-2">{d.orders.map(x=><span key={x.l}>{x.l}</span>)}</div>
        </div>

        {/* timeline: sold % and vendors added */}
        <div className="dl-card p-3 sm:p-4 sm:col-span-2">
          <div className="flex items-center justify-between gap-2 flex-wrap"><b className="text-emerald-300 tracking-wider text-[11px] sm:text-xs">SOLD % &amp; VENDORS ADDED</b>
            <div className="flex rounded-full p-0.5 text-[10px] sm:text-xs font-bold" style={{background:'#10213a'}}>{[['d','Daily'],['m','Monthly']].map(([k,l])=><button key={k} type="button" onClick={()=>setPer(k)} className={`px-3 py-1 rounded-full transition ${per===k?'bg-cyan-500 text-slate-900':'text-slate-300'}`}>{l}</button>)}</div></div>
          <div className="grid sm:grid-cols-2 gap-4 mt-3">
            {[['Products sold (% of all products)',tl.map(x=>x.sold),tmx,'linear-gradient(#fbbf24,#f97316)','%'],['Vendors added',tl.map(x=>x.v),vmx,'linear-gradient(#a78bfa,#6366f1)','']].map(([title,vals,mx,bg,u])=><div key={title}>
              <p className="text-[10px] sm:text-[11px] text-slate-400 mb-1">{title}</p>
              <div className="flex items-end gap-1 h-[84px]">{vals.map((v,i)=><div key={per+i} className="flex-1 flex flex-col items-center justify-end h-full min-w-0"><span className="text-[8px] sm:text-[9px] text-slate-300 mb-0.5">{v}{u}</span><i className="block w-full max-w-[18px] rounded-t-md" style={{height:on?`${Math.max(v/mx*70,v?6:2)}px`:'0px',background:bg,transition:`height .9s cubic-bezier(.22,1,.36,1) ${i*.05}s`}}/></div>)}</div>
              <div className="flex gap-1 mt-1">{tl.map((x,i)=><span key={per+i} className="flex-1 text-center text-[8px] sm:text-[9px] text-slate-500 min-w-0">{x.l}</span>)}</div>
            </div>)}
          </div>
        </div>

        {/* winning products */}
        <div className="dl-card p-3 sm:p-4 sm:col-span-2">
          <div className="flex items-center justify-between gap-2"><b className="text-yellow-300 tracking-wider text-[11px] sm:text-xs">🏆 WINNING PRODUCTS</b><span className="text-[10px] text-slate-400">{d.win.val} of {d.win.total}</span></div>
          <div className="mt-2 divide-y divide-white/5">{d.top.map((t,i)=><div key={i} className="flex items-center gap-2 py-1.5 text-xs"><span className="w-5 text-slate-500">{i+1}</span><span className="flex-1 min-w-0 truncate text-slate-200">{t.n}</span><span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${TAG[t.tag][1]}`}>{TAG[t.tag][0]}</span><b className="shrink-0 w-14 text-right text-white">{t.q} sold</b></div>)}
            {!d.top.length&&<p className="py-3 text-xs text-slate-400">No winning product yet. A product becomes a winner after {d.rules.win} or more units are sold.</p>}</div>
          <p className="mt-2 text-[10px] text-slate-500">New = added in last {d.rules.newDays} days · Old = older · Viral = {d.rules.viral}+ units in the last 7 days</p>
        </div>

        {/* progress bars */}
        <div className="dl-card p-3 sm:p-4 sm:col-span-2">
          <b className="text-amber-300 tracking-wider text-[11px] sm:text-xs">PLATFORM OVERVIEW</b>
          <div className="mt-3 grid md:grid-cols-2 gap-x-6 gap-y-3">
            {bars.map(([label,val,total,pct,grad,col,tip],i)=><div key={label} title={tip}>
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] mb-1.5 gap-2"><span className="tracking-widest text-slate-300 font-semibold">{label.toUpperCase()}</span><span className="text-slate-400"><b className="text-white"><Num to={val} on={on}/></b> / {total} · <b style={{color:col}}><Num to={pct} on={on} suffix="%"/></b></span></div>
              <div className="h-2.5 rounded-full" style={{background:'#12223a'}}><div className={`dl-fill h-full rounded-full bg-gradient-to-r ${grad}`} style={{width:on?`${Math.max(pct,pct>0?3:0)}%`:'0%',boxShadow:`0 0 14px ${col}88`,transition:`width 1.4s cubic-bezier(.22,1,.36,1) ${i*.12}s`}}/></div>
            </div>)}
          </div>

        </div>
      </div>
    </div>
  </div>;
}
