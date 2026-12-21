'use client';
import {useEffect} from 'react';
// Fades sections in as they are scrolled into view. Content stays visible if JavaScript fails.
export default function Reveal(){
  useEffect(()=>{
    if(!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const io=new IntersectionObserver(a=>a.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('rv-off');io.unobserve(e.target);}}),{rootMargin:'0px 0px -40px'});
    document.querySelectorAll('.rv').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('rv-off');io.observe(el);}});
    return()=>io.disconnect();
  },[]);
  return null;
}
