import React, { useState } from 'react'
import {
  Sparkles, Settings, Copy, Download,
  Wand2, RefreshCw, Eye, EyeOff, Info, X,
  Layers, GitBranch,
} from 'lucide-react'
import { generateDiagram, improveDiagram } from '../services/gemini'

const ARCH_TYPES = [
  {
    id: 'monolithic', label: 'Monolithic', icon: <Layers size={16} />,
    color: '#f59e0b', bg: 'rgba(245,158,11,0.10)', border: 'rgba(245,158,11,0.35)',
    description: 'Single deployable unit. Simple, easy to develop. Best for MVPs.',
    promptSuffix: 'Use a monolithic architecture: one app server handling all concerns with a single database.',
  },
  {
    id: 'microservices', label: 'Microservices', icon: <GitBranch size={16} />,
    color: '#6366f1', bg: 'rgba(99,102,241,0.10)', border: 'rgba(99,102,241,0.35)',
    description: 'Independent services each owning their data. Scalable and resilient.',
    promptSuffix: 'Use microservices: independent services each with own database, API gateway, and async messaging.',
  },
  {
    id: 'serverless', label: 'Serverless', icon: <Sparkles size={16} />,
    color: '#10b981', bg: 'rgba(16,185,129,0.10)', border: 'rgba(16,185,129,0.35)',
    description: 'Event-driven functions, no servers to manage. Scales to zero.',
    promptSuffix: 'Use serverless: Lambda/Cloud Functions triggered by API Gateway and events. No long-running servers.',
  },
  {
    id: 'event-driven', label: 'Event-Driven', icon: <RefreshCw size={16} />,
    color: '#ef4444', bg: 'rgba(239,68,68,0.10)', border: 'rgba(239,68,68,0.35)',
    description: 'Async communication via events and queues. Decoupled producers and consumers.',
    promptSuffix: 'Use event-driven: services communicate through event streams and message brokers. Show producers, event bus, consumers.',
  },
]

const EXAMPLE_PROMPTS = [
  'Customer support chatbot using internal knowledge base with RAG, vector database, Azure OpenAI, and conversation analytics.',
  'Real-time order processing on AWS: REST API orders, validation, database storage, inventory checks via event queue, email/SMS notifications.',
  'Data pipeline ingesting SharePoint files daily, chunking, generating embeddings, storing in vector DB, searchable via API for AI assistant.',
  'Multi-tenant SaaS on Azure with SSO via Azure AD, microservices behind API Management, Cosmos DB, and Azure Monitor.',
  'Real-time fraud detection on AWS: transactions stream through Kinesis, Lambda checks SageMaker ML model, flags stored in DynamoDB, alerts via SNS.',
  'Document intelligence platform: PDFs uploaded to S3, extracted via Textract, entities via Comprehend, stored in OpenSearch, queried via React frontend.',
]

const ENV_KEY = import.meta.env.VITE_GEMINI_KEY || ''

export default function ControlPanel({ dsl, onDSLChange, onToast }) {
  const [apiKey, setApiKey] = useState(() => {
    const stored = localStorage.getItem('gemini-api-key')
    if (stored) return stored
    if (ENV_KEY) { localStorage.setItem('gemini-api-key', ENV_KEY) }
    return ENV_KEY
  })
  const [showKey, setShowKey]           = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [prompt, setPrompt]             = useState('')
  const [improving, setImproving]       = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isImproving, setIsImproving]   = useState(false)
  const [activeTab, setActiveTab]       = useState('generate')
  const [selectedArch, setSelectedArch] = useState(null)
  const [lastError, setLastError]       = useState(null)

  const saveApiKey = (key) => {
    setApiKey(key)
    if (key.trim()) localStorage.setItem('gemini-api-key', key.trim())
    else localStorage.removeItem('gemini-api-key')
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) { setLastError('Please type a description first.'); return }
    setLastError(null); setIsGenerating(true)
    try {
      const archType = ARCH_TYPES.find(a => a.id === selectedArch)
      const fullPrompt = archType ? `${prompt}\n\n[Architecture pattern] ${archType.promptSuffix}` : prompt
      const { dsl: newDSL, title } = await generateDiagram(apiKey, fullPrompt)
      onDSLChange(newDSL)
      onToast(`Diagram generated: ${title || 'Done'}`, 'success')
    } catch (e) {
      const msg = e.message || 'Generation failed'
      setLastError(msg); onToast(msg, 'error')
    } finally { setIsGenerating(false) }
  }

  const handleImprove = async () => {
    if (!improving.trim() || !dsl.trim()) return
    setLastError(null); setIsImproving(true)
    try {
      const { dsl: newDSL, title } = await improveDiagram(apiKey, dsl, improving)
      onDSLChange(newDSL); setImproving('')
      onToast(`Diagram updated: ${title || 'Done'}`, 'success')
    } catch (e) {
      const msg = e.message || 'Update failed'
      setLastError(msg); onToast(msg, 'error')
    } finally { setIsImproving(false) }
  }

  const copyDSL = () => { navigator.clipboard.writeText(dsl); onToast('DSL copied', 'success') }
  const downloadDSL = () => {
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([dsl], { type:'text/plain' })),
      download: 'architecture.cloudarch',
    })
    a.click(); onToast('DSL downloaded', 'success')
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%',
      background:'var(--bg-secondary)', overflow:'hidden' }}>

      {/* Header */}
      <div style={{ padding:'16px 16px 0', borderBottom:'1px solid var(--border)', paddingBottom:0 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ width:28, height:28, borderRadius:8, background:'var(--accent-dim)',
              display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Sparkles size={14} color="var(--accent)" />
            </div>
            <span style={{ fontWeight:700, fontSize:14, color:'var(--text-primary)' }}>
              Cloud Diagram AI
            </span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowSettings(s => !s)} title="API settings">
            <Settings size={14} />
          </button>
        </div>

        <div style={{ display:'flex', gap:2 }}>
          {[{ id:'generate', label:'Generate' }, { id:'examples', label:'Examples' }].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              padding:'7px 14px',
              background: activeTab===tab.id ? 'var(--bg-primary)' : 'transparent',
              color: activeTab===tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
              border:'none',
              borderBottom: activeTab===tab.id ? '2px solid var(--accent)' : '2px solid transparent',
              cursor:'pointer', fontSize:12, fontWeight:600,
              borderRadius:'6px 6px 0 0', transition:'all 0.15s',
            }}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div style={{ flex:1, overflowY:'auto', padding:16,
        display:'flex', flexDirection:'column', gap:14 }}>

        {/* API Key settings */}
        {showSettings && (
          <div style={{ background:'var(--bg-primary)', border:'1px solid var(--border)',
            borderRadius:10, padding:14 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
              <span style={{ fontSize:12, fontWeight:600, color:'var(--text-secondary)' }}>
                Gemini API Key
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowSettings(false)}>
                <X size={12} />
              </button>
            </div>
            <div style={{ position:'relative' }}>
              <input type={showKey ? 'text' : 'password'} value={apiKey}
                onChange={e => saveApiKey(e.target.value)} placeholder="AIza..."
                style={{ paddingRight:40 }} />
              <button onClick={() => setShowKey(s => !s)} style={{
                position:'absolute', right:10, top:'50%', transform:'translateY(-50%)',
                background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)',
              }}>
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <div style={{ marginTop:8, fontSize:11, color:'var(--text-muted)',
              display:'flex', alignItems:'flex-start', gap:5 }}>
              <Info size={11} style={{ flexShrink:0, marginTop:1 }} />
              <span>
                Free key at{' '}
                <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer"
                  style={{ color:'var(--accent)' }}>aistudio.google.com</a>.
                Stored locally.
              </span>
            </div>
          </div>
        )}

        {/* Generate tab */}
        {activeTab === 'generate' && (
          <>
            {/* Architecture pattern cards */}
            <div>
              <label style={{ display:'block', fontSize:11, fontWeight:600,
                color:'var(--text-secondary)', marginBottom:8,
                textTransform:'uppercase', letterSpacing:'0.4px' }}>
                Architecture Pattern
              </label>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                {ARCH_TYPES.map(arch => {
                  const sel = selectedArch === arch.id
                  return (
                    <button key={arch.id} onClick={() => setSelectedArch(sel ? null : arch.id)}
                      style={{
                        background: sel ? arch.bg : 'var(--bg-primary)',
                        border: `1.5px solid ${sel ? arch.border : 'var(--border)'}`,
                        borderRadius:10, padding:'10px', cursor:'pointer',
                        textAlign:'left', transition:'all 0.15s', position:'relative', outline:'none',
                      }}
                      onMouseEnter={e => { if (!sel) { e.currentTarget.style.borderColor = arch.border; e.currentTarget.style.background = arch.bg }}}
                      onMouseLeave={e => { if (!sel) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-primary)' }}}
                    >
                      {sel && (
                        <div style={{ position:'absolute', top:6, right:8,
                          width:14, height:14, borderRadius:'50%', background:arch.color,
                          display:'flex', alignItems:'center', justifyContent:'center',
                          fontSize:9, color:'white', fontWeight:900 }}>
                          checkmark
                        </div>
                      )}
                      <div style={{ display:'flex', alignItems:'center', gap:6,
                        marginBottom:4, color:arch.color }}>
                        {arch.icon}
                        <span style={{ fontSize:12, fontWeight:700,
                          color: sel ? arch.color : 'var(--text-primary)' }}>
                          {arch.label}
                        </span>
                      </div>
                      <div style={{ fontSize:10, color:'var(--text-muted)', lineHeight:1.4 }}>
                        {arch.description}
                      </div>
                    </button>
                  )
                })}
              </div>
              {selectedArch && (
                <div style={{ marginTop:6, fontSize:10, color:'var(--text-muted)',
                  display:'flex', alignItems:'center', gap:4 }}>
                  <span style={{ color: ARCH_TYPES.find(a => a.id===selectedArch)?.color }}>
                    Pattern active
                  </span>
                  &mdash; click again to deselect
                </div>
              )}
            </div>

            <div>
              <label style={{ display:'block', fontSize:11, fontWeight:600,
                color:'var(--text-secondary)', marginBottom:6,
                textTransform:'uppercase', letterSpacing:'0.4px' }}>
                Describe your problem or system
              </label>
              <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={5}
                placeholder="Describe what you want to build, e.g.: 'Real-time order processing system on AWS. Orders via REST API, validated, stored in DB, trigger inventory checks via queue, notify customers by email/SMS...'"
                onKeyDown={e => { if (e.key==='Enter' && (e.metaKey||e.ctrlKey)) handleGenerate() }} />
              <div style={{ fontSize:10, color:'var(--text-muted)', marginTop:4 }}>
                Cmd/Ctrl + Enter to generate
              </div>
            </div>

            {lastError && (
              <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.4)',
                borderRadius:8, padding:'10px 12px', fontSize:12, color:'#fca5a5',
                lineHeight:1.5, display:'flex', alignItems:'flex-start', gap:8 }}>
                <span style={{ flexShrink:0 }}>Warning</span>
                <span>{lastError}</span>
                <button onClick={() => setLastError(null)} style={{ marginLeft:'auto',
                  background:'none', border:'none', color:'#fca5a5', cursor:'pointer', flexShrink:0 }}>
                  X
                </button>
              </div>
            )}

            <button className="btn btn-primary" onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              style={{ width:'100%', justifyContent:'center' }}>
              {isGenerating
                ? <><div className="spinner" /> Generating...</>
                : <><Wand2 size={14} /> Generate Diagram</>}
            </button>

            {/* Improve section */}
            {dsl.trim() && (
              <div style={{ background:'var(--bg-primary)', border:'1px solid var(--border)',
                borderRadius:10, padding:14 }}>
                <div style={{ fontSize:11, fontWeight:600, color:'var(--text-secondary)',
                  marginBottom:8, textTransform:'uppercase', letterSpacing:'0.4px' }}>
                  Modify existing diagram
                </div>
                <textarea value={improving} onChange={e => setImproving(e.target.value)} rows={3}
                  placeholder="e.g. Add a Redis cache between API and database, add a CDN layer..."
                  onKeyDown={e => { if (e.key==='Enter' && (e.metaKey||e.ctrlKey)) handleImprove() }} />
                <button className="btn btn-secondary" onClick={handleImprove}
                  disabled={isImproving || !improving.trim()}
                  style={{ width:'100%', justifyContent:'center', marginTop:8 }}>
                  {isImproving
                    ? <><div className="spinner" /> Updating...</>
                    : <><RefreshCw size={13} /> Apply Change</>}
                </button>
              </div>
            )}
          </>
        )}

        {/* Examples tab */}
        {activeTab === 'examples' && (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:4 }}>
              Click a prompt to load it into the generator
            </div>
            {EXAMPLE_PROMPTS.map((p, i) => (
              <button key={i} onClick={() => { setPrompt(p); setActiveTab('generate') }}
                style={{ background:'var(--bg-primary)', border:'1px solid var(--border)',
                  borderRadius:8, padding:'10px 12px', color:'var(--text-secondary)',
                  fontSize:12, textAlign:'left', cursor:'pointer', lineHeight:1.4,
                  transition:'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor='var(--accent)'; e.currentTarget.style.color='var(--text-primary)'; e.currentTarget.style.background='var(--accent-dim)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-secondary)'; e.currentTarget.style.background='var(--bg-primary)' }}>
                <Sparkles size={11} style={{ marginRight:6, verticalAlign:'middle', color:'var(--accent)' }} />
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer actions */}
      {dsl.trim() && (
        <div style={{ borderTop:'1px solid var(--border)', padding:'10px 16px',
          display:'flex', gap:8 }}>
          <button className="btn btn-ghost btn-sm" onClick={copyDSL}
            style={{ flex:1, justifyContent:'center' }}>
            <Copy size={12} /> Copy DSL
          </button>
          <button className="btn btn-ghost btn-sm" onClick={downloadDSL}
            style={{ flex:1, justifyContent:'center' }}>
            <Download size={12} /> Download
          </button>
        </div>
      )}
    </div>
  )
}
