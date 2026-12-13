import {store,authed,json,txt,pre,setPass,settings} from "../lib/common.mjs";
export default async(req)=>{const p=pre(req);if(p)return p;const u=new URL(req.url);
if(req.method==="GET"&&!u.searchParams.get("stats"))return json(req,await settings());
if(!await authed(req))return txt(req,"bad pass",401);
const s=store();
if(u.searchParams.get("stats")){const days=[];const {blobs}=await s.list({prefix:"stats/"});for(const b of blobs.slice(-60))days.push({day:b.key.slice(6),...await s.get(b.key,{type:"json"})});return json(req,days)}
let j;try{j=await req.json()}catch(e){return txt(req,"bad json",400)}
if(u.searchParams.get("pass")){const n=String(j.pass||"");if(n.length<6||n.length>100)return txt(req,"Пароль 6-100 символов",400);await setPass(n);return txt(req,"ok")}
if(!j||typeof j!=="object"||Array.isArray(j))return txt(req,"bad",400);const t=JSON.stringify(j);if(t.length>100000)return txt(req,"too big",413);
await s.set("settings",t);return txt(req,"saved")};
export const config={path:"/api/settings"};
