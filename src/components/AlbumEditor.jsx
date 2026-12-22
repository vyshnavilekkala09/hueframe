import React, { useEffect, useMemo, useState } from "react";
import { Plus, Copy, Trash2, Download, Lock, ImagePlus, LayoutTemplate, Palette, RotateCcw } from "lucide-react";
import { backgroundCss } from "../lib/designDocument.js";

const layouts = [
  { id:"hero-collage", name:"Hero + story collage", slots:[{x:0,y:0,w:58,h:100},{x:60,y:7,w:18,h:38},{x:80,y:7,w:18,h:38},{x:60,y:53,w:38,h:40}] },
  { id:"editorial", name:"Editorial three", slots:[{x:0,y:0,w:33,h:100},{x:34,y:0,w:32,h:100},{x:67,y:0,w:33,h:100}] },
  { id:"moments", name:"Moments grid", slots:[{x:0,y:0,w:49,h:49},{x:51,y:0,w:49,h:49},{x:0,y:51,w:49,h:49},{x:51,y:51,w:49,h:49}] },
  { id:"feature", name:"Feature portrait", slots:[{x:0,y:0,w:68,h:100},{x:70,y:0,w:30,h:48},{x:70,y:52,w:30,h:48}] },
  { id:"cinema", name:"Cinematic strip", slots:[{x:0,y:0,w:24,h:100},{x:25,y:0,w:50,h:100},{x:76,y:0,w:24,h:100}] }
];
const swatches=["#f4eee5","#ead8c4","#d7c5a4","#e8dfe0","#8e2638","#5c1725","#253b32","#28252a","#c49b59"];
const STORAGE_KEY="spreadly-album-editor-v2";
const initialPage=(n=1)=>({id:"page-"+Date.now()+"-"+n,name:"Page "+n,layout:"hero-collage",photoIds:[],photoZoom:{},background:"#f4eee5",backgroundDocument:null,title:n===1?"A story to remember":"Beautiful moments",subtitle:"Together, forever",titleAlign:"center",titlePosition:"bottom",titleSize:30,ornament:true});
function readSavedPages(){try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");return Array.isArray(value?.pages)&&value.pages.length?value.pages:[initialPage()]}catch{return [initialPage()]}}
function cssForPage(page){return page.backgroundDocument?backgroundCss(page.backgroundDocument):page.background}
function ornamentFor(asset){return asset==="mandala"?"✺":asset==="floral"?"❀":asset==="botanical"?"❧":asset==="gold"?"✧":""}

export default function AlbumEditor({photos=[],onAddPhotos=()=>{},savedBackgrounds=[]}){
 const [pages,setPages]=useState(readSavedPages);
 const [active,setActive]=useState(0);
 const [selectedSlot,setSelectedSlot]=useState(0);
 const [notice,setNotice]=useState("Your page layouts and text are saved automatically in this browser.");
 const page=pages[active]||pages[0];
 const layout=layouts.find(x=>x.id===page.layout)||layouts[0];
 const photoById=id=>photos.find(p=>p.id===id);
 useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify({pages,activePage:active,updatedAt:new Date().toISOString()}))}catch{setNotice("Browser storage is full. Export your spread to keep a copy.")}},[pages,active]);
 const patch=(obj)=>setPages(old=>old.map((p,i)=>i===active?{...p,...obj}:p));
 const assign=(id)=>patch({photoIds:Array.from({length:layout.slots.length},(_,i)=>i===selectedSlot?id:(page.photoIds[i]||""))});
 const addPage=()=>{setPages(old=>[...old,initialPage(old.length+1)]);setActive(pages.length);setSelectedSlot(0)};
 const duplicate=()=>{setPages(old=>[...old.slice(0,active+1),{...page,id:"page-"+Date.now(),name:"Page "+(old.length+1),photoIds:[...page.photoIds],photoZoom:{...(page.photoZoom||{})}},...old.slice(active+1)]);setActive(active+1)};
 const remove=()=>{if(pages.length===1)return;setPages(old=>old.filter((_,i)=>i!==active));setActive(Math.max(0,active-1));setSelectedSlot(0)};
 const applyAll=()=>setPages(old=>old.map(p=>({...p,background:page.background,backgroundDocument:page.backgroundDocument})));
 const autoFill=()=>patch({photoIds:layout.slots.map((_,i)=>photos[i]?.id||page.photoIds[i]||"")});
 const exportPng=async()=>{
   const canvas=document.createElement("canvas");canvas.width=10800;canvas.height=3600;const ctx=canvas.getContext("2d");ctx.scale(3,3);
   const colors=page.backgroundDocument?.background?.colors;
   if(colors?.length>1){const grad=ctx.createLinearGradient(0,0,3600,1200);colors.forEach((c,i)=>grad.addColorStop(i/Math.max(1,colors.length-1),c));ctx.fillStyle=page.backgroundDocument.background.type==="solid"?colors[0]:grad}
   else ctx.fillStyle=page.background;
   ctx.fillRect(0,0,3600,1200);
   const asset=page.backgroundDocument?.layers?.find(x=>x.visible!==false)?.asset;
   if(asset){ctx.save();ctx.globalAlpha=.32;ctx.fillStyle="#e8c98d";ctx.font="260px Georgia";ctx.textAlign="center";ctx.fillText(ornamentFor(asset),asset==="gold"?3200:1800,asset==="gold"?260:240);ctx.restore()}
   for(let i=0;i<layout.slots.length;i++){const s=layout.slots[i],p=photoById(page.photoIds[i]),x=s.x*36,y=s.y*12,w=s.w*36,h=s.h*12;ctx.fillStyle="#e4ddd3";ctx.fillRect(x,y,w,h);
     if(p)await new Promise(resolve=>{const img=new Image();img.onload=()=>{const zoom=Number(page.photoZoom?.[i]||100)/100,scale=Math.max(w/img.width,h/img.height)*zoom,iw=img.width*scale,ih=img.height*scale;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);ctx.restore();resolve()};img.onerror=resolve;img.src=p.url});
     ctx.strokeStyle="#ffffff";ctx.lineWidth=7;ctx.strokeRect(x+4,y+4,w-8,h-8);
   }
   ctx.fillStyle=page.background==="#f4eee5"?"#725f50":"#fff";ctx.textAlign=page.titleAlign;ctx.font="italic "+(page.titleSize*2)+"px Georgia";const tx=page.titleAlign==="left"?250:page.titleAlign==="right"?3350:1800,ty=page.titlePosition==="top"?220:page.titlePosition==="center"?620:1080;ctx.fillText(page.title,tx,ty);ctx.font="44px Georgia";ctx.fillText(page.subtitle,tx,ty+58);
   canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="spreadly-"+page.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
   setNotice("Exported spread at 10800 × 3600 pixels (12 × 36 in at 300 pixels per inch).");
 };
 const activeBg=useMemo(()=>cssForPage(page),[page.background,page.backgroundDocument]);
 return <div className="page-content album-editor-page">
  <div className="page-heading editor-heading"><div><div className="eyebrow"><LayoutTemplate size={14}/> MULTI-PAGE ALBUM WORKSPACE</div><h1>Album <em>editor.</em></h1><p>Arrange photos, customize each frame and build a multi-page wedding spread.</p></div><button className="primary-btn" onClick={exportPng}><Download size={15}/> Export spread PNG</button></div>
  <div className="editor-toolbar"><div className="editor-pages">{pages.map((p,i)=><button key={p.id} className={i===active?"active":""} onClick={()=>{setActive(i);setSelectedSlot(0)}}>{String(i+1).padStart(2,"0")} <span>{p.name}</span></button>)}</div><div className="editor-actions"><button className="outline-btn" onClick={addPage}><Plus size={14}/> Add page</button><button className="outline-btn" onClick={duplicate}><Copy size={14}/> Duplicate</button><button className="icon-btn danger" disabled={pages.length===1} onClick={remove} title="Delete page"><Trash2 size={15}/></button></div></div>
  <div className="album-editor-grid">
   <aside className="editor-controls">
    <section className="editor-control-card"><h3><LayoutTemplate size={15}/> Composition</h3><div className="layout-picker">{layouts.map(l=><button key={l.id} className={page.layout===l.id?"active":""} onClick={()=>{patch({layout:l.id,photoIds:[]});setSelectedSlot(0)}}><span className={"layout-thumb "+l.id}>{l.slots.map((s,i)=><i key={i} style={{left:s.x+"%",top:s.y+"%",width:s.w+"%",height:s.h+"%"}}/>)}</span><small>{l.name}</small></button>)}</div></section>
    <section className="editor-control-card"><h3><ImagePlus size={15}/> Photo slots</h3><p className="editor-help">Select a frame, choose a photo, then adjust its crop zoom. Original facial features are not altered.</p><button className="outline-btn full-width" disabled={!photos.length} onClick={autoFill}>Auto-fill frames with uploaded photos</button><div className="slot-list">{layout.slots.map((s,i)=><button key={i} className={selectedSlot===i?"active":""} onClick={()=>setSelectedSlot(i)}>Photo frame {i+1}<span>{photoById(page.photoIds[i])?.name||"Empty slot"}</span></button>)}</div><select className="editor-select" value={page.photoIds[selectedSlot]||""} onChange={e=>assign(e.target.value)}><option value="">Choose uploaded photograph…</option>{photos.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select><label className="editor-label">Photo zoom · {page.photoZoom?.[selectedSlot]||100}%<input type="range" min="100" max="250" step="5" value={page.photoZoom?.[selectedSlot]||100} disabled={!page.photoIds[selectedSlot]} onChange={e=>patch({photoZoom:{...(page.photoZoom||{}),[selectedSlot]:Number(e.target.value)}})}/></label><button className="outline-btn full-width" onClick={()=>patch({photoZoom:{...(page.photoZoom||{}),[selectedSlot]:100}})}><RotateCcw size={13}/> Reset photo crop</button><label className="upload-inline"><Plus size={14}/> Upload more photographs<input type="file" accept="image/*" multiple onChange={e=>onAddPhotos(e.target.files)}/></label></section>
    <section className="editor-control-card"><h3><Palette size={15}/> Page background</h3><div className="editor-swatches">{swatches.map(c=><button key={c} aria-label={c} style={{background:c}} className={!page.backgroundDocument&&page.background===c?"chosen":""} onClick={()=>patch({background:c,backgroundDocument:null})}/>)}</div><input type="color" value={page.backgroundDocument?.background?.colors?.[0]||page.background} onChange={e=>patch({background:e.target.value,backgroundDocument:null})}/>{savedBackgrounds.length>0&&<select className="editor-select" value={page.backgroundDocument?.id||""} onChange={e=>{const b=savedBackgrounds.find(x=>x.id===e.target.value);if(b)patch({backgroundDocument:b,background:b.background?.colors?.[0]||page.background})}}><option value="">Apply saved background…</option>{savedBackgrounds.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>}<button className="outline-btn full-width" onClick={applyAll}>Apply this background to all pages</button><p className="editor-help">Saved background layers and textures are retained.</p></section>
    <section className="editor-control-card"><h3><Lock size={15}/> Editable title layer</h3><p className="editor-help">Protected from accidental deletion. Edit the wording and position below.</p><label className="editor-label">Title<input value={page.title} onChange={e=>patch({title:e.target.value})}/></label><label className="editor-label">Subtitle<input value={page.subtitle} onChange={e=>patch({subtitle:e.target.value})}/></label><label className="editor-label">Title size<input type="range" min="18" max="48" value={page.titleSize} onChange={e=>patch({titleSize:Number(e.target.value)})}/></label><label className="editor-label">Horizontal position<select value={page.titleAlign} onChange={e=>patch({titleAlign:e.target.value})}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label><label className="editor-label">Vertical position<select value={page.titlePosition} onChange={e=>patch({titlePosition:e.target.value})}><option value="top">Top</option><option value="center">Center</option><option value="bottom">Bottom</option></select></label></section>
   </aside>
   <section className="editor-canvas-panel"><div className="editor-canvas-top"><div><span>LIVE SPREAD PREVIEW</span><strong>{page.name} · 12 × 36 in</strong></div><small>300 DPI target</small></div><div className="spread-stage"><div className="spread-canvas" style={{background:activeBg}}>{layout.slots.map((s,i)=>{const photo=photoById(page.photoIds[i]),zoom=Number(page.photoZoom?.[i]||100);return <button key={i} className={"spread-photo-slot "+(selectedSlot===i?"selected":"")} style={{left:s.x+"%",top:s.y+"%",width:s.w+"%",height:s.h+"%"}} onClick={()=>setSelectedSlot(i)}>{photo?<img src={photo.url} alt={photo.name} style={{transform:"scale("+zoom/100+")"}}/>:<span><ImagePlus size={22}/><small>Choose photo {i+1}</small></span>}<i>{String(i+1).padStart(2,"0")}</i></button>})}{page.backgroundDocument?.layers?.filter(x=>x.visible!==false).map(layer=><div key={layer.id} className="spread-ornament" style={{left:(layer.x??.08)*100+"%",top:(layer.y??.08)*100+"%",opacity:layer.opacity??.32,transform:"none"}}>{ornamentFor(layer.asset)}</div>)}<div className={"spread-title "+page.titleAlign+" v-"+page.titlePosition} style={{color:page.background==="#f4eee5"?"#725f50":"#fff"}}><span>TOGETHER, A NEW CHAPTER</span><strong style={{fontSize:"clamp(16px,"+(page.titleSize/3)+"vw,34px)"}}>{page.title||" "}</strong><em>{page.subtitle||" "}</em></div>{page.ornament&&!page.backgroundDocument?.layers?.length&&<div className="spread-ornament">✦</div>}</div></div><div className="editor-canvas-footer"><span>Click a frame to select it · adjust zoom in Photo slots</span><span>Spreadly · original faces preserved</span></div>{notice&&<p className="editor-notice">{notice}</p>}</section>
  </div>
 </div>;
}
