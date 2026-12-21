// Browser helper used by every upload button. Big photos are shrunk first (hosts like Vercel refuse bodies over 4.5MB).
async function shrink(f){
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size<900*1024)return f;
  try{
    const img=await createImageBitmap(f),k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const b=await new Promise(r=>c.toBlob(r,'image/webp',0.85));
    return b&&b.size<f.size?new File([b],f.name,{type:b.type}):f;
  }catch{return f;}
}
export async function uploadFile(file){
  const f=await shrink(file);
  if(f.size>4*1048576)throw new Error('ফাইলটি অনেক বড় (সর্বোচ্চ ৪MB)। ছোট ফাইল দিন।');
  const d=new FormData();d.append('file',f);
  const r=await fetch('/api/media',{method:'POST',body:d});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.url)throw new Error(j.error||`আপলোড হয়নি (error ${r.status})`);
  return j.url;
}
