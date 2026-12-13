import {store,settings,tg,day,txt,pre} from "../lib/common.mjs";
// POST {n,q,v,id} = cart add; POST ?pv=1 = page view
export default async(req)=>{const p=pre(req);if(p)return p;if(req.method!=="POST")return txt(req,"ok");try{const u=new URL(req.url),b=await req.json().catch(()=>({}));const S=await settings();const s=store(),k="stats/"+day(Date.now(),S.tz);
const st=(await s.get(k,{type:"json"}))||{pv:0,uv:[],carts:{}};
if(u.searchParams.get("pv")){st.pv++;const v=String(b.v||"").slice(0,12);if(v&&!st.uv.includes(v)&&st.uv.length<5000)st.uv.push(v);await s.setJSON(k,st);return txt(req,"ok")}
const name=String(b.n||'').slice(0,200),q=+b.q||1;st.carts[name]=(st.carts[name]||0)+1;await s.setJSON(k,st);
if(S.notify?.cart===false)return txt(req,"ok");
let city="";try{const g=req.headers.get('x-nf-geo');if(g)city=JSON.parse(Buffer.from(g,'base64').toString()).city||''}catch(e){}
await tg("🛒 Посетитель добавил в корзину:\n"+name+" — теперь "+q+" шт"+(city?"\n📍 "+city:"")+"\n👤 #"+String(b.v||'').slice(0,6))}catch(e){}return txt(req,'ok')}
export const config={path:"/api/cart"};
