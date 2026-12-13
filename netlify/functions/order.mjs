import {store,settings,tg,json,txt,pre,authed} from "../lib/common.mjs";
const ST=["новый","в работе","отправлен","выполнен","отменён"];
const c=(v,n)=>String(v??"").replace(/[\u0000-\u001f]/g," ").trim().slice(0,n);
export default async(req)=>{const p=pre(req);if(p)return p;const s=store(),u=new URL(req.url);
if(req.method==="GET"){if(!await authed(req))return txt(req,"bad pass",401);const {blobs}=await s.list({prefix:"orders/"});const keys=blobs.map(b=>b.key).sort().reverse().slice(0,+u.searchParams.get("limit")||300);
return json(req,(await Promise.all(keys.map(k=>s.get(k,{type:"json"})))).filter(Boolean))}
if(req.method!=="POST")return txt(req,"no",405);
let b;try{b=await req.json()}catch(e){return txt(req,"bad json",400)}
if(u.searchParams.get("status")){if(!await authed(req))return txt(req,"bad pass",401);const k="orders/"+c(b.id,40);if(!/^orders\/[\w-]+$/.test(k)||!ST.includes(b.status))return txt(req,"bad",400);const o=await s.get(k,{type:"json"});if(!o)return txt(req,"not found",404);o.status=b.status;await s.setJSON(k,o);return txt(req,"ok")}
// public order: recompute from stored products, never trust client prices
let P;const d=await s.get("products",{type:"json"});P=d||await (await fetch(new URL("/products.json",req.url))).json();
if(!Array.isArray(b.items)||!b.items.length||b.items.length>50)return txt(req,"empty",400);
const items=[];for(const it of b.items){const pr=P.products.find(x=>x.id==it.id);const q=Math.min(99,Math.max(1,Math.floor(+it.q||0)));if(pr)items.push({id:pr.id,cat:pr.cat,name:pr.name,specs:pr.specs||"",price:+pr.price||0,q})}
if(!items.length)return txt(req,"empty",400);
const name=c(b.name,80),contact=c(b.contact,80),address=c(b.address,200),comment=c(b.comment,500);
if(!contact)return txt(req,"Укажите телефон или Telegram",400);
const S=await settings();const sum=items.reduce((a,i)=>a+i.price*i.q,0);const disc=calcDisc(items,S.promos);const total=Math.max(0,sum-disc.total);
const now=Date.now(),id=now.toString(36)+"-"+Math.random().toString(36).slice(2,6),num=String(now).slice(-6);
const o={id,num,ts:now,status:"новый",items,sum,discount:disc.total,discLines:disc.lines,total,name,contact,address,comment};
await s.setJSON("orders/"+String(now).padStart(15,"0")+"-"+id.split("-")[1],{...o,id:String(now).padStart(15,"0")+"-"+id.split("-")[1]});
o.id=String(now).padStart(15,"0")+"-"+id.split("-")[1];
if(S.notify?.order!==false)await tg("📦 НОВЫЙ ЗАКАЗ №"+num+"\n"+items.map((i,n)=>`${n+1}. ${i.name} (${i.specs}) × ${i.q} = ${i.price*i.q} ₽`).join("\n")+(disc.lines.length?"\n"+disc.lines.map(l=>l.title+": −"+l.off+" ₽").join("\n"):"")+"\nИтого: "+total+" ₽\n\n👤 "+(name||"—")+"\n📞 "+contact+"\n📍 "+(address||"—")+(comment?"\n💬 "+comment:""));
return json(req,{ok:true,num,total,discount:disc.total})};
// same algorithm as in index.html
export function calcDisc(items,promos){const DEF=[{on:true,title:"Акция 2 жидкости",type:"set",cat:"liquids",n:2,off:50}];const lines=[];let total=0;const sum=items.reduce((a,i)=>a+i.price*i.q,0);
for(const p of (Array.isArray(promos)?promos:DEF)){if(!p||!p.on)continue;const inC=items.filter(i=>!p.cat||p.cat==="all"||i.cat===p.cat);const cnt=inC.reduce((a,i)=>a+i.q,0),cs=inC.reduce((a,i)=>a+i.q*i.price,0);let off=0;
if(p.type==="pct"){if(cnt&&sum>=(+p.min||0))off=Math.round(cs*Math.min(100,Math.max(0,+p.pct||0))/100)}else{const n=Math.max(1,+p.n||1);off=Math.floor(cnt/n)*Math.max(0,+p.off||0)}
if(off>0){lines.push({title:String(p.title||"Акция"),off});total+=off}}
total=Math.min(total,sum);return {total,lines}}
export const config={path:"/api/order"};
