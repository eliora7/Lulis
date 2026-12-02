import React,{useState,useEffect} from 'react';import {useStore} from '../store.js';import {PAGES} from '../App.jsx';
const LINES=['כל סיפור אהבה יפה, אבל שלנו הוא האהוב עליי','בכל מקום בעולם, הבית שלי הוא אתה','עוד יום, עוד זיכרון, עוד סיבה לחייך'];
export default function Home(){
const [start,setStart]=useStore('startDate','');const [photo,setPhoto]=useStore('homePhoto','');const [i,setI]=useState(0);
useEffect(()=>{const t=setInterval(()=>setI(x=>(x+1)%LINES.length),4500);return()=>clearInterval(t)},[]);
const days=start?Math.max(0,Math.floor((Date.now()-new Date(start))/864e5)):null;
const pick=async e=>{const f=e.target.files[0];if(f){const {readImage}=await import('../store.js');setPhoto(await readImage(f,900))}};
return <section className="home">
<label className="hero-photo">{photo?<img src={photo} alt=""/>:<span>לחצי להוספת תמונה זוגית</span>}<input type="file" accept="image/*" hidden onChange={pick}/></label>
<h1>הפינה של הזוגיות שלנו</h1><p className="line" key={i}>{LINES[i]}</p>
<div className="counter"><label>התחלנו ב־<input type="date" value={start} onChange={e=>setStart(e.target.value)}/></label>
{days!==null&&<div><b>{days.toLocaleString('he')}</b> ימים ביחד</div>}</div>
<div className="cards">{PAGES.slice(1).map(([k,t])=><a key={k} href={'#'+k} className="card">{t}</a>)}</div></section>}
