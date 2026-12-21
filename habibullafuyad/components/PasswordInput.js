'use client';
import {useState} from 'react';
export default function PasswordInput({name='password',placeholder='Password',className=''}){
  const [show,setShow]=useState(false);
  return <div className="relative"><input name={name} type={show?'text':'password'} required placeholder={placeholder} autoComplete="current-password" className={className+' pr-12'}/><button type="button" onClick={()=>setShow(!show)} aria-label="Show password" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-lg">{show?'🙈':'👁'}</button></div>;
}
