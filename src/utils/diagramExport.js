/**
 * Pure Canvas 2D export — no html-to-image, no CORS issues.
 * Uses inline SVG data URLs for icons (safe for canvas, no CORS).
 */

const PROVIDER_COLORS = { aws:'#ff9900', gcp:'#4285f4', azure:'#0078d4', generic:'#14b8a6' }
const PROVIDER_LABELS = { aws:'AWS', gcp:'GCP', azure:'Azure', generic:'Generic' }
const BG = '#0f1117'
const NODE_W = 160, NODE_H = 90

// Lucide SVG shape descriptors (tag, attrs) — no React, just raw SVG
const ICON_SHAPES = {
  Server: [['rect',{width:'20',height:'8',x:'2',y:'2',rx:'2'}],['rect',{width:'20',height:'8',x:'2',y:'14',rx:'2'}],['line',{x1:'6',x2:'6.01',y1:'6',y2:'6'}],['line',{x1:'6',x2:'6.01',y1:'18',y2:'18'}]],
  Database: [['ellipse',{cx:'12',cy:'5',rx:'9',ry:'3'}],['path',{d:'M3 5V19A9 3 0 0 0 21 19V5'}],['path',{d:'M3 12A9 3 0 0 0 21 12'}]],
  Zap: [['path',{d:'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z'}]],
  Globe: [['circle',{cx:'12',cy:'12',r:'10'}],['path',{d:'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20'}],['path',{d:'M2 12h20'}]],
  Archive: [['rect',{width:'20',height:'5',x:'2',y:'3',rx:'1'}],['path',{d:'M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8'}],['path',{d:'M10 12h4'}]],
  Brain: [['path',{d:'M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z'}],['path',{d:'M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z'}],['path',{d:'M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4'}]],
  Bell: [['path',{d:'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9'}],['path',{d:'M10.3 21a1.94 1.94 0 0 0 3.4 0'}]],
  MessageCircle: [['path',{d:'M7.9 20A9 9 0 1 0 4 16.1L2 22Z'}]],
  MessageSquare: [['path',{d:'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'}]],
  Shield: [['path',{d:'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'}]],
  ShieldCheck: [['path',{d:'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'}],['path',{d:'m9 12 2 2 4-4'}]],
  Network: [['rect',{x:'16',y:'16',width:'6',height:'6',rx:'1'}],['rect',{x:'2',y:'16',width:'6',height:'6',rx:'1'}],['rect',{x:'9',y:'2',width:'6',height:'6',rx:'1'}],['path',{d:'M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3'}],['path',{d:'M12 12V8'}]],
  Users: [['path',{d:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'}],['circle',{cx:'9',cy:'7',r:'4'}],['path',{d:'M22 21v-2a4 4 0 0 0-3-3.87'}],['path',{d:'M16 3.13a4 4 0 0 1 0 7.75'}]],
  User: [['path',{d:'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'}],['circle',{cx:'12',cy:'7',r:'4'}]],
  UserCheck: [['path',{d:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'}],['circle',{cx:'9',cy:'7',r:'4'}],['polyline',{points:'16 11 18 13 22 9'}]],
  Activity: [['path',{d:'M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2'}]],
  FileText: [['path',{d:'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z'}],['path',{d:'M14 2v4a2 2 0 0 0 2 2h4'}],['path',{d:'M10 9H8'}],['path',{d:'M16 13H8'}],['path',{d:'M16 17H8'}]],
  Cloud: [['path',{d:'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z'}]],
  Layers: [['path',{d:'m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z'}],['path',{d:'m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65'}],['path',{d:'m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65'}]],
  Mail: [['rect',{width:'20',height:'16',x:'2',y:'4',rx:'2'}],['path',{d:'m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'}]],
  Search: [['circle',{cx:'11',cy:'11',r:'8'}],['path',{d:'m21 21-4.3-4.3'}]],
  Lock: [['rect',{width:'18',height:'11',x:'3',y:'11',rx:'2',ry:'2'}],['path',{d:'M7 11V7a5 5 0 0 1 10 0v4'}]],
  GitBranch: [['line',{x1:'6',x2:'6',y1:'3',y2:'15'}],['circle',{cx:'18',cy:'6',r:'3'}],['circle',{cx:'6',cy:'18',r:'3'}],['path',{d:'M18 9a9 9 0 0 1-9 9'}]],
  RefreshCw: [['path',{d:'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8'}],['path',{d:'M21 3v5h-5'}],['path',{d:'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16'}],['path',{d:'M8 16H3v5'}]],
  Box: [['path',{d:'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z'}],['path',{d:'m3.3 7 8.7 5 8.7-5'}],['path',{d:'M12 22V12'}]],
  Key: [['path',{d:'m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4'}],['path',{d:'m21 2-9.6 9.6'}],['circle',{cx:'7.5',cy:'15.5',r:'5.5'}]],
  Smartphone: [['rect',{width:'14',height:'20',x:'5',y:'2',rx:'2',ry:'2'}],['path',{d:'M12 18h.01'}]],
  HardDrive: [['line',{x1:'22',x2:'2',y1:'12',y2:'12'}],['path',{d:'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z'}],['line',{x1:'6',x2:'6.01',y1:'16',y2:'16'}],['line',{x1:'10',x2:'10.01',y1:'16',y2:'16'}]],
  FolderOpen: [['path',{d:'m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2'}]],
  Play: [['polygon',{points:'6 3 20 12 6 21 6 3'}]],
  Hash: [['line',{x1:'4',x2:'20',y1:'9',y2:'9'}],['line',{x1:'4',x2:'20',y1:'15',y2:'15'}],['line',{x1:'10',x2:'8',y1:'3',y2:'21'}],['line',{x1:'16',x2:'14',y1:'3',y2:'21'}]],
  Wrench: [['path',{d:'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'}]],
  Crosshair: [['circle',{cx:'12',cy:'12',r:'10'}],['line',{x1:'22',x2:'18',y1:'12',y2:'12'}],['line',{x1:'6',x2:'2',y1:'12',y2:'12'}],['line',{x1:'12',x2:'12',y1:'2',y2:'6'}],['line',{x1:'12',x2:'12',y1:'18',y2:'22'}]],
  Shuffle: [['path',{d:'M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22'}],['path',{d:'m19 15 3 3-3 3'}],['path',{d:'M2 6h1.9c1.5 0 2.9.9 3.6 2.2'}],['path',{d:'M22 6h-5.9c-1.3 0-2.6.7-3.3 1.8l-.5.8'}],['path',{d:'m19 9 3-3-3-3'}]],
  ArrowLeftRight: [['path',{d:'M8 3 4 7l4 4'}],['path',{d:'M4 7h16'}],['path',{d:'m16 21 4-4-4-4'}],['path',{d:'M20 17H4'}]],
  Award: [['circle',{cx:'12',cy:'8',r:'6'}],['path',{d:'M15.477 12.89 17 22l-5-3-5 3 1.523-9.11'}]],
  BookOpen: [['path',{d:'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z'}],['path',{d:'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'}]],
  Eye: [['path',{d:'M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z'}],['circle',{cx:'12',cy:'12',r:'3'}]],
  Link: [['path',{d:'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'}],['path',{d:'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'}]],
  List: [['line',{x1:'8',x2:'21',y1:'6',y2:'6'}],['line',{x1:'8',x2:'21',y1:'12',y2:'12'}],['line',{x1:'8',x2:'21',y1:'18',y2:'18'}],['line',{x1:'3',x2:'3.01',y1:'6',y2:'6'}],['line',{x1:'3',x2:'3.01',y1:'12',y2:'12'}],['line',{x1:'3',x2:'3.01',y1:'18',y2:'18'}]],
  LogIn: [['path',{d:'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4'}],['polyline',{points:'10 17 15 12 10 7'}],['line',{x1:'15',x2:'3',y1:'12',y2:'12'}]],
  Mic: [['path',{d:'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z'}],['path',{d:'M19 10v2a7 7 0 0 1-14 0v-2'}],['line',{x1:'12',x2:'12',y1:'19',y2:'22'}]],
  Save: [['path',{d:'M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z'}],['path',{d:'M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7'}],['path',{d:'M7 3v4a1 1 0 0 0 1 1h7'}]],
  Scissors: [['circle',{cx:'6',cy:'6',r:'3'}],['path',{d:'M8.12 8.12 12 12'}],['path',{d:'M20 4 8.12 15.88'}],['circle',{cx:'6',cy:'18',r:'3'}],['path',{d:'M14.8 14.8 20 20'}]],
  Clock: [['circle',{cx:'12',cy:'12',r:'10'}],['polyline',{points:'12 6 12 12 16 14'}]],
}

function shapesToSvg(shapes, color, size) {
  const s = 1.5, lc='round', lj='round'
  let inner = ''
  for (const [tag, attrs] of shapes) {
    const a = Object.entries(attrs)
      .filter(([k]) => k !== 'key')
      .map(([k,v]) => `${k}="${v}"`)
      .join(' ')
    inner += `<${tag} ${a}/>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${s}" stroke-linecap="${lc}" stroke-linejoin="${lj}">${inner}</svg>`
}

// Cache for preloaded icon images
const iconCache = new Map()

function loadIcon(iconName, color, size) {
  const cacheKey = `${iconName}|${color}|${size}`
  if (iconCache.has(cacheKey)) return Promise.resolve(iconCache.get(cacheKey))
  const shapes = ICON_SHAPES[iconName]
  if (!shapes) return Promise.resolve(null)
  const svg = shapesToSvg(shapes, color, size)
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  return new Promise(resolve => {
    const img = new Image()
    img.onload  = () => { iconCache.set(cacheKey, img); resolve(img) }
    img.onerror = () => resolve(null)
    img.src = url
  })
}

// ── helpers ──────────────────────────────────────────────────────────────────

function getAbsPos(node, byId) {
  if (!node.parentId) return { x: node.position.x, y: node.position.y }
  const p = byId[node.parentId]
  if (!p) return { x: node.position.x, y: node.position.y }
  const pp = getAbsPos(p, byId)
  return { x: pp.x + node.position.x, y: pp.y + node.position.y }
}

function roundRect(ctx, x, y, w, h, r=8) {
  ctx.beginPath()
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r)
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r)
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y)
  ctx.closePath()
}

function arrowHead(ctx, tx, ty, angle, color) {
  ctx.save(); ctx.translate(tx,ty); ctx.rotate(angle)
  ctx.fillStyle = color
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-10,-4.5); ctx.lineTo(-10,4.5)
  ctx.closePath(); ctx.fill(); ctx.restore()
}

function hex2rgb(hex) {
  const n = parseInt(hex.replace('#',''), 16)
  return [(n>>16)&255,(n>>8)&255,n&255]
}

/** Return absolute canvas coords of a specific handle on a node */
function getHandleXY(node, absPos, handleId) {
  const w = node.measured?.width  || node.width  || NODE_W
  const h = node.measured?.height || node.height || NODE_H
  const px = absPos.x, py = absPos.y
  // named handles in CloudNode: h-top, h-bottom, h-left, h-right
  if (handleId === 'h-top')    return { x: px + w/2, y: py }
  if (handleId === 'h-bottom') return { x: px + w/2, y: py + h }
  if (handleId === 'h-left')   return { x: px,       y: py + h/2 }
  if (handleId === 'h-right')  return { x: px + w,   y: py + h/2 }
  // fallback: guess nearest edge from direction
  return { x: px + w/2, y: py + h/2 }
}

/** Fallback: pick the nearest edge of the source toward the target */
function guessHandles(src, tgt, srcPos, tgtPos) {
  const sw = src.measured?.width  || src.width  || NODE_W
  const sh = src.measured?.height || src.height || NODE_H
  const tw = tgt.measured?.width  || tgt.width  || NODE_W
  const th = tgt.measured?.height || tgt.height || NODE_H
  const scx = srcPos.x + sw/2, scy = srcPos.y + sh/2
  const tcx = tgtPos.x + tw/2, tcy = tgtPos.y + th/2
  const dx = tcx - scx, dy = tcy - scy
  let sx, sy, ex, ey
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx >= 0) { sx = srcPos.x + sw; sy = scy; ex = tgtPos.x;      ey = tcy }
    else         { sx = srcPos.x;      sy = scy; ex = tgtPos.x + tw;  ey = tcy }
  } else {
    if (dy >= 0) { sx = scx; sy = srcPos.y + sh; ex = tcx; ey = tgtPos.y }
    else         { sx = scx; sy = srcPos.y;       ex = tcx; ey = tgtPos.y + th }
  }
  return { sx, sy, ex, ey }
}

// ── draw functions ────────────────────────────────────────────────────────────

function drawGrid(ctx, W, H) {
  ctx.fillStyle = BG; ctx.fillRect(0,0,W,H)
  ctx.fillStyle = '#2d3144'
  for (let x=0; x<W; x+=24) for (let y=0; y<H; y+=24) {
    ctx.beginPath(); ctx.arc(x,y,0.8,0,Math.PI*2); ctx.fill()
  }
}

function drawGroup(ctx, node, pos, ox, oy) {
  const x=pos.x+ox, y=pos.y+oy, w=node.measured?.width||node.width||320, h=node.measured?.height||node.height||220
  const color = '#6366f1'

  ctx.save()
  // Background
  roundRect(ctx,x,y,w,h,12)
  ctx.fillStyle = '#0d0f1a'; ctx.fill()
  // Dashed colored border
  ctx.setLineDash([6,4])
  ctx.strokeStyle = color+'70'; ctx.lineWidth=1.5; ctx.stroke()
  ctx.setLineDash([])
  // Header
  ctx.fillStyle = color+'18'
  roundRect(ctx,x+1,y+1,w-2,28,{tl:11,tr:11,bl:0,br:0})
  ctx.beginPath(); ctx.rect(x+1,y+1,w-2,28); ctx.fillStyle=color+'15'; ctx.fill()
  // Dot + label
  ctx.beginPath(); ctx.arc(x+14,y+15,4,0,Math.PI*2)
  ctx.fillStyle=color; ctx.fill()
  ctx.fillStyle='#cbd5e1'; ctx.font='bold 11px sans-serif'
  ctx.textAlign='left'; ctx.textBaseline='middle'
  ctx.fillText((node.data?.label||'').toUpperCase(), x+24, y+15)
  ctx.textBaseline='alphabetic'
  ctx.restore()
}

function drawEdge(ctx, edge, byId, ox, oy) {
  const src = byId[edge.source], tgt = byId[edge.target]
  if (!src || !tgt) return
  const sp = getAbsPos(src, byId), tp = getAbsPos(tgt, byId)

  // Use actual handle positions when available, else guess
  let sx, sy, ex, ey
  const sh = edge.sourceHandle, th = edge.targetHandle
  if (sh && sh !== 'h-center') {
    const p = getHandleXY(src, sp, sh); sx = p.x; sy = p.y
  }
  if (th && th !== 'h-center') {
    const p = getHandleXY(tgt, tp, th); ex = p.x; ey = p.y
  }
  if (sx == null || ex == null) {
    const g = guessHandles(src, tgt, sp, tp)
    if (sx == null) { sx = g.sx; sy = g.sy }
    if (ex == null) { ex = g.ex; ey = g.ey }
  }

  const x1 = sx + ox, y1 = sy + oy
  const x2 = ex + ox, y2 = ey + oy

  // Bezier control points — match React Flow's default bezier edge
  const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1)
  const curvature = 0.25
  let c1x, c1y, c2x, c2y
  // Determine source/target directions from handle id
  const srcDir = sh === 'h-left' ? -1 : sh === 'h-right' ? 1 : sh === 'h-top' ? 0 : sh === 'h-bottom' ? 0 : null
  const srcVert = sh === 'h-top' || sh === 'h-bottom'
  const tgtVert = th === 'h-top' || th === 'h-bottom'
  if (!srcVert && !tgtVert) {
    // horizontal→horizontal (left/right handles)
    const offset = Math.max(dx * curvature * 2, 40)
    const srcSign = sh === 'h-right' ? 1 : sh === 'h-left' ? -1 : (x2 > x1 ? 1 : -1)
    const tgtSign = th === 'h-left' ? -1 : th === 'h-right' ? 1 : (x1 > x2 ? 1 : -1)
    c1x = x1 + srcSign * offset; c1y = y1
    c2x = x2 + tgtSign * offset; c2y = y2
  } else if (srcVert && tgtVert) {
    // vertical→vertical (top/bottom handles)
    const offset = Math.max(dy * curvature * 2, 40)
    const srcSign = sh === 'h-bottom' ? 1 : -1
    const tgtSign = th === 'h-top' ? -1 : 1
    c1x = x1; c1y = y1 + srcSign * offset
    c2x = x2; c2y = y2 + tgtSign * offset
  } else {
    // mixed — simple midpoint bezier
    const mx = (x1 + x2) / 2
    c1x = mx; c1y = y1; c2x = mx; c2y = y2
  }

  const color = edge.style?.stroke || '#6366f1'
  const dashed = edge.style?.strokeDasharray || edge.data?.dashed
  ctx.save()
  ctx.strokeStyle = color; ctx.lineWidth = 2
  ctx.setLineDash(dashed ? [6, 3] : [])
  ctx.beginPath(); ctx.moveTo(x1, y1)
  ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x2, y2); ctx.stroke()
  ctx.setLineDash([])
  // Arrow at target
  const angle = Math.atan2(y2 - c2y, x2 - c2x)
  arrowHead(ctx, x2, y2, angle, color)
  if (edge.label) {
    const mx2 = (x1 + x2) / 2, my2 = (y1 + y2) / 2
    ctx.fillStyle = '#94a3b8'; ctx.font = '10px sans-serif'
    ctx.textAlign = 'center'; ctx.fillText(String(edge.label), mx2, my2 - 6)
  }
  ctx.restore()
}

function drawCloudNode(ctx, node, pos, iconImg, ox, oy) {
  const x=pos.x+ox, y=pos.y+oy
  const w=node.measured?.width||node.width||NODE_W, h=node.measured?.height||node.height||NODE_H
  const color=PROVIDER_COLORS[node.data?.provider]||'#6b7280'
  const label=node.data?.label||''
  const service=node.data?.service||''
  const prov=PROVIDER_LABELS[node.data?.provider]||''
  const [r,g,b]=hex2rgb(color)

  ctx.save()
  // Shadow
  ctx.shadowColor='rgba(0,0,0,0.55)'; ctx.shadowBlur=10; ctx.shadowOffsetY=3
  roundRect(ctx,x,y,w,h,10); ctx.fillStyle='#1a1d2e'; ctx.fill()
  ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0
  // Border
  roundRect(ctx,x,y,w,h,10); ctx.strokeStyle=color+'55'; ctx.lineWidth=1.5; ctx.stroke()
  // Top bar
  ctx.fillStyle=color; ctx.fillRect(x,y,w,3)
  // Header bg
  ctx.fillStyle=`rgba(${r},${g},${b},0.09)`; ctx.fillRect(x,y+3,w,23)
  // Provider label
  ctx.fillStyle=color; ctx.font='bold 8px sans-serif'
  ctx.textAlign='left'; ctx.textBaseline='middle'
  ctx.fillText(prov,x+8,y+15)
  // Service label right
  ctx.fillStyle='#64748b'; ctx.font='8px sans-serif'
  ctx.textAlign='right'; ctx.fillText(service,x+w-8,y+15)
  // Divider
  ctx.strokeStyle=color+'25'; ctx.lineWidth=1
  ctx.beginPath(); ctx.moveTo(x,y+26); ctx.lineTo(x+w,y+26); ctx.stroke()
  // Icon box
  const iS=34, iX=x+10, iY=y+33
  roundRect(ctx,iX,iY,iS,iS,8)
  ctx.fillStyle=`rgba(${r},${g},${b},0.18)`; ctx.fill()
  ctx.strokeStyle=`rgba(${r},${g},${b},0.3)`; ctx.lineWidth=1; ctx.stroke()
  // Icon image
  if (iconImg) {
    const pad=5
    ctx.drawImage(iconImg, iX+pad, iY+pad, iS-pad*2, iS-pad*2)
  } else {
    ctx.fillStyle=color+'cc'; ctx.font=`bold 13px sans-serif`
    ctx.textAlign='center'; ctx.textBaseline='middle'
    ctx.fillText((service||'?').slice(0,2).toUpperCase(), iX+iS/2, iY+iS/2)
    ctx.textBaseline='alphabetic'
  }
  // Node label (wrapping)
  ctx.fillStyle='#dde3ef'; ctx.font='bold 11px sans-serif'
  ctx.textAlign='left'; ctx.textBaseline='alphabetic'
  const lx=iX+iS+8, maxW=w-(iS+22)
  const words=label.split(' '); let line='', ly=y+46
  for (const word of words) {
    const t=line?line+' '+word:word
    if (ctx.measureText(t).width>maxW&&line){ctx.fillText(line,lx,ly);line=word;ly+=14}
    else line=t
    if (ly>y+h-6) break
  }
  if (line) ctx.fillText(line,lx,ly)
  ctx.restore()
}

// ── main export ───────────────────────────────────────────────────────────────

export async function exportDiagramCanvas(nodes, edges, format='png') {
  if (!nodes.length) return

  const byId = {}; nodes.forEach(n => { byId[n.id]=n })
  const absPos = {}; nodes.forEach(n => { absPos[n.id]=getAbsPos(n,byId) })

  // Preload all icons needed
  const iconImgs = {}
  await Promise.all(
    nodes.filter(n=>n.type!=='groupNode').map(async n => {
      const iconName = n.data?.iconName
      const color = PROVIDER_COLORS[n.data?.provider]||'#6b7280'
      if (iconName) iconImgs[n.id] = await loadIcon(iconName, color, 48)
    })
  )

  // Bounds
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity
  nodes.forEach(n => {
    const p=absPos[n.id]
    const w=n.measured?.width||n.width||(n.type==='groupNode'?320:NODE_W)
    const h=n.measured?.height||n.height||(n.type==='groupNode'?220:NODE_H)
    x0=Math.min(x0,p.x); y0=Math.min(y0,p.y)
    x1=Math.max(x1,p.x+w); y1=Math.max(y1,p.y+h)
  })
  const PAD=60, DPR=2, W=x1-x0+PAD*2, H=y1-y0+PAD*2
  const ox=-x0+PAD, oy=-y0+PAD

  const canvas=document.createElement('canvas')
  canvas.width=W*DPR; canvas.height=H*DPR
  const ctx=canvas.getContext('2d'); ctx.scale(DPR,DPR)

  drawGrid(ctx,W,H)
  nodes.filter(n=>n.type==='groupNode').forEach(n=>drawGroup(ctx,n,absPos[n.id],ox,oy))
  edges.forEach(e=>drawEdge(ctx,e,byId,ox,oy))
  nodes.filter(n=>n.type!=='groupNode').forEach(n=>drawCloudNode(ctx,n,absPos[n.id],iconImgs[n.id]||null,ox,oy))

  const mime=format==='jpg'?'image/jpeg':'image/png'
  const url=canvas.toDataURL(mime,format==='jpg'?0.92:undefined)
  const a=document.createElement('a'); a.href=url; a.download=`cloud-diagram.${format}`
  document.body.appendChild(a); a.click(); document.body.removeChild(a)
}
