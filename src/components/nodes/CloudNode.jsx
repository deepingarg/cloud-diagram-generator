import React, { memo, useState, useRef, useEffect } from 'react'
import { Handle, Position, useReactFlow } from '@xyflow/react'
import {
  Activity, Archive, ArrowLeftRight, Award, Bell, BookOpen, Box, Brain,
  Clock, Cloud, Crosshair, Database, Eye, FileText, FolderOpen, GitBranch,
  Globe, HardDrive, Hash, Key, Layers, Link, List, Lock, LogIn, Mail,
  MessageCircle, MessageSquare, Mic, Network, Play, RefreshCw, Save,
  Scissors, Search, Server, Shield, ShieldCheck, Shuffle, Smartphone,
  User, UserCheck, Users, Wrench, Zap,
} from 'lucide-react'
import { getServiceMeta, PROVIDER_COLORS, PROVIDER_LABELS, PROVIDER_LOGOS } from './serviceRegistry'

const ICON_MAP = {
  Activity, Archive, ArrowLeftRight, Award, Bell, BookOpen, Box, Brain,
  Clock, Cloud, Crosshair, Database, Eye, FileText, FolderOpen, GitBranch,
  Globe, HardDrive, Hash, Key, Layers, Link, List, Lock, LogIn, Mail,
  MessageCircle, MessageSquare, Mic, Network, Play, RefreshCw, Save,
  Scissors, Search, Server, Shield, ShieldCheck, Shuffle, Smartphone,
  User, UserCheck, Users, Wrench, Zap,
}

function ServiceLogo({ meta, size = 28 }) {
  // Always render lucide icon as the base layer.
  // If CDN image loads, it overlays on top.
  // During export we hide the img → lucide shows cleanly (no CORS needed).
  const IconComp = meta.iconName ? ICON_MAP[meta.iconName] : null

  return (
    <div style={{ position: 'relative', width: size, height: size,
      display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {/* Layer 1: lucide icon (always present) */}
      {IconComp
        ? <IconComp size={Math.round(size * 0.85)} color={meta.color} strokeWidth={1.5} />
        : <div style={{
            width: size, height: size, borderRadius: 6,
            background: meta.color + '22', border: `1.5px solid ${meta.color}44`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: Math.max(7, size * 0.28), fontWeight: 800,
            color: meta.color, letterSpacing: '-0.5px', userSelect: 'none',
          }}>{(meta.label || '?').slice(0, 3)}</div>
      }
      {/* Layer 2: CDN brand logo on top (hides lucide when loaded) */}
      {meta.logoUrl && (
        <img src={meta.logoUrl} alt={meta.label} width={size} height={size}
          crossOrigin="anonymous"
          style={{ position: 'absolute', inset: 0, objectFit: 'contain',
            background: 'transparent' }}
          onError={e => { e.currentTarget.style.display = 'none' }}
        />
      )}
    </div>
  )
}

function ProviderLogo({ provider, size = 12 }) {
  const [failed, setFailed] = useState(false)
  const logoUrl = PROVIDER_LOGOS[provider]
  if (logoUrl && !failed) {
    return (
      <img src={logoUrl} alt={provider} width={size} height={size}
        crossOrigin="anonymous"
        onError={() => setFailed(true)}
        style={{ objectFit: 'contain', display: 'block', flexShrink: 0 }} />
    )
  }
  return null
}

function EditableLabel({ label, nodeId }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft]     = useState(label)
  const inputRef              = useRef(null)
  const { setNodes }          = useReactFlow()

  useEffect(() => { if (editing) inputRef.current?.select() }, [editing])

  const commit = () => {
    const trimmed = draft.trim() || label
    setNodes(ns => ns.map(n => n.id === nodeId ? { ...n, data: { ...n.data, label: trimmed } } : n))
    setEditing(false)
    setDraft(trimmed)
  }

  if (editing) {
    return (
      <input ref={inputRef} value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => {
          if (e.key === 'Enter') { e.preventDefault(); commit() }
          if (e.key === 'Escape') { setEditing(false); setDraft(label) }
          e.stopPropagation()
        }}
        className="nodrag"
        style={{
          width: '100%', fontSize: 12, fontWeight: 600,
          background: 'var(--bg-primary)', color: 'var(--text-primary)',
          border: '1px solid var(--accent)', borderRadius: 4,
          padding: '2px 4px', outline: 'none', lineHeight: 1.35,
        }}
      />
    )
  }

  return (
    <div
      title="Double-click to edit"
      onDoubleClick={e => { e.stopPropagation(); setEditing(true); setDraft(label) }}
      style={{
        fontSize: 12, fontWeight: 600, color: 'var(--text-primary)',
        lineHeight: 1.35, wordBreak: 'break-word', cursor: 'text',
        borderRadius: 4, padding: '2px 4px', margin: '-2px -4px',
        transition: 'background 0.1s',
      }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.08)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {label}
    </div>
  )
}

const CloudNode = memo(({ id, data, selected }) => {
  const { label, provider, service } = data
  const meta          = getServiceMeta(provider, service)
  const providerColor = PROVIDER_COLORS[provider] || '#6b7280'
  const providerLabel = PROVIDER_LABELS[provider]
  const { deleteElements } = useReactFlow()

  const handleDelete = e => { e.stopPropagation(); deleteElements({ nodes: [{ id }] }) }

  return (
    <div style={{ position: 'relative', width: 160 }}>

      {/* ── Connection handles: always visible dots that grow on hover ── */}
      {[
        { id: 'h-top',    type: 'source', pos: Position.Top    },
        { id: 'h-bottom', type: 'source', pos: Position.Bottom },
        { id: 'h-left',   type: 'target', pos: Position.Left   },
        { id: 'h-right',  type: 'source', pos: Position.Right  },
      ].map(({ id: hid, type, pos }) => (
        <Handle key={hid} id={hid} type={type} position={pos}
          className="conn-handle"
          style={{
            width: 10, height: 10,
            background: providerColor,
            border: '2.5px solid var(--bg-primary)',
            borderRadius: '50%',
            zIndex: 10,
          }}
        />
      ))}

      {/* ── Visual card ── */}
      <div style={{
        background: 'var(--bg-secondary)',
        border: `1.5px solid ${selected ? providerColor : 'var(--border)'}`,
        borderRadius: 12,
        boxShadow: selected
          ? `0 0 0 2px ${providerColor}33, 0 6px 20px rgba(0,0,0,0.5)`
          : '0 2px 10px rgba(0,0,0,0.35)',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        cursor: 'pointer', overflow: 'hidden',
      }}>

        <div style={{ height: 3,
          background: `linear-gradient(90deg,${providerColor},${providerColor}88)` }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 5,
          padding: '5px 10px 4px',
          borderBottom: `1px solid ${providerColor}20`,
          background: `${providerColor}08` }}>
          <ProviderLogo provider={provider} size={12} />
          {providerLabel && (
            <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: '0.7px',
              textTransform: 'uppercase', color: providerColor }}>
              {providerLabel}
            </span>
          )}
          <span style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 500, marginLeft: 'auto' }}>
            {meta.label}
          </span>
          {selected && (
            <button onClick={handleDelete} title="Delete"
              style={{ marginLeft: 4, width: 16, height: 16, borderRadius: 4, padding: 0,
                background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)',
                color: '#f87171', fontSize: 10, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              &#x2715;
            </button>
          )}
        </div>

        <div style={{ padding: '10px 10px 12px' }}>
          <div style={{ width: 40, height: 40, borderRadius: 10,
            background: meta.bg, border: `1px solid ${meta.color}25`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <ServiceLogo meta={meta} size={26} />
          </div>
          <EditableLabel label={label} nodeId={id} />
        </div>
      </div>
    </div>
  )
})

CloudNode.displayName = 'CloudNode'
export default CloudNode
