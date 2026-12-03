import React,{useState,useEffect,useRef} from 'react';import {useStore,uid} from '../store.js';import {saveImage} from '../export.js';
const today=()=>new Date().toISOString().slice(0,10);
const fmt=d=>new Date(d).toLocaleDateString('he',{day:'numeric',month:'long',year:'numeric'});
const Sheet=React.forwardRef(({children},r)=><article ref={r} className="parchment"><span className="orn tl">❦</span><span className="orn br">❦</span>{children}</article>);
function Envelope({letter,onClose}){
const r=useRef();const [stage,setStage]=useState(0);const [shown,setShown]=useState(0);
useEffect(()=>{if(stage===1){const t=setTimeout(()=>setStage(2),1900);return()=>clearTimeout(t)}},[stage]);
useEffect(()=>{if(stage===2){const t=setInterval(()=>setShown(n=>{if(n>=letter.text.length){clearInterval(t);return n}return n+1}),35);return()=>clearInterval(t)}},[stage,letter.text]);
return <div className="overlay"><button className="x btn" onClick={onClose}>סגירה</button>
{stage<2&&<div className={'env s'+stage} onClick={()=>stage===0&&setStage(1)}>
<div className="paper-in"/><div className="flap"/><div className="seal">♥</div><div className="env-front"/>
{stage===0&&<p className="hint">לחצי כדי לשבור את החותמת</p>}</div>}
{stage===2&&<div className="reader"><Sheet ref={r}><p className="hand hello">יקר/ה {letter.to},</p><p className="hand ink body">{letter.text.slice(0,shown)}</p>
{shown>=letter.text.length&&<><p className="hand sign">{letter.from?'שלך תמיד, '+letter.from:''}</p><p className="hand datel">{fmt(letter.date)}</p></>}</Sheet>{shown>=letter.text.length&&<div className="row center"><button className="btn" onClick={()=>saveImage(r.current,'מכתב')}>הורדה כתמונה</button></div>}</div>}</div>}
export default function Letters(){
const [letters,setLetters]=useStore('letters',[]);const er=useRef();const [form,setForm]=useState(null);const [open,setOpen]=useState(null);
const set=p=>setForm(f=>({...f,...p}));
const save=()=>{if(!form.text.trim())return;setLetters(l=>l.some(x=>x.id===form.id)?l.map(x=>x.id===form.id?form:x):[form,...l]);setForm(null)};
const locked=l=>l.openOn&&l.openOn>today();
return <section><h2>המכתבים שלנו</h2>
<button className="btn" onClick={()=>setForm({id:uid(),to:'',from:'',date:today(),text:'',openOn:''})}>מכתב חדש</button>
{!letters.length&&<p className="empty">עוד אין מכתבים. כתבו את הראשון.</p>}
<div className="mini-list">{letters.map(l=><div key={l.id} className="mini">
<div className="mini-env" onClick={()=>locked(l)?alert('המכתב ננעל עד '+fmt(l.openOn)):setOpen(l)}>{locked(l)?'🔒':'♥'}</div>
<b>{l.to||'ללא נמען'}</b><small>{locked(l)?'ייפתח ב־'+fmt(l.openOn):fmt(l.date)}</small>
<div className="row"><button className="lnk" onClick={()=>setForm(l)}>עריכה</button><button className="lnk" onClick={()=>confirm('למחוק את המכתב?')&&setLetters(x=>x.filter(y=>y.id!==l.id))}>מחיקה</button></div></div>)}</div>
{form&&<div className="overlay top"><div className="bar">
<label>תאריך <input type="date" value={form.date} onChange={e=>set({date:e.target.value})}/></label>
<label>לנעול עד (מכתב לעתיד) <input type="date" value={form.openOn} onChange={e=>set({openOn:e.target.value})}/></label>
<button className="btn" onClick={save}>שמירת המכתב</button><button className="btn ghost light" onClick={()=>setForm(null)}>ביטול</button></div>
<div className="reader"><Sheet ref={er}>
<div className="hand hello">יקר/ה <input className="inl" placeholder="שם" value={form.to} onChange={e=>set({to:e.target.value})}/>,</div>
<textarea className="hand ink paper-area" autoFocus placeholder="כתבו כאן, ישר על הקלף…" value={form.text} onChange={e=>set({text:e.target.value})}/>
<div className="hand sign">שלך תמיד, <input className="inl" placeholder="שם" value={form.from} onChange={e=>set({from:e.target.value})}/></div>
<div className="hand datel">{fmt(form.date)}</div></Sheet><div className="row center"><button className="btn ghost light" onClick={()=>saveImage(er.current,'מכתב')}>הורדה כתמונה</button></div></div></div>}
{open&&<Envelope letter={open} onClose={()=>setOpen(null)}/>}</section>}
