const url=v=>/^https?:\/\//i.test(v||'')?v:'';
export default function Branches({items}){
  const B='rounded-full px-4 py-2 text-xs font-bold';
  return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{items.map((b,i)=>{const tel=b.phone.replace(/[^\d+]/g,''),n=tel.replace(/\D/g,''),wa=n.startsWith('0')?'88'+n:n;
    return <div key={i} className="border-t-4 border-t-orange-500 rounded-2xl bg-white shadow p-6 flex flex-col"><span className="self-start bg-slate-800 text-white rounded-xl px-3 py-2 text-sm font-bold">{String(i+1).padStart(2,'0')}</span>
      <b className="text-lg mt-3">{b.name}</b><p className="text-sm text-gray-600 mt-2">📍 {b.addr}</p>{b.man&&<p className="text-sm text-gray-600 mt-2">👤 {b.man}</p>}{b.phone&&<p className="text-sm font-semibold mt-2">📞 {b.phone}</p>}
      <div className="flex flex-wrap gap-2 mt-auto pt-4">{tel&&<><a href={'tel:'+tel} className={B+' bg-slate-800 text-white'}>Call</a><a href={'https://wa.me/'+wa} target="_blank" rel="noopener noreferrer" className={B+' bg-emerald-600 text-white'}>WhatsApp</a></>}
        <a href={url(b.map)||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(b.addr||b.name)} target="_blank" rel="noopener noreferrer" className={B+' bg-gray-100'}>Directions</a></div></div>})}</div>;
}
