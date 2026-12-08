// Animated artwork for the right side of the main hero (pure CSS, see globals.css ".hero-art").
export default function HeroArt({t}){
  const bars=[42,64,50,78,58,90,72];
  return <div className="hero-art relative w-full aspect-square select-none" aria-hidden="true">
    <div className="ha-glow"/><div className="ha-ring ha-r1"/><div className="ha-ring ha-r2"/>
    <div className="ha-core"><div className="flex gap-1.5 mb-3"><i className="w-2.5 h-2.5 rounded-full bg-rose-400"/><i className="w-2.5 h-2.5 rounded-full bg-amber-300"/><i className="w-2.5 h-2.5 rounded-full bg-emerald-400"/></div>
      <p className="text-[11px] uppercase tracking-wider opacity-70">{t('আজকের বিক্রি','Today sales')}</p><b className="block text-2xl sm:text-3xl mt-0.5">৳ 24,850</b><span className="text-xs text-emerald-300">▲ 18.4%</span>
      <div className="ha-bars mt-3">{bars.map((h,i)=><i key={i} className="ha-bar" style={{height:h+'%',animationDelay:(i*0.25)+'s'}}/>)}</div></div>
    <div className="ha-chip ha-c1">🛒 {t('নতুন অর্ডার','New order')} <b>#1024</b></div>
    <div className="ha-chip ha-c2">💰 +৳650 {t('লাভ','profit')}</div>
    <div className="ha-chip ha-c3 hidden sm:flex">🚚 {t('ডেলিভারি সম্পন্ন','Delivered')}</div>
    <div className="ha-chip ha-c4 hidden sm:flex">⭐ 4.9</div></div>;
}
