import {store,authed,json,txt,pre} from "../lib/common.mjs";
export default async(req)=>{const p=pre(req);if(p)return p;const s=store(),u=new URL(req.url);
if(req.method==="GET"){const d=await s.get("products");if(d)return json(req,JSON.parse(d));const r=await fetch(new URL("/products.json",req.url));return json(req,await r.json())}
if(!await authed(req))return txt(req,"bad pass",401);
if(u.searchParams.get("check"))return txt(req,"ok");
if(u.searchParams.get("img")){const b=await req.arrayBuffer();if(b.byteLength>3e6)return txt(req,"too big",413);const t=req.headers.get("content-type")||"image/jpeg";if(!/^image\/(jpeg|png|webp)$/.test(t))return txt(req,"bad type",400);
const k=Date.now()+"-"+Math.random().toString(36).slice(2,7);await s.set("img/"+k,b,{metadata:{type:t}});return json(req,{url:new URL("/api/img?k="+k,req.url).pathname+"?k="+k})}
let j;try{j=await req.json()}catch(e){return txt(req,"bad json",400)}
if(!j||!Array.isArray(j.products))return txt(req,"bad",400);
const B=["hit","new","low"];
j.products=j.products.slice(0,1000).map((p,i)=>({id:+p.id||i+1,cat:String(p.cat||"liquids").slice(0,30),name:String(p.name||"").slice(0,200),specs:String(p.specs||"").slice(0,200),price:Math.max(0,+p.price||0),img:String(p.img||"").slice(0,500),stock:!!p.stock,meta:String(p.meta||"").slice(0,200),badge:B.includes(p.badge)?p.badge:""}));
await s.set("products",JSON.stringify(j));return txt(req,"saved")};
export const config={path:"/api/products"};
