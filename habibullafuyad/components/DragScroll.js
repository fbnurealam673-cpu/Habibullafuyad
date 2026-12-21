'use client';
import {useRef} from 'react';
// Horizontal scroller: touch swipe works natively, mouse can drag too.
export default function DragScroll({className='',children}){
  const r=useRef(),st=useRef({d:false,x:0,l:0,m:false});
  const down=e=>{if(e.pointerType==='touch')return;st.current={d:true,x:e.clientX,l:r.current.scrollLeft,m:false};};
  const move=e=>{const s=st.current;if(!s.d)return;const dx=e.clientX-s.x;if(Math.abs(dx)>5)s.m=true;r.current.scrollLeft=s.l-dx;};
  const up=()=>{st.current.d=false;};
  return <div ref={r} className={`${className} overflow-x-auto cursor-grab [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`} style={{WebkitOverflowScrolling:'touch'}} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onClickCapture={e=>{if(st.current.m){e.preventDefault();e.stopPropagation();st.current.m=false;}}} onDragStart={e=>e.preventDefault()}>{children}</div>;
}
