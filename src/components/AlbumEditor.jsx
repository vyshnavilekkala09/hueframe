import React, { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Copy, Trash2, Download, Lock, ImagePlus, LayoutTemplate, Palette, RotateCcw, Undo2, Redo2 } from "lucide-react";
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
function ornamentFor(asset){return asset==="mandala"?"✺":asset==="floral"?"❀":asset==="botanical"?"❧":asset==="gold"?"❦":""}
function drawBackgroundOrnament(ctx, layer, width=3600, height=1200){
 const asset=layer.asset;if(!asset||asset==="none")return;
 const x=(layer.x??.08)*width,y=(layer.y??.08)*height,size=260*(layer.scale??1),color=asset==="gold"?"#e8c98d":"#ead4ad";
 ctx.save();ctx.translate(x,y);ctx.rotate((layer.rotation??0)*Math.PI/180);ctx.globalAlpha=layer.opacity??.32;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=8;ctx.lineCap="round";ctx.lineJoin="round";
 if(asset==="mandala"){
  for(let ring=1;ring<=3;ring++){ctx.beginPath();ctx.arc(0,0,size*ring*.22,0,Math.PI*2);ctx.stroke();}
  for(let i=0;i<16;i++){ctx.save();ctx.rotate(i*Math.PI/8);ctx.beginPath();ctx.ellipse(0,-size*.55,size*.10,size*.34,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
 }else if(asset==="floral"){
  for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4);ctx.beginPath();ctx.ellipse(0,-size*.22,size*.13,size*.28,0,0,Math.PI*2);ctx.fill();ctx.restore();}
  ctx.beginPath();ctx.arc(0,0,size*.09,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(size*.12,size*.2);ctx.bezierCurveTo(size*.45,size*.3,size*.42,size*.65,size*.8,size*.72);ctx.stroke();
 }else{
  ctx.beginPath();ctx.moveTo(-size*.12,size*.75);ctx.bezierCurveTo(-size*.05,size*.25,size*.15,-size*.1,size*.1,-size*.72);ctx.stroke();
  for(let i=0;i<5;i++){const yy=size*(.5-i*.28);ctx.save();ctx.translate(0,yy);ctx.rotate(i%2?-.65:.65);ctx.beginPath();ctx.ellipse(size*.17,0,size*.12,size*.27,0,0,Math.PI*2);ctx.fill();ctx.restore();}
  if(asset==="gold"){ctx.beginPath();ctx.arc(size*.1,-size*.55,size*.2,Math.PI*.15,Math.PI*1.45);ctx.stroke();}
 }ctx.restore();
}

export default function AlbumEditor({photos=[],onAddPhotos=()=>{},savedBackgrounds=[]}){
 const [pages,setPages]=useState(readSavedPages);
 const [active,setActive]=useState(0);
 const [selectedSlot,setSelectedSlot]=useState(0);
 const [notice,setNotice]=useState("Drag a photo onto a frame. Drag inside a filled frame to reposition its crop.");
 const [historyVersion,setHistoryVersion]=useState(0);
 const cropDrag=useRef(null);\n const resizeDrag=useRef(null);
 const history=useRef({past:[],future:[],last:null,applying:false});
 const page=pages[active]||pages[0];
 const layout=layouts.find(x=>x.id===page.layout)||layouts[0];
 const photoById=id=>photos.find(p=>p.id===id);
 useEffect(()=>{
   const current=JSON.stringify(pages);
   if(history.current.last===null){history.current.last=current;}
   else if(history.current.applying){history.current.last=current;history.current.applying=false;}
   else if(current!==history.current.last){history.current.past.push(history.current.last);if(history.current.past.length>60)history.current.past.shift();history.current.future=[];history.current.last=current;}
   setHistoryVersion(version=>version+1);
   try{localStorage.setItem(STORAGE_KEY,JSON.stringify({pages,activePage:active,updatedAt:new Date().toISOString()}))}
   catch{setNotice("Browser storage is full. Export your spread to keep a copy.")}
 },[pages,active]);
 const undo=()=>{const previous=history.current.past.pop();if(!previous)return;history.current.future.push(JSON.stringify(pages));history.current.applying=true;setPages(JSON.parse(previous));setNotice("Last change undone.");};
 const redo=()=>{const next=history.current.future.pop();if(!next)return;history.current.past.push(JSON.stringify(pages));history.current.applying=true;setPages(JSON.parse(next));setNotice("Change restored.");};
 useEffect(()=>{const onKeyDown=event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="z"){event.preventDefault();if(event.shiftKey)redo();else undo();}else if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="y"){event.preventDefault();redo();}};window.addEventListener("keydown",onKeyDown);return()=>window.removeEventListener("keydown",onKeyDown);});
 const patch=(obj)=>setPages(old=>old.map((p,i)=>i===active?{...p,...obj}:p));
 const assignToSlot=(slot,id)=>patch({photoIds:Array.from({length:layout.slots.length},(_,i)=>i===slot?id:(page.photoIds[i]||""))});
 const assign=(id)=>assignToSlot(selectedSlot,id);
 const startCropDrag=(event,slot)=>{if(!page.photoIds[slot])return;const rect=event.currentTarget.parentElement.getBoundingClientRect();event.currentTarget.setPointerCapture(event.pointerId);cropDrag.current={slot,startX:event.clientX,startY:event.clientY,rect,origin:page.photoPosition?.[slot]||{x:0,y:0}};setSelectedSlot(slot);};
 const moveCrop=(event)=>{const drag=cropDrag.current;if(!drag)return;const x=Math.max(-50,Math.min(50,drag.origin.x+(event.clientX-drag.startX)/drag.rect.width*100));const y=Math.max(-50,Math.min(50,drag.origin.y+(event.clientY-drag.startY)/drag.rect.height*100));patch({photoPosition:{...(page.photoPosition||{}),[drag.slot]:{x,y}}});};
 const endCropDrag=()=>{cropDrag.current=null;};\n const startResize=(event,slot)=>{event.preventDefault();event.stopPropagation();event.currentTarget.setPointerCapture(event.pointerId);resizeDrag.current={slot,startX:event.clientX,startY:event.clientY,zoom:Number(page.photoZoom?.[slot]||100)};};\n const moveResize=(event)=>{const drag=resizeDrag.current;if(!drag)return;const delta=((event.clientX-drag.startX)-(event.clientY-drag.startY))*.45;const zoom=Math.max(50,Math.min(300,Math.round((drag.zoom+delta)/5)*5));patch({photoZoom:{...(page.photoZoom||{}),[drag.slot]:zoom}});};\n const endResize=()=>{resizeDrag.current=null;};
 const dropPhoto=(event,slot)=>{event.preventDefault();const id=event.dataTransfer.getData("text/spreadly-photo");if(id)assignToSlot(slot,id);setSelectedSlot(slot);};
 const addPage=()=>{setPages(old=>[...old,initialPage(old.length+1)]);setActive(pages.length);setSelectedSlot(0)};
 const duplicate=()=>{setPages(old=>[...old.slice(0,active+1),{...page,id:"page-"+Date.now(),name:"Page "+(old.length+1),photoIds:[...page.photoIds],photoZoom:{...(page.photoZoom||{})},photoFit:{...(page.photoFit||{})},photoPosition:{...(page.photoPosition||{})}},...old.slice(active+1)]);setActive(active+1)};
 const remove=()=>{if(pages.length===1)return;setPages(old=>old.filter((_,i)=>i!==active));setActive(Math.max(0,active-1));setSelectedSlot(0)};
 const applyAll=()=>setPages(old=>old.map(p=>({...p,background:page.background,backgroundDocument:page.backgroundDocument})));
 const autoFill=()=>patch({photoIds:layout.slots.map((_,i)=>photos[i]?.id||page.photoIds[i]||"")});
 const exportPng=async()=>{
   const canvas=document.createElement("canvas");canvas.width=10800;canvas.height=3600;const ctx=canvas.getContext("2d");ctx.scale(3,3);
   const colors=page.backgroundDocument?.background?.colors;
   if(colors?.length>1){const grad=ctx.createLinearGradient(0,0,3600,1200);colors.forEach((c,i)=>grad.addColorStop(i/Math.max(1,colors.length-1),c));ctx.fillStyle=page.backgroundDocument.background.type==="solid"?colors[0]:grad}
   else ctx.fillStyle=page.background;
   ctx.fillRect(0,0,3600,1200);
   // Render editable decorative layers as original vector artwork, not icon-font glyphs.
   for(const layer of page.backgroundDocument?.layers||[]){if(layer.visible===false)continue;drawBackgroundOrnament(ctx,layer)}
   for(let i=0;i<layout.slots.length;i++){const s=layout.slots[i],p=photoById(page.photoIds[i]),x=s.x*36,y=s.y*12,w=s.w*36,h=s.h*12;ctx.fillStyle="#e4ddd3";ctx.fillRect(x,y,w,h);
     if(p)await new Promise(resolve=>{const img=new Image();img.onload=()=>{const zoom=Number(page.photoZoom?.[i]||100)/100,fit=page.photoFit?.[i]||"contain",baseScale=(fit==="cover"?Math.max:Math.min)(w/img.width,h/img.height),scale=baseScale*zoom,iw=img.width*scale,ih=img.height*scale,position=page.photoPosition?.[i]||{x:0,y:0};ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(img,x+(w-iw)/2+(position.x/100)*w,y+(h-ih)/2+(position.y/100)*h,iw,ih);ctx.restore();resolve()};img.onerror=resolve;img.src=p.url});
     ctx.strokeStyle="#ffffff";ctx.lineWidth=7;ctx.strokeRect(x+4,y+4,w-8,h-8);
   }
   ctx.fillStyle=page.background==="#f4eee5"?"#725f50":"#fff";ctx.textAlign=page.titleAlign;ctx.font="italic "+(page.titleSize*2)+"px Georgia";const tx=page.titleAlign==="left"?250:page.titleAlign==="right"?3350:1800,ty=page.titlePosition==="top"?220:page.titlePosition==="center"?620:1080;ctx.fillText(page.title,tx,ty);ctx.font="44px Georgia";ctx.fillText(page.subtitle,tx,ty+58);
   canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="spreadly-"+page.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
   setNotice("Exported spread at 10800 × 3600 pixels (12 × 36 in at 300 pixels per inch).");
 };
 const activeBg=useMemo(()=>cssForPage(page),[page.background,page.backgroundDocument]);
 return <div className="page-content album-editor-page">
  <div className="page-heading editor-heading"><div><div className="eyebrow"><LayoutTemplate size={14}/> MULTI-PAGE ALBUM WORKSPACE</div><h1>Album <em>editor.</em></h1><p>Arrange photos, customize each frame and build a multi-page wedding spread.</p></div><button className="primary-btn" onClick={exportPng}><Download size={15}/> Export spread PNG</button></div>
  <div className="editor-toolbar"><div className="editor-pages">{pages.map((p,i)=><button key={p.id} className={i===active?"active":""} onClick={()=>{setActive(i);setSelectedSlot(0)}}>{String(i+1).padStart(2,"0")} <span>{p.name}</span></button>)}</div><div className="editor-actions"><button className="icon-btn" onClick={undo} disabled={!history.current.past.length || historyVersion<0} title="Undo (Ctrl+Z)"><Undo2 size={15}/></button><button className="icon-btn" onClick={redo} disabled={!history.current.future.length || historyVersion<0} title="Redo (Ctrl+Shift+Z)"><Redo2 size={15}/></button><button className="outline-btn" onClick={addPage}><Plus size={14}/> Add page</button><button className="outline-btn" onClick={duplicate}><Copy size={14}/> Duplicate</button><button className="icon-btn danger" disabled={pages.length===1} onClick={remove} title="Delete page"><Trash2 size={15}/></button></div></div>
  <div className="album-editor-grid">
   <aside className="editor-controls">
    <section className="editor-control-card"><h3><LayoutTemplate size={15}/> Composition</h3><div className="layout-picker">{layouts.map(l=><button key={l.id} className={page.layout===l.id?"active":""} onClick={()=>{patch({layout:l.id,photoIds:[]});setSelectedSlot(0)}}><span className={"layout-thumb "+l.id}>{l.slots.map((s,i)=><i key={i} style={{left:s.x+"%",top:s.y+"%",width:s.w+"%",height:s.h+"%"}}/>)}</span><small>{l.name}</small></button>)}</div></section>
    <section className="editor-control-card"><h3><ImagePlus size={15}/> Photo slots</h3><p className="editor-help">Drag a thumbnail onto a frame. Drag a filled photo to reposition its crop; use zoom for closer framing. Faces are never AI-edited.</p><button className="outline-btn full-width" disabled={!photos.length} onClick={autoFill}>Auto-fill frames with uploaded photos</button><div className="slot-list">{layout.slots.map((s,i)=><button key={i} className={selectedSlot===i?"active":""} onClick={()=>setSelectedSlot(i)}>Photo frame {i+1}<span>{photoById(page.photoIds[i])?.name||"Empty slot"}</span></button>)}</div><div className="editor-photo-tray"><strong>Uploaded photographs · drag to a frame</strong><div>{photos.map(photo=><button key={photo.id} draggable onDragStart={event=>event.dataTransfer.setData("text/spreadly-photo",photo.id)} onClick={()=>assign(photo.id)} title={photo.name} className={page.photoIds.includes(photo.id)?"in-use":""}><img src={photo.url} alt={photo.name}/><span>{photo.name}</span></button>)}</div></div><select className="editor-select" value={page.photoIds[selectedSlot]||""} onChange={e=>assign(e.target.value)}><option value="">Choose uploaded photograph…</option>{photos.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select><label className="editor-label">Photo size · {page.photoZoom?.[selectedSlot]||100}%<input type="range" min="50" max="300" step="5" value={page.photoZoom?.[selectedSlot]||100} disabled={!page.photoIds[selectedSlot]} onChange={e=>patch({photoZoom:{...(page.photoZoom||{}),[selectedSlot]:Number(e.target.value)}})}/></label><label className="editor-label">Image fitting<select value={page.photoFit?.[selectedSlot]||"contain"} disabled={!page.photoIds[selectedSlot]} onChange={e=>patch({photoFit:{...(page.photoFit||{}),[selectedSlot]:e.target.value}})}><option value="contain">Fit whole photo (no crop)</option><option value="cover">Fill frame (crop edges)</option></select></label><button className="outline-btn full-width" onClick={()=>patch({photoZoom:{...(page.photoZoom||{}),[selectedSlot]:100},photoPosition:{...(page.photoPosition||{}),[selectedSlot]:{x:0,y:0}},photoFit:{...(page.photoFit||{}),[selectedSlot]:"contain"}})}><RotateCcw size={13}/> Reset photo crop</button><label className="upload-inline"><Plus size={14}/> Upload more photographs<input type="file" accept="image/*" multiple onChange={e=>onAddPhotos(e.target.files)}/></label></section>
    <section className="editor-control-card"><h3><Palette size={15}/> Page background</h3><div className="editor-swatches">{swatches.map(c=><button key={c} aria-label={c} style={{background:c}} className={!page.backgroundDocument&&page.background===c?"chosen":""} onClick={()=>patch({background:c,backgroundDocument:null})}/>)}</div><input type="color" value={page.backgroundDocument?.background?.colors?.[0]||page.background} onChange={e=>patch({background:e.target.value,backgroundDocument:null})}/>{savedBackgrounds.length>0&&<select className="editor-select" value={page.backgroundDocument?.id||""} onChange={e=>{const b=savedBackgrounds.find(x=>x.id===e.target.value);if(b)patch({backgroundDocument:b,background:b.background?.colors?.[0]||page.background})}}><option value="">Apply saved background…</option>{savedBackgrounds.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>}<button className="outline-btn full-width" onClick={applyAll}>Apply this background to all pages</button><p className="editor-help">Saved background layers and textures are retained.</p></section>
    <section className="editor-control-card"><h3><Lock size={15}/> Editable title layer</h3><p className="editor-help">Protected from accidental deletion. Edit the wording and position below.</p><label className="editor-label">Title<input value={page.title} onChange={e=>patch({title:e.target.value})}/></label><label className="editor-label">Subtitle<input value={page.subtitle} onChange={e=>patch({subtitle:e.target.value})}/></label><label className="editor-label">Title size<input type="range" min="18" max="48" value={page.titleSize} onChange={e=>patch({titleSize:Number(e.target.value)})}/></label><label className="editor-label">Horizontal position<select value={page.titleAlign} onChange={e=>patch({titleAlign:e.target.value})}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label><label className="editor-label">Vertical position<select value={page.titlePosition} onChange={e=>patch({titlePosition:e.target.value})}><option value="top">Top</option><option value="center">Center</option><option value="bottom">Bottom</option></select></label></section>
   </aside>
   <section className="editor-canvas-panel"><div className="editor-canvas-top"><div><span>LIVE SPREAD PREVIEW</span><strong>{page.name} · 12 × 36 in</strong></div><small>300 DPI target</small></div><div className="spread-stage"><div className="spread-canvas" style={{background:activeBg}}>{layout.slots.map((s,i)=>{const photo=photoById(page.photoIds[i]),zoom=Number(page.photoZoom?.[i]||100);return <button key={i} className={"spread-photo-slot "+(selectedSlot===i?"selected":"")} style={{left:s.x+"%",top:s.y+"%",width:s.w+"%",height:s.h+"%"}} onClick={()=>setSelectedSlot(i)} onDragOver={event=>event.preventDefault()} onDrop={event=>dropPhoto(event,i)}>{photo?<><img src={photo.url} alt={photo.name} style={{left:"calc(50% + "+(page.photoPosition?.[i]?.x||0)+"%)",top:"calc(50% + "+(page.photoPosition?.[i]?.y||0)+"%)",objectFit:fit,width:"100%",height:"100%",transform:"translate(-50%,-50%) scale("+zoom/100+")"}} onPointerDown={event=>startCropDrag(event,i)} onPointerMove={moveCrop} onPointerUp={endCropDrag} onPointerCancel={endCropDrag} draggable={false}/>{selectedSlot===i&&<span className="photo-transform-handle" title="Drag to resize photo" onPointerDown={event=>startResize(event,i)} onPointerMove={moveResize} onPointerUp={endResize} onPointerCancel={endResize}/>}</>:<span><ImagePlus size={22}/><small>Drop photo {i+1} here</small></span>}<i>{String(i+1).padStart(2,"0")}</i></button>})}{page.backgroundDocument?.layers?.filter(x=>x.visible!==false).map(layer=><div key={layer.id} className="spread-ornament" style={{left:(layer.x??.08)*100+"%",top:(layer.y??.08)*100+"%",opacity:layer.opacity??.32,transform:"none"}}>{ornamentFor(layer.asset)}</div>)}<div className={"spread-title "+page.titleAlign+" v-"+page.titlePosition} style={{color:page.background==="#f4eee5"?"#725f50":"#fff"}}><span>TOGETHER, A NEW CHAPTER</span><strong style={{fontSize:"clamp(16px,"+(page.titleSize/3)+"vw,34px)"}}>{page.title||" "}</strong><em>{page.subtitle||" "}</em></div>{page.ornament&&!page.backgroundDocument?.layers?.length&&<div className="spread-ornament">✦</div>}</div></div><div className="editor-canvas-footer"><span>Ctrl+Z undo · Ctrl+Shift+Z redo · Click a frame to select</span><span>Spreadly · original faces preserved</span></div>{notice&&<p className="editor-notice">{notice}</p>}</section>
  </div>
 </div>;
}
