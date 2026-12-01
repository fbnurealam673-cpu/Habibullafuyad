'use client';
export default function Form({action,children,className='',confirm}){
  return <form className={className} onSubmit={async e=>{
    e.preventDefault();
    if(confirm&&!window.confirm(confirm))return;
    const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
    const j=await r.json();
    if(!r.ok)return alert(j.error||'Error');
    if(j.msg)alert(j.msg);
    if(j.go)location.href=j.go;else location.reload();
  }}>{children}</form>;
}
