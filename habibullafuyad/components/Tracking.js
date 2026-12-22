'use client';
import Script from 'next/script';import {usePathname} from 'next/navigation';import {useEffect,useRef} from 'react';
export default function Tracking({ga,gtm,pixel}){
  const path=usePathname(),first=useRef(true);
  useEffect(()=>{if(first.current){first.current=false;return;}window.fbq?.('track','PageView');},[path]);
  return <>{ga&&<><Script src={'https://www.googletagmanager.com/gtag/js?id='+ga} strategy="afterInteractive"/><Script id={'ga-'+ga}>{`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${ga}');`}</Script></>}
    {gtm&&<Script id={'gtm-'+gtm}>{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}</Script>}
    {pixel&&<Script id={'px-'+pixel}>{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}</Script>}</>;
}
