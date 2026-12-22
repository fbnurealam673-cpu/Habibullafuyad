'use client';
import {useEffect} from 'react';
export default function Anim(){
  useEffect(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;let ctx,off;
    // loaded after the page is shown, so it does not slow the first paint
    Promise.all([import('gsap'),import('gsap/ScrollTrigger')]).then(([{gsap},{ScrollTrigger}])=>{if(off)return;gsap.registerPlugin(ScrollTrigger);
      ctx=gsap.context(()=>{gsap.from('.hero-in > *',{y:30,opacity:0,duration:.7,stagger:.1,ease:'power3.out',clearProps:'all'});
        gsap.utils.toArray('#new .grid, #packages .grid, #branches .grid, #video .grid').forEach(g=>gsap.from(g.children,{y:40,opacity:0,duration:.6,stagger:.06,ease:'power2.out',clearProps:'all',scrollTrigger:{trigger:g,start:'top 85%',once:true}}));});});
    return()=>{off=true;ctx?.revert();};},[]);
  return null;
}
