import {useState,useEffect,useRef,useCallback} from 'react';
import {supabase,cloud,clientId} from './supabase.js';
/* ---- מקומי (IndexedDB): משמש כשאין חיבור לענן, וגם להעברת נתונים ישנים ---- */
const db=new Promise((res,rej)=>{const r=indexedDB.open('our-corner',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=async(mode,fn)=>{const d=await db;return new Promise((res,rej)=>{const q=fn(d.transaction('kv',mode).objectStore('kv'));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})};
/* ---- סטטוס שמירה ---- */
let busy=0,state='ok';const subs=new Set();
const setState=s=>{state=s;subs.forEach(f=>f(s))};
export const useSaveState=()=>{const [s,set]=useState(state);useEffect(()=>{subs.add(set);return()=>subs.delete(set)},[]);return s};
/* ---- תמונות בענן: data:URL <-> sb://path ---- */
const up=new Map(),pathUrl=new Map(),urlPath=new Map();
const newName=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10)+'.jpg';
async function encode(x){
if(typeof x==='string'){
if(x.startsWith('data:image')){if(!up.has(x)){const b=await (await fetch(x)).blob();const p=newName();const {error}=await supabase.storage.from('photos').upload(p,b,{contentType:'image/jpeg'});if(error)throw error;up.set(x,p)}return 'sb://'+up.get(x)}
if(urlPath.has(x))return 'sb://'+urlPath.get(x);return x}
if(Array.isArray(x)){const o=[];for(const y of x)o.push(await encode(y));return o}
if(x&&typeof x==='object'){const o={};for(const k in x)o[k]=await encode(x[k]);return o}
return x}
async function decode(x){
const paths=new Set();(function w(y){if(typeof y==='string'){if(y.startsWith('sb://'))paths.add(y.slice(5))}else if(y&&typeof y==='object')Object.values(y).forEach(w)})(x);
const need=[...paths].filter(p=>!pathUrl.has(p));
if(need.length){const {data}=await supabase.storage.from('photos').createSignedUrls(need,604800);(data||[]).forEach(d=>{if(d.signedUrl){pathUrl.set(d.path,d.signedUrl);urlPath.set(d.signedUrl,d.path)}})}
const m=y=>typeof y==='string'?(y.startsWith('sb://')?(pathUrl.get(y.slice(5))||''):y):Array.isArray(y)?y.map(m):y&&typeof y==='object'?Object.fromEntries(Object.entries(y).map(([k,v])=>[k,m(v)])):y;
return m(x)}
/* ---- ה-hook המרכזי ---- */
export function useStore(key,init){
const [v,setV]=useState(init);const [ready,setReady]=useState(false);
const R=useRef({dirty:false,val:init,timer:null,chain:Promise.resolve()}).current;R.val=v;
const flush=useCallback(()=>{clearTimeout(R.timer);R.timer=null;if(!R.dirty)return;R.dirty=false;const val=R.val;busy++;setState('saving');
R.chain=R.chain.then(async()=>{
if(cloud){const enc=await encode(val);const {error}=await supabase.from('kv').upsert({key,value:enc,by:clientId,updated_at:new Date().toISOString()});if(error)throw error}
else await tx('readwrite',s=>s.put(val,key))
}).then(()=>{busy--;if(!busy)setState('ok')}).catch(e=>{console.error(e);busy--;R.dirty=true;setState('err')})},[key]);
useEffect(()=>{let off=false;(async()=>{
try{
if(cloud){
const {data,error}=await supabase.from('kv').select('value').eq('key',key).maybeSingle();if(error)throw error;
if(data){const d=await decode(data.value);if(!off)setV(d)}
else{const l=await tx('readonly',s=>s.get(key)).catch(()=>undefined);if(l!==undefined&&!off){R.dirty=true;setV(l)}} /* העברת נתונים מקומיים לענן */
}else{const x=await tx('readonly',s=>s.get(key));if(x!==undefined&&!off)setV(x)}
}catch(e){console.error(e);setState('err')}
if(!off)setReady(true)})();return()=>{off=true}},[key]);
useEffect(()=>{if(ready&&R.dirty){clearTimeout(R.timer);R.timer=setTimeout(flush,cloud?700:0)}},[v,ready]);
useEffect(()=>()=>flush(),[flush]);
useEffect(()=>{const f=()=>document.visibilityState==='hidden'&&flush();document.addEventListener('visibilitychange',f);return()=>document.removeEventListener('visibilitychange',f)},[flush]);
useEffect(()=>{if(!cloud)return;
const ch=supabase.channel('kv-'+key+'-'+clientId).on('postgres_changes',{event:'*',schema:'public',table:'kv',filter:'key=eq.'+key},async p=>{const n=p.new;if(!n||n.by===clientId)return;setV(await decode(n.value))}).subscribe();
return()=>{supabase.removeChannel(ch)}},[key]);
const set=useCallback(fn=>{R.dirty=true;setV(fn)},[]);
return [v,set]}
export const readImage=(file,max=1000)=>new Promise(res=>{const img=new Image();img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};img.src=URL.createObjectURL(file)});
export const uid=()=>Math.random().toString(36).slice(2,10);
