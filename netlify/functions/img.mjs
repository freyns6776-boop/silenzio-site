import {store} from "../lib/common.mjs";
export default async(req)=>{const k=new URL(req.url).searchParams.get("k")||"";if(!/^[\w-]{1,60}$/.test(k))return new Response("no",{status:404});const r=await store().getWithMetadata("img/"+k,{type:"arrayBuffer"});if(!r)return new Response("no",{status:404});return new Response(r.data,{headers:{"content-type":r.metadata.type,"cache-control":"public,max-age=31536000","access-control-allow-origin":"*"}})};
export const config={path:"/api/img"};
