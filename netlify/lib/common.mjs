import {getStore} from "@netlify/blobs";
import {createHash,randomBytes,timingSafeEqual} from "node:crypto";
const TOKEN=process.env.TG_TOKEN||"";
const CHAT=process.env.TG_CHAT||"",INIT_PASS=process.env.ADMIN_PASS||"";
export const store=()=>getStore("shop");
export function cors(req){const o=req.headers.get("origin")||"";const ok=/^https:\/\/[a-z0-9-]+(--[a-z0-9-]+)?\.netlify\.app$/.test(o)||/^http:\/\/localhost(:\d+)?$/.test(o);
return ok?{"access-control-allow-origin":o,"access-control-allow-headers":"content-type,x-pass","access-control-allow-methods":"GET,POST,OPTIONS","vary":"origin"}:{}}
export const json=(req,d,st=200)=>new Response(JSON.stringify(d),{status:st,headers:{"content-type":"application/json","cache-control":"no-store",...cors(req)}});
export const txt=(req,t,st=200)=>new Response(t,{status:st,headers:{"cache-control":"no-store",...cors(req)}});
export const pre=req=>req.method==="OPTIONS"?new Response(null,{status:204,headers:cors(req)}):null;
const h=(p,s)=>createHash("sha256").update(s+":"+p).digest("hex");
const eq=(a,b)=>{a=Buffer.from(String(a));b=Buffer.from(String(b));return a.length===b.length&&timingSafeEqual(a,b)};
export async function authed(req){const p=req.headers.get("x-pass")||"";if(!p||p.length>200)return false;const a=await store().get("auth",{type:"json"});
return a?eq(h(p,a.salt),a.hash):eq(p,INIT_PASS)}
export async function setPass(p){const salt=randomBytes(8).toString("hex");await store().setJSON("auth",{salt,hash:h(p,salt)})}
export async function settings(){try{return (await store().get("settings",{type:"json"}))||{}}catch(e){return {}}}
export async function tg(text){if(process.env.TG_DRY){console.log("[TG]",text);return}
try{await fetch("https://api.telegram.org/bot"+TOKEN+"/sendMessage",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chat_id:CHAT,text:text.slice(0,4000)})})}catch(e){}}
export const day=(t=Date.now(),tz="Asia/Omsk")=>new Date(t).toLocaleDateString("sv",{timeZone:tz});
