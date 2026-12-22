// ID cleaning + map link helper
export const ids=(o={})=>{const c=(v,r)=>{v=String(v||'').trim();return r.test(v)?v:''};return {ga:c(o.ga,/^G-[A-Z0-9]+$/i),gtm:c(o.gtm,/^GTM-[A-Z0-9]+$/i),pixel:c(o.pixel,/^\d{8,20}$/)};};
// accepts the whole meta tag or only the code
export const gsc=v=>{v=String(v||'').trim();const m=v.match(/content=["']([^"']+)/);v=m?m[1]:v;return /^[\w-]{10,100}$/.test(v)?{google:v}:undefined;};
// accepts iframe code, embed link, or a plain address
export const mapSrc=v=>{v=String(v||'').trim();const m=v.match(/src=["']([^"']+)/);if(m)v=m[1];if(!v)return '';if(/^https:\/\/www\.google\.com\/maps/.test(v))return v;if(/^https?:/i.test(v))return '';return 'https://www.google.com/maps?q='+encodeURIComponent(v)+'&output=embed';};
