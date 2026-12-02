import {useState,useEffect} from 'react';
const db=new Promise((res,rej)=>{const r=indexedDB.open('our-corner',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=async(mode,fn)=>{const d=await db;return new Promise((res,rej)=>{const q=fn(d.transaction('kv',mode).objectStore('kv'));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})};
export function useStore(key,init){const [v,setV]=useState(init);const [ready,setReady]=useState(false);
useEffect(()=>{tx('readonly',s=>s.get(key)).then(x=>{if(x!==undefined)setV(x);setReady(true)})},[key]);
useEffect(()=>{if(ready)tx('readwrite',s=>s.put(v,key))},[v,ready,key]);
return [v,setV]}
export const readImage=(file,max=1000)=>new Promise(res=>{const img=new Image();img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};img.src=URL.createObjectURL(file)});
export const uid=()=>Math.random().toString(36).slice(2,10);
