import React, { memo } from 'react'
import { NodeResizer } from '@xyflow/react'

// Rotating palette for nested groups
const LANE_COLORS = [
  { border: 'rgba(99,102,241,0.35)',  bg: 'rgba(99,102,241,0.04)',   header: 'rgba(99,102,241,0.12)',  text: '#818cf8' },
  { border: 'rgba(20,184,166,0.35)',  bg: 'rgba(20,184,166,0.04)',   header: 'rgba(20,184,166,0.12)',  text: '#2dd4bf' },
  { border: 'rgba(245,158,11,0.35)',  bg: 'rgba(245,158,11,0.04)',   header: 'rgba(245,158,11,0.12)',  text: '#fbbf24' },
  { border: 'rgba(239,68,68,0.35)',   bg: 'rgba(239,68,68,0.04)',    header: 'rgba(239,68,68,0.12)',   text: '#f87171' },
  { border: 'rgba(168,85,247,0.35)',  bg: 'rgba(168,85,247,0.04)',   header: 'rgba(168,85,247,0.12)',  text: '#c084fc' },
  { border: 'rgba(34,197,94,0.35)',   bg: 'rgba(34,197,94,0.04)',    header: 'rgba(34,197,94,0.12)',   text: '#4ade80' },
]

const GroupNode = memo(({ data, selected }) => {
  const idx = (data.groupIndex || 0) % LANE_COLORS.length
  const palette = LANE_COLORS[idx]

  return (
    <>
      <NodeResizer
        color={palette.text}
        isVisible={selected}
        minWidth={200}
        minHeight={120}
        handleStyle={{ width: 8, height: 8, borderRadius: 2 }}
      />
      <div
        style={{
          width: '100%',
          height: '100%',
          background: palette.bg,
          border: `1.5px ${selected ? 'solid' : 'dashed'} ${palette.border}`,
          borderRadius: 12,
          overflow: 'visible',
          position: 'relative',
        }}
      >
        {/* Header label */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '6px 14px',
          background: palette.header,
          borderRadius: '10px 10px 0 0',
          borderBottom: `1px dashed ${palette.border}`,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}>
          <div style={{
            width: 6, height: 6,
            borderRadius: '50%',
            background: palette.text,
            flexShrink: 0,
          }} />
          <span style={{
            fontSize: 11,
            fontWeight: 700,
            color: palette.text,
            letterSpacing: '0.3px',
            textTransform: 'uppercase',
            userSelect: 'none',
          }}>
            {data.label}
          </span>
        </div>
      </div>
    </>
  )
})

GroupNode.displayName = 'GroupNode'
export default GroupNode
