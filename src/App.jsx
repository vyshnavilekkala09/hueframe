import React, { useMemo, useRef, useState } from "react";
import { BookOpen, Upload, Download, Sparkles, Image as ImageIcon, SlidersHorizontal, RefreshCw, Check, Palette } from "lucide-react";

const themes = [
  { name: "Soft gradient", kind: "gradient" },
  { name: "Velvet glow", kind: "glow" },
  { name: "Editorial", kind: "editorial" },
  { name: "Dreamy blur", kind: "blur" },
  { name: "Midnight", kind: "midnight" },
  { name: "Warm paper", kind: "paper" },
];

function getPalette(imageData) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const size = 48;
  canvas.width = size;
  canvas.height = size;
  ctx.drawImage(imageData, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  const buckets = new Map();
  for (let i = 0; i < pixels.length; i += 16) {
    const r = Math.round(pixels[i] / 32) * 32;
    const g = Math.round(pixels[i + 1] / 32) * 32;
    const b = Math.round(pixels[i + 2] / 32) * 32;
    const key = [Math.min(255, r), Math.min(255, g), Math.min(255, b)].join(",");
    buckets.set(key, (buckets.get(key) || 0) + 1);
  }
  return [...buckets.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([key]) => "#" + key.split(",").map(v => Number(v).toString(16).padStart(2, "0")).join(""));
}

function App() {
  const inputRef = useRef(null);
  const [photo, setPhoto] = useState("");
  const [fileName, setFileName] = useState("");
  const [palette, setPalette] = useState(["#9b756d", "#d6b9a4", "#5c5964", "#e7d8c6", "#8d9b91"]);
  const [selected, setSelected] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [blur, setBlur] = useState(28);
  const [ornaments, setOrnaments] = useState(true);

  const background = useMemo(() => {
    const [a, b, c, d] = palette;
    const styles = [
      `radial-gradient(ellipse at 20% 20%, ${a} 0%, transparent 55%), radial-gradient(ellipse at 85% 75%, ${c} 0%, transparent 50%), linear-gradient(135deg, ${b}, ${d})`,
      `radial-gradient(ellipse at 30% 25%, ${a} 0%, transparent 45%), radial-gradient(ellipse at 75% 70%, ${b} 0%, transparent 50%), linear-gradient(145deg, ${c}, #29232b)`,
      `linear-gradient(120deg, ${d}, ${b} 48%, ${a})`,
      `radial-gradient(ellipse at 50% 50%, ${b}, ${c} 65%, ${a})`,
      `linear-gradient(135deg, #171923, ${c} 55%, #11131a)`,
      `repeating-linear-gradient(0deg, ${d} 0px, ${d} 2px, ${b} 3px, ${b} 5px)`
    ];
    return styles[selected];
  }, [palette, selected]);

  function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      setPhoto(url);
      setFileName(file.name);
      setPalette(getPalette(image));
      setSelected(0);
      setBrightness(100);
    };
    image.src = url;
  }

  function exportDesign() {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1100;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, 1600, 1100);
    palette.slice(0, 4).forEach((color, i) => gradient.addColorStop(i / 3, color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1600, 1100);
    if (photo) {
      const image = new Image();
      image.onload = () => {
        ctx.save();
        ctx.globalAlpha = 0.18;
        ctx.filter = `blur(${Math.max(0, blur / 5)}px) brightness(${brightness}%)`;
        ctx.drawImage(image, 700, 80, 820, 940);
        ctx.restore();
        drawOverlay(ctx);
        canvas.toBlob(blob => {
          const link = document.createElement("a");
          link.download = "hueframe-background.png";
          link.href = URL.createObjectURL(blob);
          link.click();
          URL.revokeObjectURL(link.href);
        });
      };
      image.src = photo;
    } else {
      drawOverlay(ctx);
      canvas.toBlob(blob => {
        const link = document.createElement("a");
        link.download = "hueframe-background.png";
        link.href = URL.createObjectURL(blob);
        link.click();
        URL.revokeObjectURL(link.href);
      });
    }
    function drawOverlay(context) {
      if (ornaments) {
        context.strokeStyle = "rgba(255,255,255,.55)";
        context.lineWidth = 3;
        context.strokeRect(55, 55, 1490, 990);
        context.strokeStyle = "rgba(255,255,255,.22)";
        context.lineWidth = 1;
        context.strokeRect(72, 72, 1456, 956);
      }
      context.fillStyle = "rgba(255,255,255,.92)";
      context.font = "500 28px Georgia";
      context.fillText("YOUR STORY, BEAUTIFULLY FRAMED", 100, 970);
      context.font = "italic 20px Georgia";
      context.fillText("Designed with HueFrame", 100, 1010);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><BookOpen size={21}/></span><span>hue<span className="brand-accent">frame</span></span></a>
        <div className="top-note"><span className="status-dot"/> CREATIVE STUDIO <span className="top-divider"/> FREE PREVIEW</div>
        <button className="export-btn" onClick={exportDesign}><Download size={16}/> Export PNG</button>
      </header>

      <main className="main-content">
        <section className="intro">
          <div className="eyebrow"><Sparkles size={14}/> THE ALBUM DESIGN WORKSPACE</div>
          <h1>Every memory deserves<br/><em>a beautiful frame.</em></h1>
          <p>Turn the colors in your photographs into a palette for your next album spread.</p>
        </section>

        <section className="workspace">
          <aside className="sidebar">
            <div className="panel-heading"><span>01 / YOUR PHOTOGRAPH</span><ImageIcon size={16}/></div>
            <button className="upload-zone" onClick={() => inputRef.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}>
              {photo ? <img src={photo} alt="Uploaded photograph" className="upload-thumb"/> : <span className="upload-icon"><Upload size={22}/></span>}
              <strong>{photo ? "Change photograph" : "Upload a photograph"}</strong>
              <small>{fileName || "JPG, PNG or WEBP · up to 20 MB"}</small>
              <span className="browse-label">Browse files</span>
            </button>
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={e => handleFile(e.target.files?.[0])}/>
            <div className="panel-heading palette-heading"><span>02 / EXTRACTED PALETTE</span><Palette size={16}/></div>
            <div className="swatches">
              {palette.map((color, i) => <button key={color + i} className="swatch" style={{background: color}} title={color} onClick={() => navigator.clipboard?.writeText(color)}><span>{color}</span></button>)}
            </div>
            <p className="helper">Colors are sampled directly from your uploaded image. Select a swatch to copy its HEX value.</p>
            <div className="panel-heading style-heading"><span>03 / BACKGROUND STYLE</span><SlidersHorizontal size={16}/></div>
            <div className="theme-list">
              {themes.map((theme, i) => <button key={theme.name} className={selected === i ? "theme-option active" : "theme-option"} onClick={() => setSelected(i)}><span className={"theme-mini theme-" + i} style={{background: background}}/><span>{theme.name}</span>{selected === i && <Check size={15}/>}</button>)}
            </div>
          </aside>

          <section className="preview-area">
            <div className="preview-topline"><span>LIVE ALBUM PREVIEW</span><span className="preview-meta">LANDSCAPE · 3:2 SPREAD</span></div>
            <div className="spread-wrap">
              <div className="spread" style={{background, filter: `brightness(${brightness}%)`}}>
                {photo && <img className="spread-photo" src={photo} alt="Album photo preview" style={{filter: `blur(${blur}px) brightness(.72)`}}/>}
                <div className="spread-grain"/>
                {ornaments && <div className="ornament-frame"><span>✧</span><span>✧</span></div>}
                <div className="spread-copy"><div className="tiny-line"/> <span>THE ART OF REMEMBERING</span><h2>Moments<br/><i>in bloom.</i></h2><p>A collection of your favourite days.</p></div>
                <div className="page-number">01 — 02</div>
              </div>
              <div className="spread-caption"><span><span className="live-dot"/> Preview updates as you design</span><span>1600 × 1100 px</span></div>
            </div>
            <div className="adjustments">
              <div className="adjust-title"><span>FINE-TUNE YOUR DESIGN</span><button onClick={() => {setBrightness(100);setBlur(28);setOrnaments(true);}}><RefreshCw size={13}/> Reset</button></div>
              <div className="control-row"><label htmlFor="brightness">Brightness</label><input id="brightness" type="range" min="65" max="125" value={brightness} onChange={e => setBrightness(Number(e.target.value))}/><output>{brightness}%</output></div>
              <div className="control-row"><label htmlFor="blur">Photo softness</label><input id="blur" type="range" min="0" max="55" value={blur} onChange={e => setBlur(Number(e.target.value))}/><output>{blur}px</output></div>
              <label className="ornament-toggle"><input type="checkbox" checked={ornaments} onChange={e => setOrnaments(e.target.checked)}/> Add delicate frame details</label>
            </div>
          </section>
        </section>
        <footer><span>HUEFRAME © 2026</span><span>MADE FOR THE STORIES THAT MATTER</span><span>YOUR PHOTOS STAY ON YOUR DEVICE</span></footer>
      </main>
    </div>
  );
}

export default App;