import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Upload, Download, Copy, Image as ImageIcon, SlidersHorizontal, Sparkles, RefreshCw, Github, Sun, Moon, WandSparkles } from 'lucide-react';
import './style.css';

const SETS = {
  Standard: '@%#*+=-:. ',
  Dense: '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\\\|()1{}[]?-_+~<>i!lI;:,\"^`. ',
  Blocks: '█▓▒░ ',
  Minimal: '01 ',
  Binary: '10 ',
  Matrix: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン ',
};

function App() {
  const [image, setImage] = useState(null);
  const [imageName, setImageName] = useState('');
  const [ascii, setAscii] = useState('');
  const [width, setWidth] = useState(110);
  const [contrast, setContrast] = useState(1.25);
  const [brightness, setBrightness] = useState(0);
  const [charset, setCharset] = useState('Standard');
  const [colorMode, setColorMode] = useState('mono');
  const [invert, setInvert] = useState(false);
  const [background, setBackground] = useState('dark');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [rendered, setRendered] = useState(false);
  const canvasRef = useRef(null);
  const fileRef = useRef(null);
  const sourceRef = useRef(null);

  const loadFile = useCallback((file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please choose an image file.'); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (sourceRef.current) URL.revokeObjectURL(sourceRef.current.url);
      sourceRef.current = { img, url };
      setImage(url); setImageName(file.name); setError(''); setRendered(false); setAscii('');
    };
    img.onerror = () => setError('This image could not be opened. Try another file.');
    img.src = url;
  }, []);

  const renderAscii = useCallback(() => {
    const source = sourceRef.current;
    if (!source) { setError('Upload an image first to create your ASCII portrait.'); return; }
    setBusy(true); setError('');
    requestAnimationFrame(() => {
      const img = source.img;
      const cols = Number(width);
      const cellAspect = 0.52;
      const rows = Math.max(1, Math.round(cols * (img.height / img.width) * cellAspect));
      const canvas = document.createElement('canvas');
      canvas.width = cols; canvas.height = rows;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, cols, rows);
      const pixels = ctx.getImageData(0, 0, cols, rows).data;
      const chars = SETS[charset];
      let out = '';
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          let lum = (0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]) / 255;
          lum = Math.max(0, Math.min(1, (lum - 0.5) * contrast + 0.5 + brightness / 100));
          if (invert) lum = 1 - lum;
          const index = Math.min(chars.length - 1, Math.floor((1 - lum) * (chars.length - 1)));
          out += chars[index];
        }
        if (y < rows - 1) out += '\n';
      }
      setAscii(out); setRendered(true); setBusy(false);
    });
  }, [width, charset, contrast, brightness, invert]);

  useEffect(() => { if (sourceRef.current) renderAscii(); }, [width, charset, contrast, brightness, invert, renderAscii]);
  useEffect(() => () => { if (sourceRef.current?.url) URL.revokeObjectURL(sourceRef.current.url); }, []);

  const copyAscii = async () => {
    if (!ascii) return;
    try { await navigator.clipboard.writeText(ascii); setError('Copied ASCII art to clipboard.'); }
    catch { setError('Clipboard access was blocked by your browser.'); }
  };
  const downloadText = () => {
    if (!ascii) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ascii], {type:'text/plain'}));
    a.download = 'ascii-studio-art.txt'; a.click(); URL.revokeObjectURL(a.href);
  };
  const downloadPng = () => {
    if (!ascii) return;
    const lines = ascii.split('\n'); const fontSize = 9; const lineHeight = 10;
    const c = document.createElement('canvas'); c.width = width * 6; c.height = lines.length * lineHeight + 32;
    const ctx = c.getContext('2d'); ctx.fillStyle = background === 'dark' ? '#080b10' : '#f4f5f7'; ctx.fillRect(0,0,c.width,c.height);
    ctx.font = `${fontSize}px "Courier New", monospace`; ctx.textBaseline = 'top';
    ctx.fillStyle = colorMode === 'accent' ? '#8cf0c8' : (background === 'dark' ? '#e8edf4' : '#151923');
    lines.forEach((line, i) => ctx.fillText(line, 12, 16 + i * lineHeight));
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'ascii-studio-art.png'; a.click();
  };

  return <main className={background === 'dark' ? 'app dark' : 'app light'}>
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">A<span>✳</span></span><span>ASCII<span className="brand-muted">STUDIO</span><b> X</b></span></a>
      <nav><a href="#workspace">Workspace</a><a href="#how">How it works</a><span className="local-pill"><i/> 100% local processing</span></nav>
      <button className="icon-btn" title="Toggle theme" onClick={() => setBackground(background === 'dark' ? 'light' : 'dark')}>{background === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
    </header>

    <section className="hero">
      <div className="eyebrow"><Sparkles size={13}/> CREATIVE IMAGE LAB <span>•</span> NO UPLOADS TO SERVERS</div>
      <h1>Pixels into <em>personality.</em></h1>
      <p>Transform your images into beautiful text-based portraits.<br/>Fine-tune every character, shade and detail.</p>
      <div className="hero-tags"><span>01 / Upload</span><span>02 / Customize</span><span>03 / Export</span></div>
    </section>

    <section className="workspace" id="workspace">
      <aside className="control-panel">
        <div className="panel-heading"><div><SlidersHorizontal size={16}/><b>Studio controls</b></div><span>LIVE</span></div>
        <div className="control-section">
          <label className="section-label">01 — SOURCE IMAGE</label>
          <div className={`upload-box ${image ? 'has-image' : ''}`} onClick={() => fileRef.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();loadFile(e.dataTransfer.files[0]);}}>
            {image ? <><img src={image} alt="Uploaded preview"/><div className="upload-overlay"><RefreshCw size={16}/> Replace image</div></> : <><div className="upload-icon"><Upload size={19}/></div><b>Drop an image here</b><span>or click to browse files</span><small>PNG · JPG · WEBP</small></>}
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={e=>loadFile(e.target.files[0])}/>
          {imageName && <div className="file-name"><ImageIcon size={13}/>{imageName}</div>}
        </div>
        <div className="control-section">
          <label className="section-label">02 — CHARACTER STYLE</label>
          <div className="select-wrap"><select value={charset} onChange={e=>setCharset(e.target.value)}>{Object.keys(SETS).map(s=><option key={s}>{s}</option>)}</select></div>
          <div className="char-preview">{SETS[charset].slice(0,34)}</div>
        </div>
        <div className="control-section">
          <div className="range-title"><label className="section-label">OUTPUT WIDTH</label><output>{width} chars</output></div>
          <input type="range" min="45" max="180" value={width} onChange={e=>setWidth(+e.target.value)}/>
          <div className="range-ends"><span>Detailed less</span><span>More detail</span></div>
        </div>
        <div className="control-section">
          <div className="range-title"><label className="section-label">CONTRAST</label><output>{contrast.toFixed(2)}</output></div>
          <input type="range" min="0.5" max="2.5" step="0.05" value={contrast} onChange={e=>setContrast(+e.target.value)}/>
          <div className="range-title second-range"><label className="section-label">BRIGHTNESS</label><output>{brightness}</output></div>
          <input type="range" min="-50" max="50" value={brightness} onChange={e=>setBrightness(+e.target.value)}/>
        </div>
        <div className="control-section">
          <label className="section-label">COLOR & TONE</label>
          <div className="segmented"><button className={colorMode==='mono'?'active':''} onClick={()=>setColorMode('mono')}>Monochrome</button><button className={colorMode==='accent'?'active':''} onClick={()=>setColorMode('accent')}>Mint accent</button></div>
          <label className="toggle-row"><span>Invert brightness</span><input type="checkbox" checked={invert} onChange={e=>setInvert(e.target.checked)}/><i/></label>
        </div>
        <button className="render-btn" onClick={renderAscii} disabled={!image || busy}><WandSparkles size={16}/>{busy ? 'Rendering…' : 'Generate ASCII art'}</button>
        <p className="privacy-note"><span>●</span> Your image never leaves this device.</p>
      </aside>

      <section className="preview-panel">
        <div className="preview-head"><div><span className="section-label">OUTPUT CANVAS</span><h2>Your creation</h2></div><div className="preview-actions"><button onClick={copyAscii} disabled={!ascii}><Copy size={14}/> Copy</button><button onClick={downloadText} disabled={!ascii}><Download size={14}/> TXT</button><button onClick={downloadPng} disabled={!ascii}><Download size={14}/> PNG</button></div></div>
        <div className={`canvas-area ${background}`}>
          {ascii ? <pre className={`ascii-output ${colorMode}`}>{ascii}</pre> : <div className="empty-state"><div className="empty-art">A S C I I<br/><span>✳</span> S T U D I O</div><b>Your canvas is waiting</b><p>Upload an image, adjust your settings<br/>and generate your first ASCII portrait.</p><div className="empty-hint">SUPPORTED FORMATS <strong>PNG / JPG / WEBP</strong></div></div>}
        </div>
        <div className="canvas-footer"><span><i/> {rendered ? 'RENDER COMPLETE' : 'READY TO CREATE'}</span><span>{ascii ? `${ascii.split('\n').length} rows · ${width} columns` : 'NO OUTPUT YET'}</span></div>
        {error && <div className="notice">{error}</div>}
        <div className="tip"><Sparkles size={15}/><span><b>Studio tip</b> — High-contrast images with clear subjects produce the sharpest ASCII portraits.</span></div>
      </section>
    </section>
    <section className="how" id="how"><div className="eyebrow">A SIMPLE CREATIVE FLOW</div><h2>Three steps. Endless characters.</h2><div className="steps"><article><span>01</span><b>Bring your image</b><p>Choose a portrait, pet, object or any image from your device.</p></article><article><span>02</span><b>Shape the details</b><p>Experiment with character sets, density, contrast and tone.</p></article><article><span>03</span><b>Take it anywhere</b><p>Copy your creation or export it as a TXT or PNG file.</p></article></div></section>
    <footer><a className="brand" href="#"><span className="brand-mark">A<span>✳</span></span><span>ASCII<span className="brand-muted">STUDIO</span><b> X</b></span></a><span>Made for the love of creative pixels.</span><span>© 2026 ASCII Studio X</span></footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<App />);
