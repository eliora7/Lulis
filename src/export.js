import {toPng} from 'html-to-image';
export async function saveImage(node,name){
const o={pixelRatio:2,cacheBust:true};let url;
try{url=await toPng(node,o)}catch{try{url=await toPng(node,{...o,skipFonts:true})}catch{alert('לא הצלחנו ליצור תמונה. נסו שוב.');return}}
const a=document.createElement('a');a.href=url;a.download=name+'.png';a.click()}
