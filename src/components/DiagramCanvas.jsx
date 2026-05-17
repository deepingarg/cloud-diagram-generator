import React, { useCallback, useEffect, useState, useRef } from 'react'
import {
  ReactFlow, Background, Controls, MiniMap, BackgroundVariant,
  useNodesState, useEdgesState, addEdge, Panel, reconnectEdge,
  useReactFlow,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { exportDiagramCanvas } from '../utils/diagramExport.js'
import { nodeTypes } from './nodes/index.js'
import { parseDSL } from '../services/dslParser.js'
import { computeLayout } from '../utils/elkLayout.js'
import { LayoutGrid, Image, Download, Crosshair, X } from 'lucide-react'

/* ─── shared capture helper ───────────────────────────────────────────────── */
function uiFilter(node) {
  if (!node.classList) return true
  if (node.classList.contains('react-flow__controls')) return false
  if (node.classList.contains('react-flow__minimap'))  return false
  if (node.classList.contains('react-flow__panel'))    return false
  return true
}

async function captureFlow(rfWrapper) {
  const el = rfWrapper.querySelector('.react-flow') || rfWrapper

  // Hide all <img> elements before capture so CORS never blocks the canvas.
  // CloudNode renders lucide icons UNDERNEATH each CDN image, so hiding the
  // img reveals the lucide SVG — no external resources needed for export.
  const imgs = Array.from(el.querySelectorAll('img'))
  imgs.forEach(img => { img.style.visibility = 'hidden' })

  try {
    return await toPng(el, {
      backgroundColor: '#0f1117',
      pixelRatio: 2,
      skipFonts: true,
      filter: uiFilter,
    })
  } finally {
    imgs.forEach(img => { img.style.visibility = '' })
  }
}

function triggerDownload(dataUrl, filename) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

/* ─── Area-capture overlay ─────────────────────────────────────────────────── */
function AreaOverlay({ wrapperRef, onDone }) {
  const startRef = useRef(null)
  const [rect, setRect] = useState(null)
  const [done, setDone] = useState(false)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState(null)

  const onMouseDown = e => {
    e.preventDefault()
    const box = wrapperRef.current.getBoundingClientRect()
    startRef.current = { x: e.clientX - box.left, y: e.clientY - box.top }
    setRect(null); setDone(false); setErr(null)
  }
  const onMouseMove = e => {
    if (!startRef.current) return
    const box = wrapperRef.current.getBoundingClientRect()
    const cx = e.clientX - box.left, cy = e.clientY - box.top
    setRect({
      x: Math.min(startRef.current.x, cx), y: Math.min(startRef.current.y, cy),
      w: Math.abs(cx - startRef.current.x), h: Math.abs(cy - startRef.current.y),
    })
  }
  const onMouseUp = () => { startRef.current = null; if (rect && rect.w > 10 && rect.h > 10) setDone(true) }

  const download = async fmt => {
    if (!rect || saving) return
    setSaving(true); setErr(null)
    try {
      const full = await captureFlow(wrapperRef.current)
      const img = new Image(); img.src = full
      await new Promise(r => { img.onload = r })
      const dpr = 2
      const canvas = document.createElement('canvas')
      canvas.width  = Math.round(rect.w * dpr)
      canvas.height = Math.round(rect.h * dpr)
      canvas.getContext('2d').drawImage(
        img,
        Math.round(rect.x * dpr), Math.round(rect.y * dpr),
        Math.round(rect.w * dpr), Math.round(rect.h * dpr),
        0, 0,
        Math.round(rect.w * dpr), Math.round(rect.h * dpr)
      )
      const url = fmt === 'jpg' ? canvas.toDataURL('image/jpeg', 0.95) : canvas.toDataURL('image/png')
      triggerDownload(url, `diagram-area.${fmt}`)
      onDone()
    } catch(e) {
      console.error('Area capture error:', e)
      setErr('Capture failed — try Export instead')
    } finally { setSaving(false) }
  }

  return (
    <div onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp}
      style={{ position:'absolute', inset:0, zIndex:20, cursor:'crosshair', userSelect:'none' }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.35)', pointerEvents:'none' }} />
      <div style={{
        position:'absolute', top:12, left:'50%', transform:'translateX(-50%)',
        background:'var(--bg-secondary)', border:'1px solid var(--border)',
        borderRadius:8, padding:'6px 16px', fontSize:12, color:'var(--text-secondary)',
        display:'flex', alignItems:'center', gap:10, pointerEvents:'none', whiteSpace:'nowrap',
      }}>
        <Crosshair size={12} /> Drag to select area &nbsp;&mdash;&nbsp;
        <button
          onMouseDown={e => e.stopPropagation()}
          onClick={e => { e.stopPropagation(); onDone() }}
          style={{ pointerEvents:'all', background:'none', border:'none', color:'#f87171', cursor:'pointer', fontSize:11 }}>
          Cancel
        </button>
      </div>
      {rect && (
        <div style={{
          position:'absolute', left:rect.x, top:rect.y, width:rect.w, height:rect.h,
          border:'2px solid #6366f1', background:'rgba(99,102,241,0.08)',
          pointerEvents:'none', boxShadow:'0 0 0 9999px rgba(0,0,0,0.35)',
        }} />
      )}
      {done && rect && (
        <div style={{
          position:'absolute', left: rect.x + rect.w/2, top: rect.y + rect.h + 10,
          transform:'translateX(-50%)', display:'flex', gap:6, pointerEvents:'all',
        }}>
          {['png','jpg'].map(fmt => (
            <button key={fmt}
              onMouseDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); download(fmt) }}
              disabled={saving}
              style={{ background:'var(--bg-secondary)', border:'1px solid var(--border)',
                borderRadius:6, padding:'5px 12px', fontSize:11, color:'var(--text-primary)',
                cursor: saving ? 'wait' : 'pointer', display:'flex', alignItems:'center', gap:5 }}>
              {saving ? <div className="spinner" style={{width:10,height:10,borderWidth:1.5}}/> : <Download size={11} />}
              {saving ? 'Saving...' : `Save ${fmt.toUpperCase()}`}
            </button>
          ))}
          {err && <span style={{fontSize:11,color:'#f87171',alignSelf:'center'}}>{err}</span>}
          <button
            onMouseDown={e => e.stopPropagation()}
            onClick={e => { e.stopPropagation(); setRect(null); setDone(false); setErr(null) }}
            style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)',
              borderRadius:6, padding:'5px 10px', fontSize:11, color:'#f87171',
              cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}>
            <X size={11} /> Redo
          </button>
        </div>
      )}
    </div>
  )
}

/* ─── Full-diagram export ──────────────────────────────────────────────────── */
function FullExportButton() {
  const { getNodes, getEdges } = useReactFlow()
  const [menu, setMenu] = useState(false)

  const [busy, setBusy] = useState(false)

  const doExport = async fmt => {
    setMenu(false)
    const nodes = getNodes()
    const edges = getEdges()
    if (!nodes.length) return
    setBusy(true)
    try {
      await exportDiagramCanvas(nodes, edges, fmt)
    } catch(e) {
      console.error('Export error:', e)
      alert('Export failed: ' + e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ position:'relative' }}>
      <button className="btn btn-secondary btn-sm" onClick={() => !busy && setMenu(s=>!s)}
        style={{ display:'flex', alignItems:'center', gap:6, opacity: busy ? 0.6 : 1 }}>
        <Image size={13}/> {busy ? 'Exporting…' : 'Export'}
      </button>
      {menu && (
        <div style={{ position:'absolute', top:'110%', right:0, zIndex:100,
          background:'var(--bg-secondary)', border:'1px solid var(--border)',
          borderRadius:8, overflow:'hidden', minWidth:160,
          boxShadow:'0 8px 24px rgba(0,0,0,0.4)' }}>
          {[{fmt:'png',label:'Download PNG'},{fmt:'jpg',label:'Download JPG'}].map(({fmt,label}) => (
            <button key={fmt} onClick={() => doExport(fmt)}
              style={{ display:'flex', alignItems:'center', gap:8, width:'100%',
                padding:'9px 14px', background:'none', border:'none',
                color:'var(--text-secondary)', fontSize:12, cursor:'pointer', textAlign:'left' }}
              onMouseEnter={e=>{e.currentTarget.style.background='var(--bg-primary)';e.currentTarget.style.color='var(--text-primary)'}}
              onMouseLeave={e=>{e.currentTarget.style.background='none';e.currentTarget.style.color='var(--text-secondary)'}}>
              <Download size={12}/>{label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ─── Main canvas ──────────────────────────────────────────────────────────── */
function DiagramCanvasInner({ dsl }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [isLayingOut, setIsLayingOut]    = useState(false)
  const [error, setError]                = useState(null)
  const [selectedCount, setSelectedCount]= useState(0)
  const [areaMode, setAreaMode]          = useState(false)
  const rfWrapperRef = useRef(null)

  const onConnect = useCallback(
    params => setEdges(eds => addEdge({
      ...params, type:'smoothstep', reconnectable:true,
      style:{ stroke:'#6366f1', strokeWidth:2 },
      markerEnd:{ type:'arrowclosed', color:'#6366f1' },
    }, eds)), [setEdges])

  const onReconnect = useCallback(
    (old, conn) => setEdges(eds => reconnectEdge(old, conn, eds)), [setEdges])

  const handleSelectionChange = useCallback(({ nodes:sn, edges:se }) => {
    setSelectedCount((sn?.length||0)+(se?.length||0))
  }, [])

  const runLayout = useCallback(async src => {
    if (!src?.trim()) { setNodes([]); setEdges([]); return }
    setIsLayingOut(true); setError(null)
    try {
      const parsed = parseDSL(src)
      if (parsed.error) { setError(parsed.error); return }
      if (!parsed.nodes.length && !parsed.groups.length) { setNodes([]); setEdges([]); return }
      const { rfNodes, rfEdges } = await computeLayout(parsed)
      setNodes(rfNodes)
      setEdges(rfEdges.map(e => ({ ...e, reconnectable:true })))
    } catch(e) { console.error('Layout error:',e); setError(e.message)
    } finally { setIsLayingOut(false) }
  }, [setNodes, setEdges])

  useEffect(() => {
    const t = setTimeout(() => runLayout(dsl), 300)
    return () => clearTimeout(t)
  }, [dsl, runLayout])

  return (
    <div ref={rfWrapperRef} style={{ width:'100%', height:'100%', position:'relative' }}>
      <ReactFlow
        nodes={nodes} edges={edges}
        onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
        onConnect={onConnect} onReconnect={onReconnect}
        onSelectionChange={handleSelectionChange}
        nodeTypes={nodeTypes}
        fitView fitViewOptions={{ padding:0.15 }}
        minZoom={0.1} maxZoom={2}
        deleteKeyCode={['Delete','Backspace']}
        connectionMode="loose"
        connectionRadius={40}
        defaultEdgeOptions={{
          type:'smoothstep', reconnectable:true,
          style:{ stroke:'#6366f1', strokeWidth:2 },
          markerEnd:{ type:'arrowclosed', color:'#6366f1' },
        }}
        proOptions={{ hideAttribution:true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#2d3144" />
        <Controls position="bottom-right" style={{ marginBottom:16, marginRight:16 }} />
        <MiniMap position="bottom-left" style={{ marginBottom:16, marginLeft:16 }}
          maskColor="rgba(15,17,23,0.7)"
          nodeColor={n => {
            if (n.type==='groupNode') return '#2d3144'
            return { aws:'#ff9900', gcp:'#4285f4', azure:'#0078d4', generic:'#14b8a6' }[n.data?.provider]||'#454a65'
          }} />

        <Panel position="top-right">
          <div style={{ display:'flex', gap:6, alignItems:'center' }}>
            {selectedCount > 0 && (
              <div style={{ fontSize:11, color:'var(--text-muted)',
                background:'var(--bg-secondary)', border:'1px solid var(--border)',
                borderRadius:6, padding:'4px 10px' }}>
                {selectedCount} selected &mdash;&nbsp;
                <kbd style={{ background:'var(--bg-primary)', border:'1px solid var(--border)',
                  borderRadius:3, padding:'1px 4px', fontSize:10 }}>Del</kbd>
              </div>
            )}
            <button className="btn btn-secondary btn-sm"
              onClick={() => runLayout(dsl)} disabled={isLayingOut}
              style={{ display:'flex', alignItems:'center', gap:6 }}>
              {isLayingOut
                ? <><div className="spinner" style={{width:12,height:12,borderWidth:1.5}}/>Laying out...</>
                : <><LayoutGrid size={13}/>Re-layout</>}
            </button>
            {nodes.length > 0 && (
              <button className="btn btn-secondary btn-sm"
                onClick={() => setAreaMode(true)}
                style={{ display:'flex', alignItems:'center', gap:6 }}>
                <Crosshair size={13}/> Capture Area
              </button>
            )}
            {nodes.length > 0 && <FullExportButton />}
          </div>
        </Panel>

        {!nodes.length && !isLayingOut && (
          <Panel position="top-center" style={{ top:'40%' }}>
            <div style={{ textAlign:'center', color:'var(--text-muted)', pointerEvents:'none', userSelect:'none' }}>
              <div style={{ fontSize:40, marginBottom:12 }}>&#x1F3D7;</div>
              <div style={{ fontWeight:600, fontSize:14, color:'var(--text-secondary)' }}>No diagram yet</div>
              <div style={{ fontSize:12, marginTop:4 }}>Describe your architecture or write DSL on the left</div>
            </div>
          </Panel>
        )}

        {error && (
          <Panel position="top-center">
            <div style={{ background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.4)',
              color:'#f87171', borderRadius:8, padding:'6px 14px', fontSize:12, maxWidth:400, textAlign:'center' }}>
              &#9888; {error}
            </div>
          </Panel>
        )}

        {isLayingOut && (
          <Panel position="top-center">
            <div style={{ background:'var(--bg-secondary)', border:'1px solid var(--border)',
              borderRadius:8, padding:'6px 14px', fontSize:12,
              color:'var(--text-secondary)', display:'flex', alignItems:'center', gap:8 }}>
              <div className="spinner" style={{width:12,height:12,borderWidth:1.5}}/>Computing layout...
            </div>
          </Panel>
        )}

        {nodes.length > 0 && (
          <Panel position="bottom-center" style={{ marginBottom:8 }}>
            <div style={{ fontSize:10, color:'var(--text-muted)',
              background:'rgba(15,17,23,0.75)', border:'1px solid var(--border)',
              borderRadius:6, padding:'3px 12px', display:'flex', gap:14 }}>
              <span>Drag node to move</span>
              <span><b>Drag the coloured dot</b> on any side to draw an arrow</span>
              <span>Double-click label to edit</span>
              <span>Select + <b>Del</b> to delete</span>
            </div>
          </Panel>
        )}

        {/* Handle & connection line CSS */}
        <style>{`
          /* Connection handle dots */
          .conn-handle {
            opacity: 0.35;
            transition: opacity 0.15s, transform 0.12s;
            cursor: crosshair !important;
          }
          .react-flow__node:hover .conn-handle {
            opacity: 1 !important;
            transform: scale(1.25);
          }
          .conn-handle:hover {
            opacity: 1 !important;
            transform: scale(1.6) !important;
            box-shadow: 0 0 0 3px rgba(99,102,241,0.35);
          }

          /* Animated dashed line while dragging a new connection */
          .react-flow__connection-path {
            stroke: #6366f1 !important;
            stroke-width: 2.5 !important;
            stroke-dasharray: 7 4 !important;
            animation: connDash 0.35s linear infinite !important;
          }
          @keyframes connDash { to { stroke-dashoffset: -11; } }

          /* Glow on valid drop target */
          .react-flow__handle-valid {
            opacity: 1 !important;
            transform: scale(1.8) !important;
            box-shadow: 0 0 0 5px rgba(99,102,241,0.4) !important;
          }
        `}</style>
      </ReactFlow>

      {areaMode && <AreaOverlay wrapperRef={rfWrapperRef} onDone={() => setAreaMode(false)} />}
    </div>
  )
}

export default function DiagramCanvas({ dsl }) {
  return <DiagramCanvasInner dsl={dsl} />
}
