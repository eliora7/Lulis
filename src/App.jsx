import React,{useState,useEffect} from 'react';
import {supabase,cloud} from './supabase.js';import {useSaveState} from './store.js';
import Home from './pages/Home.jsx';import Albums from './pages/Albums.jsx';import Letters from './pages/Letters.jsx';import Scrapbook from './pages/Scrapbook.jsx';import MapPage from './pages/MapPage.jsx';
const PAGES=[['home','דף הבית',Home],['albums','האלבומים שלנו',Albums],['letters','המכתבים שלנו',Letters],['scrapbook','Scrapbook',Scrapbook],['map','המפה שלנו',MapPage]];
function Login(){const [e,setE]=useState('');const [p,setP]=useState('');const [err,setErr]=useState('');
const go=async ev=>{ev.preventDefault();setErr('');const {error}=await supabase.auth.signInWithPassword({email:e,password:p});if(error)setErr('אימייל או סיסמה שגויים')};
return <form className="login panel" onSubmit={go}><h2>הפינה של הזוגיות שלנו</h2><p className="empty">כניסה לשניכם בלבד</p>
<input type="email" placeholder="אימייל" value={e} onChange={x=>setE(x.target.value)} required/><input type="password" placeholder="סיסמה" value={p} onChange={x=>setP(x.target.value)} required/>
{err&&<p className="err">{err}</p>}<button className="btn">כניסה</button></form>}
export default function App(){
const get=()=>location.hash.slice(1)||'home';const [p,setP]=useState(get());const [session,setSession]=useState(cloud?undefined:true);const st=useSaveState();
useEffect(()=>{const f=()=>setP(get());addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
useEffect(()=>{if(!cloud)return;supabase.auth.getSession().then(({data})=>setSession(data.session));const {data:s}=supabase.auth.onAuthStateChange((_,x)=>setSession(x));return()=>s.subscription.unsubscribe()},[]);
if(session===undefined)return null;if(!session)return <Login/>;
const Page=(PAGES.find(x=>x[0]===p)||PAGES[0])[2];
return <><nav className="nav">{PAGES.map(([k,t])=><a key={k} href={'#'+k} className={p===k?'on':''}>{t}</a>)}
<span className={'sync '+st}>{!cloud?'שמירה מקומית בלבד':st==='saving'?'שומר…':st==='err'?'⚠ שגיאת שמירה':'☁ נשמר'}</span>
{cloud&&<button className="out" onClick={()=>supabase.auth.signOut()}>יציאה</button>}</nav><main><Page/></main></>}
