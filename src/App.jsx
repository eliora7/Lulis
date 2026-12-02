import React,{useState,useEffect} from 'react';
import Home from './pages/Home.jsx';import Letters from './pages/Letters.jsx';import Scrapbook from './pages/Scrapbook.jsx';import MapPage from './pages/MapPage.jsx';
export const PAGES=[['home','דף הבית',Home],['letters','המכתבים שלנו',Letters],['scrapbook','Scrapbook',Scrapbook],['map','המפה שלנו',MapPage]];
export default function App(){
const get=()=>location.hash.slice(1)||'home';const [p,setP]=useState(get());
useEffect(()=>{const f=()=>setP(get());addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
const Page=(PAGES.find(x=>x[0]===p)||PAGES[0])[2];
return <><nav className="nav">{PAGES.map(([k,t])=><a key={k} href={'#'+k} className={p===k?'on':''}>{t}</a>)}</nav><main><Page/></main></>}
