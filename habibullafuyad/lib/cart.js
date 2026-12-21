export const getCart=s=>{try{return JSON.parse(localStorage.getItem('cart_'+s)||'{}')}catch{return{}}};
export const setCart=(s,c)=>{localStorage.setItem('cart_'+s,JSON.stringify(c));window.dispatchEvent(new Event('cartchange'));};
