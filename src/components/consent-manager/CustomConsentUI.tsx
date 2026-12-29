import React, { useEffect, useRef } from 'react';
import { Banner, Preferences, RecallButton } from '@cookieyes/react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';

/* ── Canvas fire effect ── */
function FireCanvas({ width = 200, height = 60 }: { width?: number; height?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const W = width, H = height;
    canvas.width = W; canvas.height = H;

    // Heat palette: black → deep red → red → orange → yellow → white
    const palette: [number, number, number][] = [];
    for (let i = 0; i < 256; i++) {
      if (i < 64)       palette.push([i * 3, 0, 0]);
      else if (i < 128) palette.push([192 + (i - 64), (i - 64) * 2, 0]);
      else if (i < 192) palette.push([255, 128 + (i - 128) * 2, (i - 128)]);
      else              palette.push([255, 255, 128 + (i - 192) * 2]);
    }

    const buf = new Uint8Array(W * H);
    let raf: number;

    const tick = () => {
      // Seed bottom two rows
      for (let x = 0; x < W; x++) {
        buf[(H - 1) * W + x] = Math.random() > 0.3 ? 200 + Math.random() * 55 : 0;
        buf[(H - 2) * W + x] = Math.random() > 0.2 ? 180 + Math.random() * 75 : 0;
      }
      // Propagate upwards
      for (let y = 0; y < H - 2; y++) {
        for (let x = 0; x < W; x++) {
          const sum =
            buf[(y + 1) * W + ((x - 1 + W) % W)] +
            buf[(y + 1) * W + x] +
            buf[(y + 1) * W + ((x + 1) % W)] +
            buf[(y + 2) * W + x];
          buf[y * W + x] = Math.max(0, (sum >> 2) - 1);
        }
      }
      // Draw
      const img = ctx.createImageData(W, H);
      for (let i = 0; i < W * H; i++) {
        const [r, g, b] = palette[buf[i]];
        img.data[i * 4]     = r;
        img.data[i * 4 + 1] = g;
        img.data[i * 4 + 2] = b;
        img.data[i * 4 + 3] = buf[i] > 5 ? 255 : 0;
      }
      ctx.putImageData(img, 0, 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [width, height]);

  return <canvas ref={canvasRef} style={{ display: 'block', width, height, imageRendering: 'pixelated' }} />;
}

const neon = '#00ff9f';
const pink = '#ff2d78';
const cyan = '#00eaff';
const purple = '#b44fff';
const bg = '#080808';
const panel = '#0a0a0a';
const font = "'Courier New', 'Courier', monospace";
const glow = `0 0 12px ${neon}, 0 0 40px ${neon}55, 0 0 80px ${neon}22`;
const pinkGlow = `0 0 12px ${pink}, 0 0 40px ${pink}55`;
const cyanGlow = `0 0 12px ${cyan}, 0 0 40px ${cyan}55`;

const btn: React.CSSProperties = {
  fontFamily: font,
  fontSize: '0.95rem',
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  padding: '0.75rem 1.6rem',
  cursor: 'pointer',
  borderRadius: 0,
  fontWeight: 'bold',
};

/* Inject global keyframes once */
function GlobalStyles() {
  useEffect(() => {
    const id = 'cy-custom-styles';
    if (document.getElementById(id)) return;
    const el = document.createElement('style');
    el.id = id;
    el.textContent = `
      @keyframes cy-slide-up    { from { transform: translateY(110%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      @keyframes cy-fade-scale  { from { opacity: 0; transform: scale(0.93); } to { opacity: 1; transform: scale(1); } }
      @keyframes cy-flicker     { 0%,18%,20%,22%,60%,62%,100% { opacity:1; } 19%,21%,61% { opacity:0.15; } }
      @keyframes cy-spin        { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes cy-spin-rev    { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
      @keyframes cy-pulse-glow  { 0%,100% { box-shadow: 0 -8px 60px ${neon}22, 0 -2px 0 ${neon}; } 50% { box-shadow: 0 -16px 100px ${neon}55, 0 -2px 0 ${neon}, 0 0 80px ${neon}22; } }
      @keyframes cy-shimmer     { 0% { background-position: -400px 0; } 100% { background-position: 400px 0; } }
      @keyframes cy-float       { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }

      @keyframes cy-slash-1     { 0% { left: -20%; opacity: 0; } 10% { opacity: 0.7; } 90% { opacity: 0.7; } 100% { left: 120%; opacity: 0; } }
      @keyframes cy-slash-2     { 0% { left: -20%; opacity: 0; } 10% { opacity: 0.4; } 90% { opacity: 0.4; } 100% { left: 120%; opacity: 0; } }
      @keyframes cy-slash-3     { 0% { left: -20%; opacity: 0; } 10% { opacity: 0.9; } 90% { opacity: 0.9; } 100% { left: 120%; opacity: 0; } }
      @keyframes cy-scan-modal  { 0% { top: 0%; } 100% { top: 100%; } }
      @keyframes cy-row-in      { from { opacity:0; transform: translateX(-16px); } to { opacity:1; transform: translateX(0); } }
      @keyframes cy-dot-pulse   { 0%,100% { opacity:0.06; } 50% { opacity:0.14; } }
      @keyframes cy-corner-spark { 0%,100% { opacity:0.7; width:20px; height:20px; } 50% { opacity:1; width:28px; height:28px; box-shadow: 0 0 12px ${neon}; } }
      @keyframes cy-side-flow   { 0% { background-position: 0 0; } 100% { background-position: 0 -200px; } }

      @keyframes cy-glitch-h    { 0%,90%,100% { clip-path: none; transform: none; } 91% { clip-path: polygon(0 20%,100% 20%,100% 25%,0 25%); transform: translateX(-4px); } 93% { clip-path: polygon(0 60%,100% 60%,100% 65%,0 65%); transform: translateX(4px); } 95% { clip-path: polygon(0 40%,100% 40%,100% 43%,0 43%); transform: translateX(-2px); } 97% { clip-path: none; transform: none; } }
      @keyframes cy-border-rgb  { 0% { border-top-color: ${neon}; } 33% { border-top-color: ${pink}; } 66% { border-top-color: ${cyan}; } 100% { border-top-color: ${neon}; } }
      @keyframes cy-noise       { 0%,100% { opacity: 0.03; } 25% { opacity: 0.06; } 50% { opacity: 0.02; } 75% { opacity: 0.05; } }

      .cy-banner  { animation: cy-slide-up 0.5s cubic-bezier(0.22,1,0.36,1) both, cy-pulse-glow 3s ease-in-out 0.6s infinite, cy-border-rgb 2s linear infinite; }
      .cy-modal   { animation: cy-fade-scale 0.4s cubic-bezier(0.22,1,0.36,1) both; }
      .cy-flicker { animation: cy-flicker 4s linear infinite; }
      .cy-orb-1   { animation: cy-orb-1 7s ease-in-out infinite; }
      .cy-orb-2   { animation: cy-orb-2 9s ease-in-out infinite; }
      .cy-ring-1  { animation: cy-spin 12s linear infinite; }
      .cy-ring-2  { animation: cy-spin-rev 8s linear infinite; }
      .cy-float   { animation: cy-float 3s ease-in-out infinite; }
      .cy-glitch  { animation: cy-glitch-h 6s steps(1) infinite; }
      .cy-slash-1 { animation: cy-slash-1 2.4s linear infinite; }
      .cy-slash-2 { animation: cy-slash-2 3.1s linear infinite 0.8s; }
      .cy-slash-3 { animation: cy-slash-3 1.8s linear infinite 1.4s; }
      .cy-noise        { animation: cy-noise 0.15s steps(1) infinite; }
      .cy-scan-modal   { animation: cy-scan-modal 4s linear infinite; }
      .cy-dot-pulse    { animation: cy-dot-pulse 3s ease-in-out infinite; }
      .cy-corner-spark { animation: cy-corner-spark 2s ease-in-out infinite; }
      .cy-side-flow    { animation: cy-side-flow 3s linear infinite; }

      @keyframes cy-flame-a { 0%,100%{height:18px;opacity:1;transform:translateX(0) scaleX(1)} 25%{height:28px;opacity:0.9;transform:translateX(-2px) scaleX(0.85)} 50%{height:14px;opacity:0.7;transform:translateX(1px) scaleX(1.1)} 75%{height:24px;opacity:1;transform:translateX(-1px) scaleX(0.9)} }
      @keyframes cy-flame-b { 0%,100%{height:22px;opacity:0.8;transform:translateX(0)} 33%{height:32px;opacity:1;transform:translateX(2px)} 66%{height:16px;opacity:0.6;transform:translateX(-2px)} }
      @keyframes cy-flame-c { 0%,100%{height:12px;opacity:0.6;transform:scaleX(1)} 50%{height:20px;opacity:1;transform:scaleX(1.2)} }
      @keyframes cy-flame-d { 0%,100%{height:26px;opacity:1;transform:translateX(0)} 40%{height:16px;opacity:0.7;transform:translateX(3px)} 70%{height:30px;opacity:0.9;transform:translateX(-1px)} }
      @keyframes cy-flame-e { 0%,100%{height:10px;opacity:0.5} 50%{height:22px;opacity:1} }
      .cy-fa { animation: cy-flame-a 0.55s ease-in-out infinite; }
      .cy-fb { animation: cy-flame-b 0.75s ease-in-out infinite 0.1s; }
      .cy-fc { animation: cy-flame-c 0.45s ease-in-out infinite 0.2s; }
      .cy-fd { animation: cy-flame-d 0.65s ease-in-out infinite 0.05s; }
      .cy-fe { animation: cy-flame-e 0.35s ease-in-out infinite 0.15s; }

      @keyframes cy-orb-fade-1  { 0%,100%{opacity:0.15;transform:translate(0,0) scale(1)} 25%{opacity:0.55;transform:translate(40px,-20px) scale(1.25)} 50%{opacity:0.1;transform:translate(-10px,30px) scale(0.85)} 75%{opacity:0.45;transform:translate(20px,10px) scale(1.1)} }
      @keyframes cy-orb-fade-2  { 0%,100%{opacity:0.2;transform:translate(0,0) scale(1)} 30%{opacity:0.05;transform:translate(-30px,20px) scale(0.8)} 60%{opacity:0.5;transform:translate(20px,-30px) scale(1.3)} 80%{opacity:0.15;transform:translate(-10px,10px) scale(0.95)} }
      @keyframes cy-orb-fade-3  { 0%,100%{opacity:0.08} 40%{opacity:0.4} 70%{opacity:0.05} }

      @keyframes cy-ring-pulse-1 { 0%,100%{opacity:0.15;stroke-width:1} 40%{opacity:0.5;stroke-width:2} 70%{opacity:0.05} }
      @keyframes cy-ring-pulse-2 { 0%,100%{opacity:0.1} 30%{opacity:0.04} 60%{opacity:0.45;stroke-width:2} }

      @keyframes cy-stripe-pulse { 0%,100%{opacity:0.5} 33%{opacity:0.9} 66%{opacity:0.2} }
      @keyframes cy-banner-stripe-rgb { 0%{background:linear-gradient(to bottom,${pink},${neon},${cyan})} 33%{background:linear-gradient(to bottom,${cyan},${pink},${purple})} 66%{background:linear-gradient(to bottom,${purple},${cyan},${neon})} 100%{background:linear-gradient(to bottom,${pink},${neon},${cyan})} }

      .cy-orb-1 { animation: cy-orb-fade-1 7s ease-in-out infinite; }
      .cy-orb-2 { animation: cy-orb-fade-2 9s ease-in-out infinite; }
      .cy-orb-3 { animation: cy-orb-fade-3 5s ease-in-out infinite; }
      .cy-ring-1 { animation: cy-spin 12s linear infinite; }
      .cy-ring-2 { animation: cy-spin-rev 8s linear infinite; }
      .cy-ring-1 circle { animation: cy-ring-pulse-1 4s ease-in-out infinite; }
      .cy-ring-2 circle { animation: cy-ring-pulse-2 6s ease-in-out infinite 1s; }
      .cy-stripe-pulse { animation: cy-stripe-pulse 3s ease-in-out infinite; }
      .cy-banner-stripe { animation: cy-banner-stripe-rgb 4s linear infinite; }

      .cy-row { animation: cy-row-in 0.4s ease both; }
      .cy-row:nth-child(1) { animation-delay: 0.05s; }
      .cy-row:nth-child(2) { animation-delay: 0.12s; }
      .cy-row:nth-child(3) { animation-delay: 0.19s; }
      .cy-row:nth-child(4) { animation-delay: 0.26s; }
      .cy-row:nth-child(5) { animation-delay: 0.33s; }

      .cy-title-shimmer {
        background: linear-gradient(90deg, #ffffff 0%, #ffffff 40%, ${neon} 50%, #ffffff 60%, #ffffff 100%);
        background-size: 800px 100%;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        animation: cy-shimmer 3s linear infinite;
      }

      .cy-btn-accept  { transition: all 0.15s; }
      .cy-btn-accept:hover  { filter: brightness(1.3); transform: translateY(-3px) scale(1.03); box-shadow: 0 6px 40px ${neon}99 !important; }
      .cy-btn-accept:active { transform: translateY(0) scale(1); }

      .cy-btn-reject  { transition: all 0.15s; }
      .cy-btn-reject:hover  { filter: brightness(1.3); transform: translateY(-3px) scale(1.03); }
      .cy-btn-reject:active { transform: translateY(0); }

      .cy-btn-manage  { transition: all 0.15s; }
      .cy-btn-manage:hover  { border-color: #777 !important; color: #aaa !important; transform: translateY(-1px); }

      .cy-btn-save    { transition: all 0.15s; }
      .cy-btn-save:hover    { filter: brightness(1.3); transform: translateY(-3px); box-shadow: 0 6px 40px ${neon}99 !important; }

      .cy-toggle { transition: all 0.2s; }
      .cy-toggle:hover:not(:disabled) { filter: brightness(1.2); transform: scale(1.05); }

      .cy-row { transition: background 0.15s, padding-left 0.15s; }
      .cy-row:hover { background: rgba(0,255,159,0.04); padding-left: 6px; }

      .cy-recall { transition: all 0.2s; animation: cy-float 3s ease-in-out infinite; }
      .cy-recall:hover { transform: translateY(-4px) scale(1.08) !important; box-shadow: 0 0 30px ${cyan}, 0 0 60px ${cyan}66 !important; }
    `;
    document.head.appendChild(el);
    return () => { document.head.removeChild(el); };
  }, []);
  return null;
}

/* Spinning ring SVG — now Framer */
function SpinRing({ size, color, duration, reverse = false }: { size: number; color: string; duration: string; reverse?: boolean }) {
  return (
    <motion.svg
      width={size} height={size}
      style={{ position: 'absolute', top: '50%', left: '50%', marginTop: -size / 2, marginLeft: -size / 2, pointerEvents: 'none' }}
      viewBox={`0 0 ${size} ${size}`}
      animate={{ rotate: reverse ? -360 : 360 }}
      transition={{ duration: parseFloat(duration), repeat: Infinity, ease: 'linear' }}
    >
      <motion.circle
        cx={size / 2} cy={size / 2} r={size / 2 - 2}
        fill="none" stroke={color} strokeWidth="1"
        strokeDasharray="40 20"
        animate={{ opacity: [0.1, 0.5, 0.05, 0.4, 0.1] }}
        transition={{ duration: parseFloat(duration) * 0.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.svg>
  );
}

/* Glowing orb — Framer drifting */
function Orb({ size, color, xRange, yRange, dur }: { size: number; color: string; xRange: number[]; yRange: number[]; dur: number }) {
  return (
    <motion.div
      style={{
        position: 'absolute', width: size, height: size, borderRadius: '50%',
        background: `radial-gradient(circle, ${color}44 0%, ${color}00 70%)`,
        pointerEvents: 'none', top: '50%', left: '50%',
        marginTop: -size / 2, marginLeft: -size / 2,
      }}
      animate={{ x: xRange, y: yRange, opacity: [0.1, 0.5, 0.08, 0.4, 0.1], scale: [1, 1.2, 0.85, 1.1, 1] }}
      transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

const bannerBtnBase: React.CSSProperties = { ...btn, fontSize: '0.82rem', padding: '0.45rem 1.1rem', whiteSpace: 'nowrap', letterSpacing: '0.06em', flex: 1 };

export function CustomBanner() {
  return (
    <>
      <GlobalStyles />
      <Banner.Root
        style={{
          position: 'fixed', bottom: '1.5rem', left: '1.5rem',
          width: 560, maxWidth: 'calc(100vw - 3rem)',
          background: bg, fontFamily: font, zIndex: 9999,
          overflow: 'hidden',
        }}
      >
        {/* Framer slide-up + spring */}
        <motion.div
          initial={{ y: 60, x: -40, opacity: 0 }}
          animate={{ y: 0, x: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          style={{ padding: '1.4rem 2.5rem', display: 'flex', flexDirection: 'column', gap: '0.9rem', position: 'relative' }}
        >
          {/* Animated border top */}
          <motion.div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3 }}
            animate={{ background: [`linear-gradient(90deg,${neon},${cyan})`, `linear-gradient(90deg,${pink},${purple})`, `linear-gradient(90deg,${cyan},${neon})`] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          />

          {/* Noise + scanlines */}
          <div className="cy-noise" style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: '120px 120px', opacity: 0.04 }} />
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.12) 2px, rgba(0,0,0,0.12) 4px)' }} />

          {/* Diagonal slashes */}
          {[{ cls:'cy-slash-1', w:3, color:`${neon}cc` }, { cls:'cy-slash-2', w:1, color:`${pink}99` }, { cls:'cy-slash-3', w:2, color:`${cyan}bb` }].map((s,i) => (
            <div key={i} className={s.cls} style={{ position:'absolute', top:'-200%', width:s.w, height:'500%', background:`linear-gradient(to bottom, transparent, ${s.color}, transparent)`, transform:'rotate(25deg)', pointerEvents:'none', zIndex:2 }} />
          ))}

          {/* Orbs */}
          <Orb size={180} color={neon} xRange={[0,40,-20,10,0]} yRange={[0,-20,30,-10,0]} dur={7} />
          <Orb size={120} color={cyan} xRange={[0,-30,20,-10,0]} yRange={[0,20,-30,10,0]} dur={9} />
          <Orb size={100} color={pink} xRange={[0,20,-40,15,0]} yRange={[0,-30,10,-20,0]} dur={6} />

          {/* Left stripe */}
          <motion.div style={{ position:'absolute', left:0, top:0, bottom:0, width:4 }}
            animate={{ background: [`linear-gradient(to bottom,${pink},${neon},${cyan})`, `linear-gradient(to bottom,${cyan},${pink},${purple})`, `linear-gradient(to bottom,${purple},${cyan},${neon})`], opacity:[0.5,0.9,0.2,0.9,0.5] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          />

          {/* Text row */}
          <div style={{ width: '100%', position: 'relative', zIndex: 2 }}>
            <motion.span
              className="cy-flicker"
              style={{ display:'block', color:neon, fontSize:'0.65rem', letterSpacing:'0.45em', marginBottom:'0.5rem' }}
              animate={{ opacity:[1,0.15,1,0.4,1] }}
              transition={{ duration:4, repeat:Infinity }}
            >
              ██ SYSTEM ALERT ██
            </motion.span>
            <Banner.Title className="cy-title-shimmer cy-glitch" style={{ display:'block', fontSize:'1.25rem', letterSpacing:'0.07em', textTransform:'uppercase', fontWeight:'bold', marginBottom:'0.45rem' }} />
            <Banner.Description style={{ display:'-webkit-box', color:'#d0d0d0', fontSize:'0.88rem', lineHeight:1.6, overflow:'hidden', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }} />
          </div>

          {/* Button row */}
          <Banner.Actions style={{ display:'flex', gap:'0.75rem', position:'relative', zIndex:2, width:'100%' }}>
            {[
              { Component: Banner.OpenPreferences, label:'[ MANAGE ]',    bg:'transparent', border:'1px solid #444',       color:'#999',  shadow:'none' },
              { Component: Banner.RejectAll,       label:'[ REJECT ]',    bg:'transparent', border:`2px solid ${pink}`,    color:pink,    shadow:pinkGlow },
              { Component: Banner.AcceptAll,       label:'[ ACCEPT ALL ]',bg:neon,          border:`2px solid ${neon}`,    color:'#000',  shadow:glow },
            ].map(({ Component, label, bg: b, border, color, shadow }, i) => (
              <motion.div key={i} style={{ flex:1 }}
                whileHover={{ scale:1.05, y:-3 }}
                whileTap={{ scale:0.96 }}
                transition={{ type:'spring', stiffness:400, damping:18 }}
              >
                <Component style={{ ...bannerBtnBase, background:b, border, color, boxShadow:shadow, width:'100%', display:'block', textAlign:'center' }}>
                  {label}
                </Component>
              </motion.div>
            ))}
          </Banner.Actions>
        </motion.div>
      </Banner.Root>
    </>
  );
}

export function CustomPreferences() {
  return (
    <Preferences.Root style={{
      position: 'fixed', inset: 0, zIndex: 10000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: font,
    }}>
      {/* Backdrop fade */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.94)', zIndex: 0 }}
      />

      {/* Spinning rings */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 1 }}>
        <SpinRing size={700} color={neon} duration="20s" />
        <SpinRing size={560} color={cyan} duration="14s" reverse />
        <SpinRing size={420} color={purple} duration="10s" />
        <SpinRing size={280} color={pink} duration="6s" reverse />
        <Orb size={500} color={neon} xRange={[0,60,-30,20,0]}  yRange={[0,-40,50,-20,0]} dur={8} />
        <Orb size={350} color={pink} xRange={[0,-40,30,-15,0]} yRange={[0,30,-50,20,0]}  dur={11} />
        <Orb size={250} color={cyan} xRange={[0,30,-20,10,0]}  yRange={[0,-20,40,-10,0]} dur={7} />
        <Orb size={200} color={purple} xRange={[0,-20,40,-10,0]} yRange={[0,40,-20,10,0]} dur={9} />
      </div>

      {/* Modal — spring entrance */}
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        style={{
          background: panel,
          border: `2px solid ${neon}`,
          boxShadow: `${glow}, inset 0 0 80px ${neon}08`,
          width: '100%', maxWidth: 680,
          maxHeight: '88vh', overflowY: 'auto',
          padding: '2.5rem 3rem',
          position: 'relative', zIndex: 2,
          backgroundImage: `radial-gradient(circle, ${neon}0a 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
        }}
      >
        {/* Animated dot grid overlay */}
        <div className="cy-dot-pulse" style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0,
          backgroundImage: `radial-gradient(circle, ${neon}22 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
        }} />

        {/* Flowing left side stripe */}
        <div className="cy-side-flow" style={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, pointerEvents: 'none', zIndex: 1,
          background: `repeating-linear-gradient(to bottom, ${neon}88 0px, ${cyan}44 20px, ${purple}44 40px, transparent 60px, transparent 80px)`,
          backgroundSize: '100% 200px',
        }} />

        {/* Flowing right side stripe */}
        <div style={{
          position: 'absolute', right: 0, top: 0, bottom: 0, width: 3, pointerEvents: 'none', zIndex: 1,
          background: `repeating-linear-gradient(to bottom, ${pink}88 0px, ${purple}44 20px, ${cyan}44 40px, transparent 60px, transparent 80px)`,
          backgroundSize: '100% 200px',
          animation: 'cy-side-flow 2s linear infinite reverse',
        }} />

        {/* Corner decorations — animated */}
        {(['tl','tr','bl','br'] as const).map(p => {
          const s: React.CSSProperties = { position:'absolute', width:20, height:20, borderColor: neon, borderStyle:'solid', borderWidth:0 };
          if (p==='tl') { s.top=-1;s.left=-1;s.borderTopWidth=2;s.borderLeftWidth=2; }
          if (p==='tr') { s.top=-1;s.right=-1;s.borderTopWidth=2;s.borderRightWidth=2; }
          if (p==='bl') { s.bottom=-1;s.left=-1;s.borderBottomWidth=2;s.borderLeftWidth=2; }
          if (p==='br') { s.bottom=-1;s.right=-1;s.borderBottomWidth=2;s.borderRightWidth=2; }
          return <span key={p} className="cy-corner-spark" style={s} />;
        })}

        {/* Scanline sweeping through modal */}
        <div className="cy-scan-modal" style={{
          position: 'absolute', left: 0, right: 0, height: 2, zIndex: 3, pointerEvents: 'none',
          background: `linear-gradient(to right, transparent, ${neon}66, transparent)`,
        }} />

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', position: 'relative', zIndex: 2 }}>
          <div>
            <span className="cy-flicker" style={{ display:'block', color:neon, fontSize:'0.62rem', letterSpacing:'0.45em', marginBottom:'0.5rem' }}>
              ██ CONSENT PROTOCOL v2.0
            </span>
            <Preferences.Title className="cy-title-shimmer" style={{
              display: 'block', fontSize: '1.4rem',
              letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: '0.4rem',
            }} />
            <Preferences.Description style={{ display: 'block', color: '#bbb', fontSize: '0.9rem', lineHeight: 1.65 }} />
          </div>
          <Preferences.Close className="cy-btn-manage" style={{ ...btn, padding: '0.4rem 1rem', background: 'transparent', border: '1px solid #333', color: '#777', fontSize: '1.1rem', alignSelf: 'flex-start' }}>
            ✕
          </Preferences.Close>
        </div>

        {/* Gradient rule */}
        <div style={{ height: 1, background: `linear-gradient(to right, ${neon}00, ${neon}88, ${cyan}88, ${neon}00)`, marginBottom: '0.5rem' }} />

        {/* Categories */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <Preferences.Categories>
            {(category) => (
              <Preferences.Category category={category}>
                {({ label, description, checked, disabled, toggle }) => (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    whileHover={{ backgroundColor: `${neon}06`, paddingLeft: '0.75rem' }}
                    style={{
                      borderBottom: '1px solid #181818',
                      padding: '1.3rem 0.5rem',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                        <motion.span
                          animate={{ background: checked ? neon : '#333', boxShadow: checked ? glow : 'none' }}
                          transition={{ duration: 0.3 }}
                          style={{ display: 'inline-block', width: 8, height: 8, flexShrink: 0 }}
                        />
                        <motion.span
                          animate={{ color: checked ? '#ffffff' : '#aaa', textShadow: checked ? `0 0 14px ${neon}` : 'none' }}
                          transition={{ duration: 0.3 }}
                          style={{ fontSize: '1rem', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 'bold' }}
                        >
                          {label}
                        </motion.span>
                      </div>
                      <div style={{ color: '#888', fontSize: '0.9rem', lineHeight: 1.7, paddingLeft: '1.4rem', marginTop: '0.2rem' }}>
                        {description}
                      </div>
                    </div>

                    {/* Spring toggle */}
                    <motion.button
                      onClick={() => !disabled && toggle(!checked)}
                      disabled={disabled}
                      aria-checked={checked}
                      role="switch"
                      whileTap={{ scale: 0.9 }}
                      whileHover={disabled ? {} : { scale: 1.08 }}
                      animate={{ background: checked ? neon : '#141414', borderColor: checked ? neon : '#2a2a2a', boxShadow: checked ? glow : 'none' }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      style={{ flexShrink: 0, width: 68, height: 34, border: '2px solid', borderRadius: 0, cursor: disabled ? 'not-allowed' : 'pointer', position: 'relative', padding: 0 }}
                    >
                      <motion.span
                        animate={{ left: checked ? 36 : 5, background: checked ? '#000' : '#383838' }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        style={{ position: 'absolute', top: 5, width: 20, height: 20, display: 'block' }}
                      />
                    </motion.button>
                  </motion.div>
                )}
              </Preferences.Category>
            )}
          </Preferences.Categories>
        </div>

        {/* Footer action bar */}
        <div style={{ marginTop: '2rem', position: 'relative', zIndex: 2 }}>
          <div style={{ height: 1, background: `linear-gradient(to right, ${neon}00, ${neon}66, ${cyan}66, ${neon}00)`, marginBottom: '1.5rem' }} />

          {/* GDPR tags */}
          <div style={{ color: '#2a2a2a', fontSize: '0.65rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
            <span style={{ color: neon, opacity: 0.4 }}>■</span> GDPR &nbsp;
            <span style={{ color: cyan, opacity: 0.4 }}>■</span> ENCRYPTED &nbsp;
            <span style={{ color: purple, opacity: 0.4 }}>■</span> SECURE
          </div>

          {/* Branding */}
          <div style={{ marginBottom: '1rem', display: 'inline-block' }}>
            <Preferences.Branding style={{
              display: 'block',
              padding: '0.45rem 1.1rem',
              textDecoration: 'none',
              fontSize: '0.75rem',
              color: '#888',
              textAlign: 'center',
            }}>
              Powered by CookieYes
            </Preferences.Branding>
          </div>

          {/* 4-button action bar */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            {[
              { Component: Preferences.AcceptAll, label: 'Accept All',   bg: neon,          border: `2px solid ${neon}`,  color: '#000', shadow: glow },
              { Component: Preferences.RejectAll, label: 'Reject All',   bg: 'transparent', border: `2px solid ${pink}`,  color: pink,   shadow: pinkGlow },
              { Component: Preferences.Save,      label: 'Save Choices', bg: 'transparent', border: `2px solid ${cyan}`,  color: cyan,   shadow: cyanGlow },
            ].map(({ Component, label, bg: b, border, color, shadow }, i) => (
              <motion.div key={i}
                whileHover={{ scale: 1.05, y: -3, boxShadow: shadow }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              >
                <Component style={{ ...btn, background: b, border, color, boxShadow: shadow, fontSize: '0.85rem', padding: '0.75rem 0.5rem', textAlign: 'center', width: '100%', display: 'block' }}>
                  {label}
                </Component>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </Preferences.Root>
  );
}

export function CustomRecallButton() {
  return (
    <motion.div
      style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9998 }}
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={{ scale: 1.12, boxShadow: `0 0 30px ${cyan}, 0 0 60px ${cyan}66` }}
      whileTap={{ scale: 0.92 }}
    >
      <RecallButton style={{
        background: bg,
        border: `2px solid ${cyan}`,
        boxShadow: cyanGlow,
        color: cyan,
        fontFamily: font,
        fontSize: '0.78rem',
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        fontWeight: 'bold',
        padding: '0.65rem 1.2rem',
        cursor: 'pointer',
        textShadow: `0 0 8px ${cyan}`,
        display: 'block',
      }} />
    </motion.div>
  );
}
