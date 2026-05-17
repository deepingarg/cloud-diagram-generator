import React, { useState, useCallback, useEffect, useRef } from 'react'
import Split from 'react-split'
import { Code2, Eye, Layers } from 'lucide-react'
import ControlPanel from './components/ControlPanel.jsx'
import DSLEditor from './components/DSLEditor.jsx'
import DiagramCanvas from './components/DiagramCanvas.jsx'
import { DEFAULT_DSL } from './services/dslParser.js'

function Toast({ message, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t) }, [onDone])
  return (
    <div className={`toast ${type}`}>
      <span>{type === 'success' ? '✓' : '⚠'}</span>
      {message}
    </div>
  )
}

const LEFT_TABS = [
  { id:'ai',   label:'AI Generate', icon:<Layers size={13}/> },
  { id:'code', label:'DSL Editor',  icon:<Code2  size={13}/> },
]

export default function App() {
  const [dsl, setDSL]           = useState(DEFAULT_DSL)
  const [leftTab, setLeftTab]   = useState('ai')
  const [toast, setToast]       = useState(null)
  const [splitSizes, setSplitSizes] = useState([30, 70])
  const toastId = useRef(0)

  const showToast = useCallback((message, type = 'success') => {
    const id = ++toastId.current
    setToast({ id, message, type })
  }, [])

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh', overflow:'hidden' }}>
      {/* Top bar */}
      <header style={{
        height:48, background:'var(--bg-secondary)',
        borderBottom:'1px solid var(--border)',
        display:'flex', alignItems:'center', padding:'0 16px', gap:12,
        flexShrink:0, zIndex:10,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginRight:8 }}>
          <div style={{ width:26, height:26, borderRadius:7,
            background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 2px 8px rgba(99,102,241,0.4)' }}>
            <Layers size={14} color="white" />
          </div>
          <span style={{ fontWeight:700, fontSize:14, color:'var(--text-primary)' }}>
            CloudDiagram
          </span>
          <span style={{ fontSize:9, fontWeight:700, letterSpacing:'0.5px',
            background:'var(--accent-dim)', color:'var(--accent)',
            border:'1px solid rgba(99,102,241,0.3)',
            borderRadius:4, padding:'1px 5px', textTransform:'uppercase' }}>
            AI
          </span>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', background:'var(--bg-primary)',
          border:'1px solid var(--border)', borderRadius:8, padding:2, gap:2 }}>
          {LEFT_TABS.map(tab => (
            <button key={tab.id} onClick={() => setLeftTab(tab.id)}
              className="btn btn-sm"
              style={{
                background: leftTab===tab.id ? 'var(--bg-surface)' : 'transparent',
                color: leftTab===tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
                border: leftTab===tab.id ? '1px solid var(--border)' : '1px solid transparent',
                gap:5,
              }}>
              {tab.icon}{tab.label}
            </button>
          ))}
        </div>

        <div style={{ flex:1 }} />

        <div style={{ fontSize:11, color:'var(--text-muted)' }}>
          Powered by Gemini 2.5 Flash + ELK.js
        </div>

        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
          {[
            { label:'AWS',     color:'#ff9900' },
            { label:'GCP',     color:'#4285f4' },
            { label:'Azure',   color:'#0078d4' },
            { label:'Generic', color:'#14b8a6' },
          ].map(p => (
            <div key={p.label} style={{ display:'flex', alignItems:'center', gap:4 }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:p.color }} />
              <span style={{ fontSize:10, color:'var(--text-muted)', fontWeight:500 }}>{p.label}</span>
            </div>
          ))}
        </div>
      </header>

      {/* Main split */}
      <div style={{ flex:1, overflow:'hidden' }}>
        <Split className="split" sizes={splitSizes} minSize={[280,400]}
          gutterSize={5} onDragEnd={setSplitSizes}
          style={{ display:'flex', height:'100%' }}>

          {/* Left panel */}
          <div style={{ display:'flex', flexDirection:'column', overflow:'hidden', height:'100%' }}>
            {leftTab === 'ai' ? (
              <ControlPanel dsl={dsl} onDSLChange={setDSL} onToast={showToast} />
            ) : (
              <div style={{ display:'flex', flexDirection:'column', height:'100%',
                background:'var(--bg-primary)' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'10px 16px', borderBottom:'1px solid var(--border)',
                  background:'var(--bg-secondary)', flexShrink:0 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <Code2 size={13} color="var(--accent)" />
                    <span style={{ fontSize:12, fontWeight:600, color:'var(--text-secondary)' }}>
                      DSL Editor
                    </span>
                  </div>
                  <div style={{ fontSize:10, color:'var(--text-muted)',
                    display:'flex', alignItems:'center', gap:4 }}>
                    <span style={{ width:6, height:6, borderRadius:'50%', background:'#10b981',
                      display:'inline-block' }} />
                    Live preview
                  </div>
                </div>

                <details style={{ flexShrink:0, borderBottom:'1px solid var(--border)' }}>
                  <summary style={{ padding:'8px 16px', fontSize:11, color:'var(--text-muted)',
                    cursor:'pointer', background:'var(--bg-secondary)', userSelect:'none',
                    listStyle:'none', display:'flex', alignItems:'center', gap:5 }}>
                    ▸ Syntax reference
                  </summary>
                  <div style={{ padding:'10px 16px', background:'var(--bg-primary)',
                    fontSize:11, lineHeight:1.8, color:'var(--text-muted)', fontFamily:'monospace' }}>
                    <div><span style={{color:'#6366f1'}}>group</span> <span style={{color:'#e2e8f0'}}>id</span> <span style={{color:'#a3e635'}}>"Label"</span> {'{'}</div>
                    <div style={{paddingLeft:16}}><span style={{color:'#34d399'}}>aws</span><span style={{color:'#64748b'}}>.</span><span style={{color:'#e2e8f0'}}>ec2</span> <span style={{color:'#e2e8f0'}}>id</span> <span style={{color:'#a3e635'}}>"Label"</span></div>
                    <div>{'}'}</div>
                    <div style={{marginTop:4}}><span style={{color:'#e2e8f0'}}>id1</span> <span style={{color:'#6366f1'}}>→</span> <span style={{color:'#e2e8f0'}}>id2</span> <span style={{color:'#f59e0b'}}>[dashed]</span> <span style={{color:'#a3e635'}}>"label"</span></div>
                    <div style={{marginTop:4,color:'#4b5563',fontStyle:'italic'}}>// providers: aws · gcp · azure · generic</div>
                  </div>
                </details>

                <DSLEditor value={dsl} onChange={setDSL} />
              </div>
            )}
          </div>

          {/* Right panel: Canvas */}
          <div style={{ height:'100%', position:'relative', background:'var(--bg-primary)' }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:36,
              background:'var(--bg-secondary)', borderBottom:'1px solid var(--border)',
              display:'flex', alignItems:'center', padding:'0 14px', gap:8, zIndex:5 }}>
              <Eye size={12} color="var(--text-muted)" />
              <span style={{ fontSize:11, fontWeight:600, color:'var(--text-muted)' }}>
                Live Preview
              </span>
              <div style={{ flex:1 }} />
              <span style={{ fontSize:10, color:'var(--text-muted)' }}>
                Scroll to zoom · Drag to pan · Select + Del to delete · Drag arrow end to reconnect
              </span>
            </div>
            <div style={{ paddingTop:36, height:'100%' }}>
              <DiagramCanvas dsl={dsl} />
            </div>
          </div>
        </Split>
      </div>

      {toast && (
        <Toast key={toast.id} message={toast.message} type={toast.type}
          onDone={() => setToast(null)} />
      )}
    </div>
  )
}
