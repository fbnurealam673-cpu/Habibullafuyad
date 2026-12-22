// Security headers for every page.
const headers=[
  {key:'X-Frame-Options',value:'SAMEORIGIN'},{key:'X-Content-Type-Options',value:'nosniff'},
  {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
  {key:'Strict-Transport-Security',value:'max-age=31536000; includeSubDomains'},
  // safe subset of CSP: blocks plugins, <base> tricks, framing by other sites and forms posting elsewhere
  {key:'Content-Security-Policy',value:"object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'"},
  {key:'Cross-Origin-Opener-Policy',value:'same-origin'}];
// image optimizer is not used by this site: switching it off closes that attack surface
module.exports={poweredByHeader:false,images:{unoptimized:true},async headers(){return [{source:'/(.*)',headers}];}};
