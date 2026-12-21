export const sl=g=>'cat-'+[...String(g)].reduce((a,ch)=>(a*31+ch.codePointAt(0))>>>0,7).toString(36);
export function orderGroups(products,home){const cf=home?.cats||{};return [...new Set(products.map(p=>p.cat))].filter(g=>cf[g]?.show!==false).sort((a,b)=>((cf[a]?.order||0)||999)-((cf[b]?.order||0)||999));}
