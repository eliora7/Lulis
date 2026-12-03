import React,{useState} from 'react';import {useStore,readImage,uid} from '../store.js';
const SUG=['הטיול הראשון שלנו','החופשות שלנו','ימי הולדת','דייטים','רגעים מצחיקים','רגעים מרגשים','התמונות האהובות עלינו'];
export default function Albums(){
const [albums,setAlbums]=useStore('albums',[]);const [openId,setOpenId]=useState(null);const [name,setName]=useState('');const [big,setBig]=useState(null);
const create=n=>{n=(n||name).trim();if(!n)return;const a={id:uid(),name:n,desc:'',date:'',place:'',photos:[]};setAlbums(l=>[...l,a]);setName('');setOpenId(a.id)};
const al=albums.find(a=>a.id===openId);const upd=p=>setAlbums(l=>l.map(a=>a.id===openId?{...a,...p}:a));
const add=async e=>{const o=[];for(const f of e.target.files)o.push({id:uid(),src:await readImage(f,1000),cap:''});upd({photos:[...al.photos,...o]});e.target.value=''};
const mv=(i,d)=>{const p=[...al.photos],j=i+d;if(j<0||j>=p.length)return;[p[i],p[j]]=[p[j],p[i]];upd({photos:p})};
const cap=(id,c)=>upd({photos:al.photos.map(p=>p.id===id?{...p,cap:c}:p)});
if(al)return <section><button className="lnk" onClick={()=>setOpenId(null)}>← כל האלבומים</button>
<div className="panel"><input className="title-in" value={al.name} onChange={e=>upd({name:e.target.value})}/>
<div className="row"><input type="date" value={al.date} onChange={e=>upd({date:e.target.value})}/><input placeholder="מיקום" value={al.place} onChange={e=>upd({place:e.target.value})}/></div>
<textarea rows="2" placeholder="תיאור האלבום" value={al.desc} onChange={e=>upd({desc:e.target.value})}/>
<div className="row"><label className="btn">+ הוספת תמונות<input type="file" accept="image/*" multiple hidden onChange={add}/></label>
<button className="lnk" onClick={()=>{if(confirm('למחוק את האלבום וכל התמונות בו?')){setAlbums(l=>l.filter(a=>a.id!==al.id));setOpenId(null)}}}>מחיקת האלבום</button></div></div>
{!al.photos.length&&<p className="empty">האלבום ריק. הוסיפו את התמונות הראשונות.</p>}
<div className="agrid">{al.photos.map((p,i)=><figure key={p.id} className="aph"><img src={p.src} alt="" onClick={()=>setBig(p)}/>
<input className="hand" placeholder="כיתוב…" value={p.cap} onChange={e=>cap(p.id,e.target.value)}/>
<div className="row center"><button className="lnk" onClick={()=>mv(i,-1)}>→</button><button className="lnk" onClick={()=>mv(i,1)}>←</button><button className="lnk" onClick={()=>upd({photos:al.photos.filter(x=>x.id!==p.id)})}>מחיקה</button></div></figure>)}</div>
{big&&<div className="overlay" onClick={()=>setBig(null)}><figure className="big"><img src={big.src} alt=""/><figcaption className="hand">{big.cap}</figcaption></figure></div>}</section>;
return <section><h2>האלבומים שלנו</h2>
<form className="search" onSubmit={e=>{e.preventDefault();create()}}><input placeholder="שם אלבום חדש" value={name} onChange={e=>setName(e.target.value)}/><button className="btn">יצירת אלבום</button></form>
<div className="row chips">{SUG.filter(s=>!albums.some(a=>a.name===s)).map(s=><button key={s} className="chip" onClick={()=>create(s)}>+ {s}</button>)}</div>
<div className="agrid big-cards">{albums.map(a=><button key={a.id} className="acard" onClick={()=>setOpenId(a.id)}>
<span className="cover">{a.photos[0]?<img src={a.photos[0].src} alt=""/>:'♥'}</span><b>{a.name}</b><small>{a.photos.length} תמונות{a.date?' · '+new Date(a.date).toLocaleDateString('he'):''}</small></button>)}</div></section>}
