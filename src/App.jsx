import React, { useEffect, useMemo, useRef, useState } from "react";
import { getServerPalette } from "./lib/api.js";
import { deleteStoredPhoto, loadPhotos, savePhotos } from "./lib/photoStorage.js";
import AlbumEditor from "./components/AlbumEditor.jsx";
import { BACKGROUND_CATEGORIES, BACKGROUND_PRESETS, createBackgroundDocument, backgroundCss } from "./lib/designDocument.js";
import { BookOpen, LayoutDashboard, Images, Palette, FolderOpen, CircleHelp, Settings, Plus, Upload, Download, Sparkles, Search, ChevronRight, ChevronLeft, Check, X, Trash2, Copy, Image as ImageIcon, SlidersHorizontal, RotateCcw, Heart, Menu, ArrowUpRight, WandSparkles, Monitor, Layers, Eye, Save } from "lucide-react";

const starterTemplates = [
  { id: "ivory", name: "Ivory Romance", category: "Wedding", description: "Soft neutrals, delicate borders and timeless typography.", colors: ["#e9dfd1","#b89c82","#6d5a50"], mood: "Elegant" },
  { id: "terracotta", name: "Golden Hour", category: "Engagement", description: "Warm sunset tones for joyful, intimate moments.", colors: ["#c77e58","#e9bc8b","#754b40"], mood: "Warm" },
  { id: "modern", name: "Modern Muse", category: "Portrait", description: "A minimal editorial look with confident contrast.", colors: ["#d9d2c8","#8a8d88","#303332"], mood: "Minimal" },
  { id: "garden", name: "Garden Notes", category: "Family", description: "Botanical greens and airy, natural textures.", colors: ["#a9b39b","#e4d9c4","#687765"], mood: "Natural" },
  { id: "noir", name: "After Dark", category: "Wedding", description: "Deep, cinematic tones with a subtle metallic accent.", colors: ["#27252b","#766a70","#c3a77f"], mood: "Dramatic" },
  { id: "blush", name: "Blush Story", category: "Engagement", description: "A gentle blush palette for soft romantic spreads.", colors: ["#e7c8c2","#c18e89","#765c60"], mood: "Soft" }
];

const navItems = [
  { id: "home", label: "Overview", icon: LayoutDashboard },
  { id: "studio", label: "Album studio", icon: Palette },
  { id: "editor", label: "Multi-page editor", icon: Layers },
  { id: "templates", label: "Album Templates", icon: Images },
  { id: "backgroundLibrary", label: "Background Library", icon: ImageIcon },
  { id: "backgroundBuilder", label: "Background Builder", icon: Palette },
  { id: "myBackgrounds", label: "My Backgrounds", icon: FolderOpen },
  { id: "projects", label: "My projects", icon: FolderOpen },
  { id: "help", label: "Help & tips", icon: CircleHelp }
];

function extractPalette(image) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  canvas.width = 50; canvas.height = 50;
  ctx.drawImage(image, 0, 0, 50, 50);
  const data = ctx.getImageData(0, 0, 50, 50).data;
  const bins = new Map();
  for (let i = 0; i < data.length; i += 16) {
    const rgb = [0,1,2].map(j => Math.min(255, Math.round(data[i+j] / 32) * 32));
    const key = rgb.join(",");
    bins.set(key, (bins.get(key) || 0) + 1);
  }
  return [...bins.entries()].sort((a,b) => b[1]-a[1]).slice(0,5).map(([key]) => "#" + key.split(",").map(v => Number(v).toString(16).padStart(2,"0")).join(""));
}

function makeId() { return "hf-" + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }

export default function App() {
  const [page, setPage] = useState("home");
  const [mobileNav, setMobileNav] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [palette, setPalette] = useState(["#c7a68c","#e5d5c4","#7f7775","#a4aaa0","#554e4d"]);
  const [activeTemplate, setActiveTemplate] = useState("ivory");
  const [backgroundStyle, setBackgroundStyle] = useState("gradient");
  const [activeBackground, setActiveBackground] = useState(null);
  const [brightness, setBrightness] = useState(100);
  const [softness, setSoftness] = useState(12);
  const [showFrame, setShowFrame] = useState(true);
  const [projectName, setProjectName] = useState("Our story");
  const [projects, setProjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem("spreadly-projects") || "[]"); } catch { return []; }
  });
  const [templateFilter, setTemplateFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const [backgroundCategory, setBackgroundCategory] = useState("All");
  const [backgroundSearch, setBackgroundSearch] = useState("");
  const [builderDoc, setBuilderDoc] = useState(() => createBackgroundDocument());
  const [savedBackgrounds, setSavedBackgrounds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("spreadly-backgrounds") || "[]"); } catch { return []; }
  });
  const [backgroundImageInput, setBackgroundImageInput] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    let active = true;
    loadPhotos().then(restored => { if (active) setPhotos(current => { const byId = new Map(restored.map(photo => [photo.id, photo])); current.forEach(photo => byId.set(photo.id, photo)); return [...byId.values()]; }); }).catch(error => { if (active) setToast(error.message || "Could not restore saved photos."); });
    return () => { active = false; };
  }, []);
  useEffect(() => { localStorage.setItem("spreadly-projects", JSON.stringify(projects)); }, [projects]);
  useEffect(() => { localStorage.setItem("spreadly-backgrounds", JSON.stringify(savedBackgrounds)); }, [savedBackgrounds]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(""), 2600); return () => clearTimeout(timer); }, [toast]);

  const chosenTemplate = starterTemplates.find(t => t.id === activeTemplate) || starterTemplates[0];
  const background = useMemo(() => {
    const c = palette;
    if (backgroundStyle === "solid") return c[1];
    if (backgroundStyle === "editorial") return "linear-gradient(120deg," + c[1] + "," + c[0] + " 55%," + c[2] + ")";
    if (backgroundStyle === "midnight") return "radial-gradient(ellipse at 30% 20%," + c[2] + ",#17171d 72%)";
    if (backgroundStyle === "blur") return "radial-gradient(ellipse at 25% 25%," + c[0] + ",transparent 55%),radial-gradient(ellipse at 80% 70%," + c[2] + ",transparent 55%)," + c[1];
    return "radial-gradient(ellipse at 18% 18%," + c[0] + ",transparent 52%),radial-gradient(ellipse at 85% 80%," + c[2] + ",transparent 48%),linear-gradient(135deg," + c[1] + "," + c[3] + ")";
  }, [palette, backgroundStyle]);

  async function addFiles(fileList) {
    const files = Array.from(fileList || []).filter(file => file.type.startsWith("image/"));
    if (!files.length) return;
    const pending = files.map(file => ({ id: makeId(), name: file.name, file, createdAt: new Date().toISOString() }));
    try {
      await savePhotos(pending);
      const next = pending.map(photo => ({ ...photo, url: URL.createObjectURL(photo.file) }));
      setPhotos(old => [...old, ...next]);
      const first = next[0];
      getServerPalette(first.file).then(colors => {
        if (colors?.length) setPalette(colors);
        else {
          const img = new Image();
          img.onload = () => setPalette(extractPalette(img));
          img.src = first.url;
        }
      }).catch(() => {
        const img = new Image();
        img.onload = () => setPalette(extractPalette(img));
        img.src = first.url;
      });
      setToast(files.length + " photo" + (files.length > 1 ? "s" : "") + " saved on this device");
    } catch (error) {
      setToast(error.message || "Could not save these photos. Check available browser storage.");
    }
  }

  function applyBackground(backgroundDoc) {
    const colors = backgroundDoc.background?.colors || palette;
    setPalette(colors.concat(colors).slice(0, 5));
    setBackgroundStyle(backgroundDoc.background?.type === "solid" ? "solid" : backgroundDoc.background?.type === "midnight" ? "midnight" : "editorial");
    setActiveBackground(backgroundDoc);
    setPage("studio");
    setToast(backgroundDoc.name + " applied to the current album design");
  }

  function openBackgroundBuilder(backgroundDoc) {
    setBuilderDoc(JSON.parse(JSON.stringify(backgroundDoc)));
    setPage("backgroundBuilder");
  }

  function saveBackground() {
    const saved = { ...builderDoc, id: makeId(), name: builderDoc.name?.trim() || "Untitled background", updatedAt: new Date().toISOString() };
    setSavedBackgrounds(old => [saved, ...old]);
    setToast("Background saved independently");
    setPage("myBackgrounds");
  }

  function updateBuilder(patch) {
    setBuilderDoc(old => ({ ...old, ...patch, background: { ...old.background, ...(patch.background || {}) } }));
  }

  function applyTemplate(template) {
    setActiveBackground(null);
    setActiveTemplate(template.id);
    setPalette(template.colors.concat(template.colors).slice(0,5));
    setPage("studio");
    setToast(template.name + " applied");
  }

  function saveProject() {
    const name = projectName.trim() || "Untitled album";
    const existing = projects.find(project => project.name === name);
    const project = {
      id: existing?.id || makeId(),
      name,
      template: activeTemplate,
      palette,
      photoIds: photos.map(photo => photo.id),
      photoNames: photos.map(photo => photo.name),
      updated: new Date().toISOString(),
      backgroundStyle,
      backgroundDocument: activeBackground
    };
    setProjects(old => [project, ...old.filter(item => item.id !== project.id)].slice(0, 30));
    setToast("Project settings saved on this device");
  }

  async function openProject(project) {
    setProjectName(project.name);
    setActiveTemplate(project.template || "ivory");
    setPalette(project.palette || palette);
    setBackgroundStyle(project.backgroundStyle || "gradient");
    setActiveBackground(project.backgroundDocument || null);
    if (Array.isArray(project.photoIds)) {
      try {
        const stored = await loadPhotos();
        const wanted = new Set(project.photoIds);
        setPhotos(stored.filter(photo => wanted.has(photo.id)));
      } catch (error) {
        setToast(error.message || "Could not load this project’s photos.");
      }
    }
    setPage("studio");
  }

  function exportPage() {
    const canvas = document.createElement("canvas");
    canvas.width = 1800; canvas.height = 1200;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0,0,1800,1200);
    palette.forEach((color,i) => gradient.addColorStop(i/Math.max(1,palette.length-1),color));
    ctx.fillStyle = backgroundStyle === "solid" ? palette[1] : gradient;
    ctx.fillRect(0,0,1800,1200);
    const finish = () => {
      if (showFrame) {
        ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 3; ctx.strokeRect(62,62,1676,1076);
        ctx.strokeStyle = "rgba(255,255,255,.24)"; ctx.lineWidth = 1; ctx.strokeRect(82,82,1636,1036);
      }
      ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.shadowColor = "#0005"; ctx.shadowBlur = 16;
      ctx.font = "24px Arial"; ctx.fillText("A COLLECTION OF BEAUTIFUL MOMENTS",900,390);
      ctx.font = "italic 104px Georgia"; ctx.fillText(projectName || "Our story",900,545);
      ctx.font = "28px Georgia"; ctx.fillText("Designed with Spreadly",900,635);
      canvas.toBlob(blob => { if (!blob) return; const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="spreadly-"+(projectName.toLowerCase().replace(/[^a-z0-9]+/g,"-") || "album")+".png"; a.click(); URL.revokeObjectURL(a.href); setToast("PNG export ready"); });
    };
    if (photos[0]) {
      const img = new Image(); img.onload = () => { ctx.save(); ctx.globalAlpha=.22; ctx.filter="blur(" + Math.round(softness/4) + "px) brightness(" + brightness + "%)"; ctx.drawImage(img,950,90,760,1020); ctx.restore(); finish(); }; img.src=photos[0].url;
    } else finish();
  }

  async function removePhoto(id) {
    setPhotos(old => { const photo = old.find(item => item.id === id); if (photo?.url) URL.revokeObjectURL(photo.url); return old.filter(item => item.id !== id); });
    try { await deleteStoredPhoto(id); } catch (error) { setToast(error.message || "Could not remove the saved photo."); }
  }
  const filteredTemplates = starterTemplates.filter(t => (templateFilter === "All" || t.category === templateFilter) && (t.name.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase())));

  return (
    <div className="shell">
      <aside className={"sidebar " + (mobileNav ? "sidebar-open" : "")}>
        <div className="logo" onClick={() => {setPage("home");setMobileNav(false);}}><span className="logo-icon"><BookOpen size={21}/></span><span>spread<span>ly</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>{navItems.map(item => { const Icon=item.icon; return <button key={item.id} className={"nav-link " + (page===item.id ? "selected" : "")} onClick={() => {setPage(item.id);setMobileNav(false);}}><Icon size={17}/><span>{item.label}</span>{item.id==="projects" && projects.length>0 && <small>{projects.length}</small>}</button>; })}</nav>
        <div className="sidebar-bottom">
          <div className="plan-card"><div className="plan-icon"><Sparkles size={16}/></div><strong>Your creative space</strong><p>All the tools to shape your next album story.</p><button onClick={() => setPage("help")}>Explore tips <ArrowUpRight size={13}/></button></div>
          <div className="profile-row"><div className="avatar">S</div><div><strong>Spreadly Studio</strong><small>Personal workspace</small></div><Settings size={16}/></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(!mobileNav)}><Menu size={20}/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{navItems.find(n=>n.id===page)?.label || "Workspace"}</strong></div><div className="top-actions"><span className="local-badge"><span/> Spreadly editor update · Saved locally</span><button className="help-icon" onClick={() => setPage("help")} aria-label="Help"><CircleHelp size={18}/></button></div></header>

        {page === "home" && <div className="page-content">
          <section className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> YOUR CREATIVE WORKSPACE</div><h1>Make room for <em>beautiful stories.</em></h1><p>Build thoughtful album backgrounds inspired by the colors in your photographs.</p></div><button className="primary-btn" onClick={() => setPage("studio")}><Plus size={17}/> Create new album</button></section>
          <section className="dashboard-tools"><button onClick={() => setPage("templates")}><Images/><span><strong>Album Templates</strong><small>Complete editable album compositions</small></span><ChevronRight/></button><button onClick={() => setPage("backgroundLibrary")}><ImageIcon/><span><strong>Background Library</strong><small>Browse individual ready-made backgrounds</small></span><ChevronRight/></button><button onClick={() => { setBuilderDoc(createBackgroundDocument()); setPage("backgroundBuilder"); }}><Palette/><span><strong>Background Builder</strong><small>Create and save your own designs</small></span><ChevronRight/></button></section>
          <section className="hero-card"><div className="hero-copy"><span className="hero-kicker">INTRODUCING YOUR ALBUM STUDIO</span><h2>From a single photo<br/>to a whole moodboard.</h2><p>Find a palette, choose a style and shape a visual story that feels uniquely yours.</p><button className="light-btn" onClick={() => setPage("studio")}>Open album studio <ArrowUpRight size={15}/></button></div><div className="hero-art"><div className="art-back"></div><div className="art-page"><div className="art-photo"></div><span>THE ART OF</span><strong>Remembering</strong><i>every little moment</i></div><div className="art-swatch"><b/><b/><b/><b/></div></div></section>
          <div className="section-head"><div><span className="eyebrow-small">GET STARTED</span><h2>A simple way to begin</h2></div></div>
          <div className="steps-grid"><div className="step-card"><span>01</span><Upload/><h3>Add your photographs</h3><p>Start with a favourite image. Spreadly samples its colors in your browser.</p></div><div className="step-card"><span>02</span><Palette/><h3>Explore your palette</h3><p>Try backgrounds and templates that complement the mood of your image.</p></div><div className="step-card"><span>03</span><Download/><h3>Export your design</h3><p>Fine-tune your spread and save a high-resolution PNG preview.</p></div></div>
          <div className="section-head recent-head"><div><span className="eyebrow-small">PICK UP WHERE YOU LEFT OFF</span><h2>Recent projects</h2></div><button className="text-btn" onClick={() => setPage("projects")}>View all <ChevronRight size={15}/></button></div>
          {projects.length ? <div className="project-grid">{projects.slice(0,3).map(p=><ProjectCard key={p.id} project={p} onOpen={openProject}/>)}</div> : <div className="empty-strip"><div className="empty-icon"><FolderOpen size={20}/></div><div><strong>Your project shelf is ready</strong><p>Save a design from the studio and it will appear here.</p></div><button className="outline-btn" onClick={() => setPage("studio")}>Start designing</button></div>}
        </div>}

        {page === "studio" && <div className="page-content studio-content">
          <div className="studio-heading"><div><div className="eyebrow"><WandSparkles size={14}/> ALBUM DESIGN STUDIO</div><h1>Shape your <em>next story.</em></h1><p>Build a palette-led background and preview your album cover.</p></div><div className="studio-actions"><button className="outline-btn" onClick={saveProject}><Save size={15}/> Save project</button><button className="primary-btn" onClick={exportPage}><Download size={15}/> Export PNG</button></div></div>
          <div className="studio-grid">
            <section className="tool-panel">
              <div className="face-policy"><strong>Face preservation is ON</strong><span>Original facial identity is protected. No automatic facial retouching, beautification or reshaping is applied.</span></div>
              <div className="tool-section">
                <div className="tool-title">
                  <span>01</span>
                  <div><strong>Your photographs</strong><small>Upload one or more images</small></div>
                </div>
                <button className="dropzone" onClick={() => inputRef.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
                  <Upload size={20} />
                  <b>Drop photos here or browse</b>
                  <small>JPG, PNG or WEBP</small>
                </button>
                <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={e => addFiles(e.target.files)} />
                {photos.length > 0 && (
                  <div className="photo-list">
                    {photos.map(p => (
                      <div className="photo-chip" key={p.id}>
                        <img src={p.url} alt={p.name} />
                        <span title={p.name}>{p.name}</span>
                        <button onClick={() => removePhoto(p.id)} aria-label="Remove photo"><X size={13} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="tool-section">
                <div className="tool-title">
                  <span>02</span>
                  <div><strong>Color palette</strong><small>Extracted from your first photo</small></div>
                </div>
                <div className="palette-row">
                  {palette.map((c, i) => (
                    <button key={c + i} style={{ background: c }} title={c} onClick={() => { navigator.clipboard?.writeText(c); setToast(c + " copied"); }} />
                  ))}
                </div>
                <div className="palette-codes">
                  {palette.slice(0, 5).map((c, i) => <span key={i}>{c}</span>)}
                </div>
              </div>

              <div className="tool-section">
                <div className="tool-title">
                  <span>03</span>
                  <div><strong>Background style</strong><small>Choose a treatment</small></div>
                </div>
                <div className="style-options">
                  {[
                    { id: "gradient", label: "Soft gradient" },
                    { id: "blur", label: "Dreamy blend" },
                    { id: "editorial", label: "Editorial" },
                    { id: "midnight", label: "Midnight" },
                    { id: "solid", label: "Solid color" }
                  ].map(s => (
                    <button key={s.id} className={backgroundStyle === s.id ? "style-choice active" : "style-choice"} onClick={() => setBackgroundStyle(s.id)}>
                      <span className={"style-dot " + s.id} />
                      {s.label}
                      {backgroundStyle === s.id && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="tool-section">
                <div className="tool-title">
                  <span>04</span>
                  <div><strong>Fine-tune</strong><small>Adjust the atmosphere</small></div>
                </div>
                <label className="range-label">Brightness <output>{brightness}%</output></label>
                <input className="range" type="range" min="70" max="125" value={brightness} onChange={e => setBrightness(Number(e.target.value))} />
                <label className="range-label">Photo softness <output>{softness}px</output></label>
                <input className="range" type="range" min="0" max="40" value={softness} onChange={e => setSoftness(Number(e.target.value))} />
                <label className="check-label">
                  <input type="checkbox" checked={showFrame} onChange={e => setShowFrame(e.target.checked)} />
                  Add delicate frame details
                </label>
              </div>
            </section>
            <section className="canvas-panel"><div className="canvas-top"><div><span className="eyebrow-small">LIVE PREVIEW</span><strong>Album cover / front page</strong></div><span className="canvas-size"><Monitor size={14}/> 1800 × 1200</span></div><div className="preview-stage"><div className="album-canvas" style={{background:activeBackground ? backgroundCss(activeBackground) : background,filter:"brightness("+brightness+"%)"}}>{photos[0]&&<img className="canvas-photo" src={photos[0].url} style={{filter:"blur("+softness+"px) brightness(.72)"}}/>}<div className="canvas-shade"/>{showFrame&&<div className="canvas-frame"><span>✧</span><span>✧</span></div>}<div className="canvas-title"><small>A COLLECTION OF BEAUTIFUL MOMENTS</small><h2>{projectName || "Our story"}</h2><i>{chosenTemplate.name}</i></div><span className="canvas-page">01 — 02</span></div></div><div className="canvas-footer"><span><span className="live-dot"/> Preview updates as you design</span><span>{chosenTemplate.category} · {chosenTemplate.mood}</span></div><div className="project-name-field"><label htmlFor="project-name">Album title</label><input id="project-name" value={projectName} onChange={e=>setProjectName(e.target.value)} placeholder="Give your album a name"/></div><div className="applied-template"><div className="template-thumb" style={{background:"linear-gradient(135deg,"+chosenTemplate.colors[0]+","+chosenTemplate.colors[1]+","+chosenTemplate.colors[2]+")"}}/><div><small>SELECTED TEMPLATE</small><strong>{chosenTemplate.name}</strong><span>{chosenTemplate.description}</span></div><button className="text-btn" onClick={()=>setPage("templates")}>Change <ChevronRight size={14}/></button></div></section>
          </div>
        </div>}

        {page === "editor" && <AlbumEditor photos={photos} onAddPhotos={addFiles} savedBackgrounds={savedBackgrounds}/>}

        {page === "templates" && <div className="page-content"><div className="page-heading"><div className="eyebrow"><Layers size={14}/> COMPLETE ALBUM COMPOSITIONS</div><h1>Album <em>Templates.</em></h1><p>Complete starting layouts with photo areas, frames, typography and decorative layers. Backgrounds can be replaced separately.</p></div><div className="template-toolbar"><div className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search templates"/></div><div className="filter-pills">{["All","Wedding","Engagement","Portrait","Family"].map(f=><button key={f} className={templateFilter===f?"active":""} onClick={()=>setTemplateFilter(f)}>{f}</button>)}</div></div><div className="template-grid">{filteredTemplates.map(t=><div className="template-card" key={t.id}><div className="template-art" style={{background:"linear-gradient(135deg,"+t.colors[0]+","+t.colors[1]+" 55%,"+t.colors[2]+")"}}><div className="template-art-frame"><small>{t.category.toUpperCase()} COLLECTION</small><strong>{t.name}</strong><i>beautifully remembered</i></div><span className="mood-tag">{t.mood}</span></div><div className="template-info"><div><strong>{t.name}</strong><small>{t.description}</small></div><button onClick={()=>applyTemplate(t)}>Use template <ChevronRight size={14}/></button></div></div>)}</div>{filteredTemplates.length===0&&<div className="empty-state">No templates match that search. Try another word.</div>}</div>}


        {page === "backgroundLibrary" && <div className="page-content">
          <div className="page-heading"><div className="eyebrow"><ImageIcon size={14}/> READY-MADE BACKGROUNDS</div><h1>Background <em>Library.</em></h1><p>Browse individual backgrounds. Open one in the builder or apply it to your current album design without replacing its other elements.</p></div>
          <div className="template-toolbar"><div className="search-box"><Search size={16}/><input value={backgroundSearch} onChange={e=>setBackgroundSearch(e.target.value)} placeholder="Search backgrounds"/></div><div className="filter-pills background-filters">{["All",...BACKGROUND_CATEGORIES].map(category=><button key={category} className={backgroundCategory===category?"active":""} onClick={()=>setBackgroundCategory(category)}>{category}</button>)}</div></div>
          <div className="background-grid">{BACKGROUND_PRESETS.filter(item=>(backgroundCategory==="All"||item.category===backgroundCategory)&&(item.name+" "+item.category).toLowerCase().includes(backgroundSearch.toLowerCase())).map(item=>{const doc=createBackgroundDocument(item);return <article className="background-card" key={item.id}><div className="background-art" style={{background:backgroundCss(doc)}}><span>{item.category}</span><strong>{item.name}</strong><small>SPREADLY BACKGROUND</small></div><div className="background-card-actions"><button className="outline-btn" onClick={()=>openBackgroundBuilder(doc)}>Open in Builder</button><button className="primary-btn" onClick={()=>applyBackground(doc)}>Apply to album</button></div></article>;})}</div>
        </div>}

        {page === "backgroundBuilder" && <div className="page-content">
          <div className="studio-heading"><div><div className="eyebrow"><Palette size={14}/> INDEPENDENT DESIGN WORKSPACE</div><h1>Background <em>Builder.</em></h1><p>Create a reusable background. Your design is stored separately from album projects.</p></div><div className="studio-actions"><button className="outline-btn" onClick={()=>setPage("backgroundLibrary")}>Browse library</button><button className="primary-btn" onClick={saveBackground}><Save size={15}/> Save as new background</button></div></div>
          <div className="builder-layout"><section className="tool-panel">
            <div className="tool-section"><div className="tool-title"><span>01</span><div><strong>Design details</strong><small>Name and categorize your background</small></div></div><input className="builder-name" value={builderDoc.name||""} onChange={e=>setBuilderDoc(old=>({...old,name:e.target.value}))} placeholder="Background name"/><select className="builder-select" value={builderDoc.category||"Traditional Indian"} onChange={e=>setBuilderDoc(old=>({...old,category:e.target.value}))}>{BACKGROUND_CATEGORIES.map(x=><option key={x}>{x}</option>)}</select></div>
            <div className="tool-section"><div className="tool-title"><span>02</span><div><strong>Background colors</strong><small>Change the palette independently</small></div></div><div className="builder-colors">{(builderDoc.background.colors||[]).slice(0,3).map((color,i)=><label key={i}><span>Color {i+1}</span><input type="color" value={color} onChange={e=>updateBuilder({background:{colors:builderDoc.background.colors.map((c,j)=>j===i?e.target.value:c)}})}/><code>{color}</code></label>)}</div><label className="range-label">Gradient direction <output>{builderDoc.background.direction||135}°</output></label><input className="range" type="range" min="0" max="360" value={builderDoc.background.direction||135} onChange={e=>updateBuilder({background:{direction:Number(e.target.value)}})}/><label className="range-label">Background type</label><select className="builder-select" value={builderDoc.background.type||"gradient"} onChange={e=>updateBuilder({background:{type:e.target.value}})}><option value="gradient">Linear gradient</option><option value="radial">Radial gradient</option><option value="solid">Solid color</option></select></div>
            <div className="tool-section"><div className="tool-title"><span>03</span><div><strong>Texture & ornaments</strong><small>Optional decorative layer controls</small></div></div><select className="builder-select" value={builderDoc.background.texture||"none"} onChange={e=>updateBuilder({background:{texture:e.target.value}})}><option value="none">No texture</option><option value="paper">Soft paper grain</option><option value="silk">Silk-like finish</option></select><div className="ornament-actions">{["floral","botanical","mandala","gold","none"].map(asset=><button key={asset} className="outline-btn" onClick={()=>setBuilderDoc(old=>({...old,layers:asset==="none"?[]:[{id:"ornament-"+asset,type:"ornament",asset,x:.08,y:.08,scale:1,rotation:0,opacity:.32,locked:false,visible:true}]}))}>{asset}</button>)}</div><p className="policy-note">Decorative elements are separate editable layers in the saved design document.</p></div>
            <div className="tool-section"><div className="tool-title"><span>04</span><div><strong>Use a photo as a background</strong><small>Optional image overlay</small></div></div><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>updateBuilder({background:{imageDataUrl:reader.result}});reader.readAsDataURL(file);}}/><p className="policy-note">This uses the selected image as a background only. It does not modify the original photograph or alter faces.</p></div>
          </section><section className="builder-preview-panel"><div className="canvas-top"><div><span className="eyebrow-small">LIVE BACKGROUND PREVIEW</span><strong>{builderDoc.name||"Untitled background"}</strong></div><span className="canvas-size">Editable document</span></div><div className="builder-preview-stage"><div className="builder-preview" style={{background:backgroundCss(builderDoc)}}><div className="builder-preview-ornament">{builderDoc.layers?.[0]?.asset==="mandala"?"✺":builderDoc.layers?.[0]?.asset==="floral"?"❀":builderDoc.layers?.[0]?.asset==="botanical"?"❧":builderDoc.layers?.[0]?.asset==="gold"?"✧":""}</div><span>YOUR BACKGROUND DESIGN</span><strong>{builderDoc.name}</strong></div></div><div className="builder-preview-footer"><span>Saved as a separate editable background document</span><span>{builderDoc.layers?.length||0} decorative layers</span></div></section></div>
        </div>}

        {page === "myBackgrounds" && <div className="page-content">
          <div className="studio-heading"><div><div className="eyebrow"><FolderOpen size={14}/> YOUR SAVED DESIGNS</div><h1>My <em>Backgrounds.</em></h1><p>Backgrounds are saved independently and can be reused across album projects.</p></div><button className="primary-btn" onClick={()=>{setBuilderDoc(createBackgroundDocument());setPage("backgroundBuilder");}}><Plus size={16}/> Create background</button></div>
          {savedBackgrounds.length===0?<div className="empty-state large-empty"><div className="empty-icon"><FolderOpen size={25}/></div><h2>No saved backgrounds yet</h2><p>Create a background in the Builder and save it here.</p><button className="primary-btn" onClick={()=>setPage("backgroundBuilder")}>Open Background Builder</button></div>:<div className="background-grid">{savedBackgrounds.map(item=><article className="background-card" key={item.id}><div className="background-art" style={{background:backgroundCss(item)}}><span>{item.category}</span><strong>{item.name}</strong><small>MY BACKGROUND</small></div><div className="background-card-actions"><button className="outline-btn" onClick={()=>openBackgroundBuilder(item)}>Edit</button><button className="outline-btn" onClick={()=>{const copy={...item,id:makeId(),name:item.name+" copy",updatedAt:new Date().toISOString()};setSavedBackgrounds(old=>[copy,...old]);setToast("Background duplicated");}}><Copy size={14}/> Duplicate</button><button className="outline-btn" onClick={()=>{const name=window.prompt("Rename background",item.name);if(name?.trim())setSavedBackgrounds(old=>old.map(x=>x.id===item.id?{...x,name:name.trim()}:x));}}>Rename</button><button className="primary-btn" onClick={()=>applyBackground(item)}>Apply</button><button className="icon-btn danger" aria-label="Delete background" onClick={()=>{if(window.confirm("Delete this saved background?"))setSavedBackgrounds(old=>old.filter(x=>x.id!==item.id));}}><Trash2 size={15}/></button></div></article>)}</div>}
        </div>}

        {page === "projects" && <div className="page-content"><div className="page-heading"><div className="eyebrow"><FolderOpen size={14}/> YOUR WORK</div><h1>My <em>projects.</em></h1><p>Your saved album concepts, stored in this browser.</p></div>{projects.length ? <div className="project-grid project-grid-large">{projects.map(p=><ProjectCard key={p.id} project={p} onOpen={openProject} onDelete={()=>setProjects(old=>old.filter(x=>x.id!==p.id))}/>)}</div> : <div className="empty-state large-empty"><div className="empty-icon"><FolderOpen size={25}/></div><h2>No projects just yet</h2><p>When you save a design from the studio, it will be kept here on this device.</p><button className="primary-btn" onClick={()=>setPage("studio")}><Plus size={16}/> Create your first project</button></div>}</div>}

        {page === "help" && <div className="page-content"><div className="page-heading"><div className="eyebrow"><CircleHelp size={14}/> A LITTLE GUIDANCE</div><h1>Make the most of <em>Spreadly.</em></h1><p>A few simple tips to help you create a thoughtful album design.</p></div><div className="help-layout"><div className="help-feature"><Sparkles size={22}/><h2>Start with a photograph you love.</h2><p>Spreadly samples colors from the first image you upload. Try a well-lit photograph with a clear subject for a balanced palette.</p><button className="light-btn" onClick={()=>setPage("studio")}>Go to the studio <ArrowUpRight size={15}/></button></div><div className="faq-list">{[{q:"Where are my photographs stored?",a:"This prototype processes photographs in your browser or through your local Spreadly API. Face preservation is the default: no generative face editing, facial reshaping, automatic complexion changes or beauty filters are applied."},{q:"How do I save a project?",a:"Open Album studio, give your design a title and choose Save project. Project settings are saved in this browser using local storage."},{q:"What does PNG export include?",a:"The current prototype exports a high-resolution 1800 × 1200 pixel background design with its title and optional frame. It is a preview export, not a print-ready multi-page album or layered PSD."},{q:"Can I use the templates as a starting point?",a:"Yes. Open Templates, choose a category and select Use template. Its colors and style will be applied in the studio, where you can continue adjusting the design."},{q:"Will my projects appear on another computer?",a:"Not yet. Projects are stored locally in this browser. Cloud accounts and cross-device sync can be added in a later version."}].map((item,i)=><details className="faq-item" key={i}><summary>{item.q}<ChevronRight size={16}/></summary><p>{item.a}</p></details>)}</div></div></div>}
        <footer className="app-footer"><span>SPREADLY © 2026</span><span>MADE FOR THE STORIES THAT MATTER</span><span>YOUR PHOTOS STAY ON YOUR DEVICE</span></footer>
      </main>
      {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
    </div>
  );
}

function ProjectCard({project,onOpen,onDelete}) {
  const colors = project.palette || ["#d7c1a9","#8d8177","#55515a"];
  return <article className="project-card"><button className="project-art" onClick={()=>onOpen(project)} style={{background:"linear-gradient(135deg,"+colors[0]+","+colors[1]+" 55%,"+colors[2]+")"}}><span className="project-art-label">SPREADLY / ALBUM</span><strong>{project.name}</strong><small>{project.photoNames?.length || 0} photos added</small></button><div className="project-card-bottom"><div><strong>{project.name}</strong><small>Edited {new Date(project.updated).toLocaleDateString()}</small></div><button className="icon-btn" onClick={()=>onOpen(project)} aria-label="Open project"><ArrowUpRight size={16}/></button>{onDelete&&<button className="icon-btn danger" onClick={onDelete} aria-label="Delete project"><Trash2 size={15}/></button>}</div></article>;
}
