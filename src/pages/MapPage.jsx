import React,{useEffect,useRef,useState} from 'react';import L from 'leaflet';import {useStore,readImage,uid} from '../store.js';
export default function MapPage(){
const [places,setPlaces]=useStore('places',[]);const [route,setRoute]=useState(false);const [draft,setDraft]=useState(null);const [sel,setSel]=useState(null);
const [q,setQ]=useState('');const [res,setRes]=useState(null);const [busy,setBusy]=useState(false);
const el=useRef(),map=useRef(),layer=useRef();
const blank=(lat,lng,name='')=>({id:uid(),name,date:'',story:'',photos:[],lat,lng});
useEffect(()=>{const m=L.map(el.current).setView([35,15],3);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(m);
layer.current=L.layerGroup().addTo(m);m.on('click',e=>setDraft(blank(e.latlng.lat,e.latlng.lng)));map.current=m;return()=>m.remove()},[]);
useEffect(()=>{const g=layer.current;g.clearLayers();const icon=L.divIcon({className:'',html:'<div class="pin"></div>',iconSize:[34,34],iconAnchor:[17,34]});
places.forEach(p=>L.marker([p.lat,p.lng],{icon}).on('click',e=>{L.DomEvent.stop(e);setSel(p.id)}).addTo(g));
if(route&&places.length>1){const s=[...places].sort((a,b)=>(a.date||'').localeCompare(b.date||''));L.polyline(s.map(p=>[p.lat,p.lng]),{color:'#6e2434',dashArray:'8 8'}).addTo(g)}},[places,route]);
const search=async e=>{e.preventDefault();if(!q.trim())return;setBusy(true);setRes(null);
try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=he&q='+encodeURIComponent(q));setRes(await r.json())}catch{setRes([])}setBusy(false)};
const pick=r=>{map.current.flyTo([+r.lat,+r.lon],12);setDraft(blank(+r.lat,+r.lon,r.display_name.split(',')[0]));setRes(null);setQ('')};
const go=p=>{map.current.flyTo([p.lat,p.lng],11);setSel(p.id)};
const p=places.find(x=>x.id===sel);
const addPhotos=async e=>{const o=[];for(const f of e.target.files)o.push(await readImage(f,800));setDraft(d=>({...d,photos:[...d.photos,...o]}))};
const save=()=>{if(!draft.name.trim())return;setPlaces(l=>l.some(x=>x.id===draft.id)?l.map(x=>x.id===draft.id?draft:x):[...l,draft]);setDraft(null)};
return <section><h2>המפה שלנו</h2>
<form className="search" onSubmit={search}><input placeholder="לאן נסענו? חפשו עיר או מקום" value={q} onChange={e=>setQ(e.target.value)}/><button className="btn">{busy?'מחפש…':'חיפוש'}</button></form>
{res&&<div className="results">{res.length?res.map(r=><button key={r.place_id} onClick={()=>pick(r)}>{r.display_name}</button>):<p className="empty">לא נמצאו תוצאות. אפשר גם ללחוץ ישר על המפה.</p>}</div>}
<div ref={el} className="map"/>
<div className="row chips"><span>{places.length?'המקומות שלנו:':'לחצו על המפה כדי להוסיף את המקום הראשון'}</span>
{places.map(x=><button key={x.id} className="chip" onClick={()=>go(x)}>♥ {x.name}</button>)}
{places.length>1&&<button className="lnk" onClick={()=>setRoute(!route)}>{route?'הסתרת מסלול':'הצגת מסלול'}</button>}</div>
{draft&&<div className="overlay" onClick={()=>setDraft(null)}><div className="panel modal" onClick={e=>e.stopPropagation()}><h3>{places.some(x=>x.id===draft.id)?'עריכת מקום':'מקום חדש'}</h3>
<input placeholder="שם המקום" value={draft.name} autoFocus onChange={e=>setDraft({...draft,name:e.target.value})}/>
<input type="date" value={draft.date} onChange={e=>setDraft({...draft,date:e.target.value})}/>
<textarea rows="3" placeholder="מה קרה שם? (לא חובה)" value={draft.story} onChange={e=>setDraft({...draft,story:e.target.value})}/>
<label className="btn ghost">הוספת תמונות{draft.photos.length?` (${draft.photos.length})`:''}<input type="file" accept="image/*" multiple hidden onChange={addPhotos}/></label>
<div className="row"><button className="btn" onClick={save}>שמירה</button><button className="btn ghost" onClick={()=>setDraft(null)}>ביטול</button></div></div></div>}
{p&&!draft&&<div className="overlay" onClick={()=>setSel(null)}><div className="panel modal" onClick={e=>e.stopPropagation()}><h3>{p.name}</h3>{p.date&&<small>{new Date(p.date).toLocaleDateString('he')}</small>}
{p.story&&<p className="hand">{p.story}</p>}<div className="thumbs">{p.photos.map((s,i)=><img key={i} src={s} alt=""/>)}</div>
<div className="row"><button className="btn" onClick={()=>{setDraft(p);setSel(null)}}>עריכה</button><button className="btn ghost" onClick={()=>setSel(null)}>סגירה</button>
<button className="lnk" onClick={()=>{if(confirm('למחוק את המקום?')){setPlaces(l=>l.filter(x=>x.id!==p.id));setSel(null)}}}>מחיקה</button></div></div></div>}</section>}
