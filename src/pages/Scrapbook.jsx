import React,{useRef,useState} from 'react';import {useStore,readImage,uid} from '../store.js';import {saveImage} from '../export.js';
const SOL='#a96b74 #6e2434 #b9707a #e8b4bc #f6ecdc #e8d8c0 #c9b37a #b8923f #8a6446 #3b2a22 #3f4a3c #7d9b76 #c5d9b8 #2f3e5c #7a9cc6 #bcd4e6 #4b2e5c #b89ad0 #e8d7ff #f2a65a #ffe0b8 #fff3a8 #1c1c28 #ffffff'.split(' ');
const GR=['linear-gradient(135deg,#f6c1c7,#e8d7ff)','linear-gradient(160deg,#6e2434,#2f3e5c)','linear-gradient(180deg,#ffd6a5,#f2a1b3)','linear-gradient(135deg,#2f3e5c,#1c1c28)','linear-gradient(135deg,#bfe6e0,#fff3a8)','linear-gradient(135deg,#f2a65a,#b9707a)'];
const PT=['radial-gradient(#ffffff55 2px,transparent 3px) 0 0/22px 22px,#a96b74','repeating-linear-gradient(45deg,#ffffff22 0 12px,transparent 12px 24px),#6e2434','radial-gradient(#0000000f 1px,transparent 1px) 0 0/6px 6px,#c8a77a','linear-gradient(#0000001a 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,#0000001a 1px,transparent 1px) 0 0/28px 28px,#f6ecdc'];
const FR=[['polaroid','פולארויד'],['simple','פשוטה'],['gold','זהב'],['round','עגולה'],['torn','קרועה']];
const ST={'אהבה':'❤️ 💕 💖 💘 💝 💌 💍 💋 🌹 🥰 😍 💑 🕊️ 🧸 💐 🫶','טבע':'🌸 🌺 🌻 🌷 🌿 🍀 🍁 🌙 ⭐ ✨ ☀️ 🌈 🦋 🐝 🌊 ⛰️','טיולים':'✈️ 🗺️ 📍 🧳 📸 🏖️ 🚗 ⛺ 🚂 🗼 🏔️ 🎒 🧭 🛳️ 🌴 🌅','אוכל':'☕ 🍷 🥂 🍕 🍰 🍓 🍦 🧁 🍿 🥐 🍩 🍫 🍉 🥑 🍔 🍪','חגיגות':'🎀 🎈 🎉 🎂 🎁 🥳 🪩 🎶 🎵 🕯️ 🔥 💫 🎊 🏆 👑 🎞️'};
const PAL={warm:['חם',['#ffd27a','#ffb347','#fff0b3']],color:['צבעוני',['#ffd27a','#ff8fa3','#9fe0ff','#b7f0a0']],pink:['ורוד',['#ffb3c7','#ff7aa2','#ffd6e2']],blue:['כחול',['#9fe0ff','#7aa8ff','#d6f1ff']],white:['לבן',['#ffffff','#fff6dc']],gold:['זהב',['#ffd700','#ffe28a','#e6b422']]};
const LT=[['bulb','נורות'],['mini','מיני'],['heart','לבבות'],['star','כוכבים'],['lantern','פנסים']],CNT={bulb:14,mini:30,heart:12,star:12,lantern:8};
const SH=[['square','ריבוע'],['round','עיגול'],['torn','קרוע'],['ticket','כרטיס'],['bubble','בועה'],['banner','סרט'],['lined','מחברת'],['kraft','קראפט']];
const NC=['#fff3a8','#ffd6dc','#d7ecff','#d9f2d0','#e8d7ff','#ffe0b8','#ffffff','#f6c1c7','#bfe6e0'];
export default function Scrapbook(){
const [items,setItems]=useStore('scrap',[]);const [c0,setCfg]=useStore('scrapBoard',{});const cfg={bg:SOL[0],lights:false,lt:'bulb',lp:'color',...c0};
const [sel,setSel]=useState(null);const [panel,setPanel]=useState(null);const [cat,setCat]=useState('אהבה');const [cap,setCap]=useState(false);const board=useRef();const drag=useRef();
const set=p=>setCfg({...cfg,...p});const tog=k=>setPanel(panel===k?null:k);
const pos=()=>({x:Math.random()*Math.max(10,board.current.clientWidth-200)+10,y:Math.random()*480+50,rot:Math.round(Math.random()*16-8)});
const add=async e=>{const o=[];for(const f of e.target.files)o.push({id:uid(),type:'photo',src:await readImage(f,600),cap:'',frame:'polaroid',size:170,...pos()});setItems(l=>[...l,...o]);e.target.value=''};
const sticker=emoji=>setItems(l=>[...l,{id:uid(),type:'sticker',emoji,size:56,...pos(),rot:0}]);
const note=shape=>setItems(l=>[...l,{id:uid(),type:'note',cap:'',shape,size:160,color:NC[l.length%NC.length],...pos()}]);
const upd=(id,p)=>setItems(l=>l.map(i=>i.id===id?{...i,...p}:i));
const down=(e,i)=>{setSel(i.id);if(['INPUT','BUTTON','TEXTAREA'].includes(e.target.tagName))return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:i.id,dx:e.clientX-i.x,dy:e.clientY-i.y}};
const move=e=>{const d=drag.current;if(d)upd(d.id,{x:e.clientX-d.dx,y:e.clientY-d.dy})};
const cyc=(arr,v)=>arr[(arr.indexOf(v)+1)%arr.length];
const download=async()=>{setSel(null);setCap(true);await new Promise(r=>setTimeout(r,80));await saveImage(board.current,'קולאז');setCap(false)};
const pal=PAL[cfg.lp]||PAL.color,n=CNT[cfg.lt]||14;
return <section><h2>Scrapbook</h2>
<div className="toolbar"><label className="btn">+ תמונות<input type="file" accept="image/*" multiple hidden onChange={add}/></label>
{[['stk','😊 סטיקרים'],['note','📝 פתקים'],['bg','🎨 רקע'],['lit','💡 אורות']].map(([k,t])=><button key={k} className={'btn '+(panel===k?'':'ghost')} onClick={()=>tog(k)}>{t}</button>)}
<button className="btn ghost" onClick={download}>⬇ הורדה כתמונה</button></div>
{panel&&<div className="drawer">
{panel==='stk'&&<><div className="row">{Object.keys(ST).map(k=><button key={k} className={'chip'+(cat===k?' on':'')} onClick={()=>setCat(k)}>{k}</button>)}</div><div className="stick">{ST[cat].split(' ').map(s=><button key={s} onClick={()=>sticker(s)}>{s}</button>)}</div></>}
{panel==='note'&&<div className="row">{SH.map(([k,t])=><button key={k} className="chip" onClick={()=>note(k)}>+ {t}</button>)}</div>}
{panel==='bg'&&<><div className="swatches">{[...SOL,...GR,...PT].map(c=><button key={c} aria-label="רקע" style={{background:c}} className={cfg.bg===c?'on':''} onClick={()=>set({bg:c})}/>)}<label className="custom">צבע משלי <input type="color" onChange={e=>set({bg:e.target.value})}/></label></div></>}
{panel==='lit'&&<><div className="row"><button className={'btn '+(cfg.lights?'':'ghost')} onClick={()=>set({lights:!cfg.lights})}>{cfg.lights?'כיבוי אורות':'הדלקת אורות'}</button>
{LT.map(([k,t])=><button key={k} className={'chip'+(cfg.lt===k?' on':'')} onClick={()=>set({lt:k})}>{t}</button>)}</div>
<div className="row">{Object.entries(PAL).map(([k,[t,cs]])=><button key={k} className={'chip'+(cfg.lp===k?' on':'')} onClick={()=>set({lp:k})}><span className="dots">{cs.map(c=><i key={c} style={{background:c}}/>)}</span>{t}</button>)}</div></>}</div>}
<p className="empty">גררו כדי להזיז. לחיצה על פריט פותחת כלים.</p>
<div className={'board'+(cfg.lights?' lit':'')+(cap?' capturing':'')} ref={board} style={{background:cfg.bg}} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerDown={e=>e.target===board.current&&setSel(null)}>
<div className={'lights t-'+cfg.lt+(cfg.lights?' on':'')}>{Array.from({length:n},(_,k)=><i key={k} style={{'--c':pal[1][k%pal[1].length],'--d':(k%5)*.3+'s',marginTop:Math.sin(k/(n-1)*Math.PI)*16+'px'}}/>)}</div>
{items.map(i=><div key={i.id} className={'item '+i.type+(sel===i.id?' sel':'')} style={{left:i.x,top:i.y,width:i.type==='sticker'?undefined:i.size,fontSize:i.type==='sticker'?i.size:undefined,transform:`rotate(${i.rot}deg)`,zIndex:sel===i.id?12:5}} onPointerDown={e=>down(e,i)}>
{i.type==='photo'&&<><span className={'tape'+((i.frame||'polaroid')==='polaroid'?'':' hide')}/><div className={'frame f-'+(i.frame||'polaroid')}><img src={i.src} alt="" draggable="false"/><input className="hand" placeholder="כיתוב…" value={i.cap} onChange={e=>upd(i.id,{cap:e.target.value})}/></div></>}
{i.type==='sticker'&&<span className="emo">{i.emoji}</span>}
{i.type==='note'&&<div className={'frame n-'+(i.shape||'square')} style={{backgroundColor:i.color,'--nc':i.color}}><textarea className="hand" rows="3" placeholder="כתבו פתק…" value={i.cap} onChange={e=>upd(i.id,{cap:e.target.value})}/></div>}
{sel===i.id&&<div className="tools"><button onClick={()=>upd(i.id,{rot:i.rot-6})}>↶</button><button onClick={()=>upd(i.id,{rot:i.rot+6})}>↷</button>
<button onClick={()=>upd(i.id,{size:Math.max(i.type==='sticker'?24:90,i.size-(i.type==='sticker'?10:20))})}>−</button><button onClick={()=>upd(i.id,{size:i.size+(i.type==='sticker'?10:20)})}>+</button>
{i.type==='photo'&&<button onClick={()=>upd(i.id,{frame:cyc(FR.map(f=>f[0]),i.frame||'polaroid')})}>מסגרת: {FR.find(f=>f[0]===(i.frame||'polaroid'))[1]}</button>}
{i.type==='note'&&<><button onClick={()=>upd(i.id,{shape:cyc(SH.map(f=>f[0]),i.shape||'square')})}>צורה: {SH.find(f=>f[0]===(i.shape||'square'))[1]}</button><button onClick={()=>upd(i.id,{color:cyc(NC,i.color)})}>צבע</button></>}
<button onClick={()=>{setItems(l=>l.filter(x=>x.id!==i.id));setSel(null)}}>✕</button></div>}</div>)}</div></section>}
