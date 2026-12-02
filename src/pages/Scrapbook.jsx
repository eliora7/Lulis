import React,{useRef,useState} from 'react';import {useStore,readImage,uid} from '../store.js';
const BG=['#a96b74','#6e2434','#c9b37a','#3f4a3c','#2f3e5c','#e8d8c0'];
const FR=[['polaroid','פולארויד'],['simple','פשוטה'],['gold','זהב'],['round','עגולה'],['torn','קרועה']];
const ST=['❤️','🌹','✨','🦋','🌸','💌','☕','⭐','🎀','🕊️','🍷','📍'];
const LC=['#ffd27a','#ff8fa3','#9fe0ff','#b7f0a0'],NC=['#fff3a8','#ffd6dc','#d7ecff'];
export default function Scrapbook(){
const [items,setItems]=useStore('scrap',[]);const [cfg,setCfg]=useStore('scrapBoard',{bg:BG[0],lights:false});
const [sel,setSel]=useState(null);const board=useRef();const drag=useRef();
const pos=()=>({x:Math.random()*Math.max(10,board.current.clientWidth-200)+10,y:Math.random()*480+50,rot:Math.round(Math.random()*16-8)});
const add=async e=>{const o=[];for(const f of e.target.files)o.push({id:uid(),type:'photo',src:await readImage(f,600),cap:'',frame:'polaroid',size:170,...pos()});setItems(l=>[...l,...o]);e.target.value=''};
const sticker=emoji=>setItems(l=>[...l,{id:uid(),type:'sticker',emoji,size:56,...pos(),rot:0}]);
const note=()=>setItems(l=>[...l,{id:uid(),type:'note',cap:'',size:160,color:NC[l.length%3],...pos()}]);
const upd=(id,p)=>setItems(l=>l.map(i=>i.id===id?{...i,...p}:i));
const down=(e,i)=>{setSel(i.id);if(['INPUT','BUTTON','TEXTAREA'].includes(e.target.tagName))return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:i.id,dx:e.clientX-i.x,dy:e.clientY-i.y}};
const move=e=>{const d=drag.current;if(d)upd(d.id,{x:e.clientX-d.dx,y:e.clientY-d.dy})};
const nextFrame=i=>{const k=FR.findIndex(f=>f[0]===(i.frame||'polaroid'));upd(i.id,{frame:FR[(k+1)%FR.length][0]})};
return <section><h2>Scrapbook</h2>
<div className="toolbar"><label className="btn">+ תמונות<input type="file" accept="image/*" multiple hidden onChange={add}/></label>
<button className="btn ghost" onClick={note}>+ פתק</button>
<button className={'btn '+(cfg.lights?'':'ghost')} onClick={()=>setCfg({...cfg,lights:!cfg.lights})}>💡 {cfg.lights?'כיבוי אורות':'הדלקת אורות'}</button>
<span className="swatches">רקע: {BG.map(c=><button key={c} aria-label="צבע רקע" style={{background:c}} className={cfg.bg===c?'on':''} onClick={()=>setCfg({...cfg,bg:c})}/>)}</span></div>
<div className="toolbar stick">{ST.map(s=><button key={s} onClick={()=>sticker(s)}>{s}</button>)}</div>
<p className="empty">גררו כדי להזיז. לחיצה על פריט פותחת כלים: סיבוב, גודל, מסגרת ומחיקה.</p>
<div className={'board'+(cfg.lights?' lit':'')} ref={board} style={{background:cfg.bg}} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerDown={e=>e.target===board.current&&setSel(null)}>
<div className={'lights'+(cfg.lights?' on':'')}>{Array.from({length:14},(_,k)=><i key={k} style={{'--c':LC[k%4],'--d':(k%5)*.3+'s',marginTop:Math.sin(k/13*Math.PI)*16+'px'}}/>)}</div>
{items.map(i=><div key={i.id} className={'item '+i.type+(sel===i.id?' sel':'')} style={{left:i.x,top:i.y,width:i.type==='sticker'?undefined:i.size,fontSize:i.type==='sticker'?i.size:undefined,transform:`rotate(${i.rot}deg)`,zIndex:sel===i.id?12:5}} onPointerDown={e=>down(e,i)}>
{i.type==='photo'&&<><span className={'tape'+((i.frame||'polaroid')==='polaroid'?'':' hide')}/><div className={'frame f-'+(i.frame||'polaroid')}><img src={i.src} alt="" draggable="false"/><input className="hand" placeholder="כיתוב…" value={i.cap} onChange={e=>upd(i.id,{cap:e.target.value})}/></div></>}
{i.type==='sticker'&&<span className="emo">{i.emoji}</span>}
{i.type==='note'&&<div className="frame" style={{background:i.color}}><textarea className="hand" rows="3" placeholder="כתבו פתק…" value={i.cap} onChange={e=>upd(i.id,{cap:e.target.value})}/></div>}
{sel===i.id&&<div className="tools"><button onClick={()=>upd(i.id,{rot:i.rot-6})}>↶</button><button onClick={()=>upd(i.id,{rot:i.rot+6})}>↷</button>
<button onClick={()=>upd(i.id,{size:Math.max(i.type==='sticker'?24:90,i.size-(i.type==='sticker'?10:20))})}>−</button><button onClick={()=>upd(i.id,{size:i.size+(i.type==='sticker'?10:20)})}>+</button>
{i.type==='photo'&&<button onClick={()=>nextFrame(i)}>מסגרת: {FR.find(f=>f[0]===(i.frame||'polaroid'))[1]}</button>}
<button onClick={()=>{setItems(l=>l.filter(x=>x.id!==i.id));setSel(null)}}>✕</button></div>}</div>)}</div></section>}
