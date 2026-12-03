import React,{useState,useEffect} from 'react';import {useStore,readImage,uid} from '../store.js';
const LINES=['כל סיפור אהבה יפה, אבל שלנו הוא האהוב עליי','בכל מקום בעולם, הבית שלי הוא אתה','עוד יום, עוד זיכרון, עוד סיבה לחייך'];
export default function Home(){
const [start,setStart]=useStore('startDate','');const [photos,setPhotos]=useStore('homePhotos',[]);const [old,setOld]=useStore('homePhoto','');const [i,setI]=useState(0);
useEffect(()=>{const t=setInterval(()=>setI(x=>(x+1)%LINES.length),4500);return()=>clearInterval(t)},[]);
const days=start?Math.max(0,Math.floor((Date.now()-new Date(start))/864e5)):null;
const all=[...(old?[{id:'old',src:old}]:[]),...photos];
const add=async e=>{const o=[];for(const f of e.target.files)o.push({id:uid(),src:await readImage(f,900)});setPhotos(l=>[...l,...o]);e.target.value=''};
const del=id=>id==='old'?setOld(''):setPhotos(l=>l.filter(x=>x.id!==id));
return <section className="home">
<h1>הפינה של הזוגיות שלנו</h1><p className="line" key={i}>{LINES[i]}</p>
<div className="home-photos">{all.map((p,k)=><figure key={p.id} style={{transform:`rotate(${(k%2?1:-1)*(2+k%3)}deg)`}}><img src={p.src} alt=""/><button aria-label="הסרת תמונה" onClick={()=>del(p.id)}>✕</button></figure>)}
<label className="add-photo">+ הוספת תמונות<input type="file" accept="image/*" multiple hidden onChange={add}/></label></div>
<div className="counter"><label>התחלנו ב־<input type="date" value={start} onChange={e=>setStart(e.target.value)}/></label>
{days!==null&&<div><b>{days.toLocaleString('he')}</b> ימים ביחד</div>}</div></section>}
