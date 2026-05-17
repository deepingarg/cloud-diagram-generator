import ELKModule from 'elkjs/lib/elk.bundled.js'
const ELK = ELKModule.default ?? ELKModule
const elk = new ELK()

const NODE_W = 160
const NODE_H = 90

const ROOT_OPTIONS = {
  'elk.algorithm': 'layered',
  'elk.direction': 'RIGHT',
  'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
  'elk.layered.spacing.nodeNodeBetweenLayers': '100',
  'elk.spacing.nodeNode': '60',
  'elk.padding': '[top=40,left=40,bottom=40,right=40]',
  'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF',
}

const GROUP_OPTIONS = {
  'elk.algorithm': 'layered',
  'elk.direction': 'DOWN',
  'elk.spacing.nodeNode': '30',
  'elk.layered.spacing.nodeNodeBetweenLayers': '30',
  'elk.padding': '[top=48,left=24,bottom=24,right=24]',
  'nodeSize.constraints': 'MINIMUM_SIZE',
  'nodeSize.minimum': `(${NODE_W + 48}, ${NODE_H + 72})`,
}

const NESTED_GROUP_OPTIONS = {
  ...GROUP_OPTIONS,
  'elk.direction': 'RIGHT',
  'elk.spacing.nodeNode': '24',
  'elk.layered.spacing.nodeNodeBetweenLayers': '40',
  'elk.padding': '[top=44,left=20,bottom=20,right=20]',
}

function buildElkGraph(parsed) {
  const { nodes, groups, edges } = parsed
  const childrenMap = new Map()
  childrenMap.set(null, [])
  for (const g of groups) childrenMap.set(g.id, [])

  const depthMap = new Map()
  function groupDepth(id) {
    if (depthMap.has(id)) return depthMap.get(id)
    const g = groups.find(x => x.id === id)
    if (!g || !g.parentId) { depthMap.set(id, 0); return 0 }
    const d = groupDepth(g.parentId) + 1
    depthMap.set(id, d)
    return d
  }
  for (const g of groups) groupDepth(g.id)

  for (const g of groups) {
    const parent = g.parentId ?? null
    const arr = childrenMap.get(parent) ?? childrenMap.get(null)
    const depth = depthMap.get(g.id) ?? 0
    arr.push({
      id: g.id,
      labels: [{ text: g.label }],
      layoutOptions: depth === 0 ? GROUP_OPTIONS : NESTED_GROUP_OPTIONS,
      children: childrenMap.get(g.id) || [],
      edges: [],
    })
  }

  for (const n of nodes) {
    const parent = n.parentId ?? null
    const arr = childrenMap.get(parent) ?? childrenMap.get(null)
    arr.push({ id: n.id, labels: [{ text: n.label }], width: NODE_W, height: NODE_H })
  }

  const elkEdges = edges.map((e, i) => ({
    id: `e${i}`, sources: [e.fromId], targets: [e.toId],
  }))

  return {
    id: 'root',
    layoutOptions: ROOT_OPTIONS,
    children: childrenMap.get(null),
    edges: elkEdges,
  }
}

function extractRFNodes(elkNode, parsed, parentId = null) {
  const rfNodes = []
  if (!elkNode.children) return rfNodes
  const nodeMap  = new Map(parsed.nodes.map(n => [n.id, n]))
  const groupMap = new Map(parsed.groups.map(g => [g.id, g]))

  for (const child of elkNode.children) {
    const g = groupMap.get(child.id)
    const n = nodeMap.get(child.id)
    if (g) {
      rfNodes.push({
        id: child.id,
        type: 'groupNode',
        position: { x: child.x ?? 0, y: child.y ?? 0 },
        style: { width: child.width, height: child.height },
        data: { label: g.label, groupIndex: parsed.groups.indexOf(g) },
        ...(parentId ? { parentId, extent: 'parent' } : {}),
        zIndex: parentId ? 1 : 0,
      })
      rfNodes.push(...extractRFNodes(child, parsed, child.id))
    } else if (n) {
      rfNodes.push({
        id: child.id,
        type: 'cloudNode',
        position: { x: child.x ?? 0, y: child.y ?? 0 },
        data: { label: n.label, provider: n.provider, service: n.service },
        ...(parentId ? { parentId, extent: 'parent' } : {}),
        zIndex: parentId ? 2 : 1,
      })
    }
  }
  return rfNodes
}

function buildRFEdges(parsed) {
  return parsed.edges.map((e, i) => ({
    id: `edge-${i}`,
    source: e.fromId,
    target: e.toId,
    label: e.label || undefined,
    type: 'smoothstep',
    animated: e.style === 'dashed',
    style: {
      stroke: e.style === 'dashed' ? '#818cf8' : '#454a65',
      strokeWidth: 1.5,
      strokeDasharray: e.style === 'dashed' ? '6 3' : undefined,
    },
    labelStyle: { fill: '#9ca3c4', fontSize: 11 },
    labelBgStyle: { fill: '#1a1d27', fillOpacity: 0.85 },
    labelBgPadding: [4, 6],
    labelBgBorderRadius: 4,
    markerEnd: {
      type: 'arrowclosed',
      width: 16,
      height: 16,
      color: e.style === 'dashed' ? '#818cf8' : '#454a65',
    },
    zIndex: 3,
  }))
}

export async function computeLayout(parsed) {
  if (!parsed.nodes.length && !parsed.groups.length) return { rfNodes: [], rfEdges: [] }
  const elkGraph = buildElkGraph(parsed)
  let laid
  try {
    laid = await elk.layout(elkGraph)
  } catch (e) {
    console.error('ELK layout error:', e)
    return fallbackLayout(parsed)
  }
  const rfNodes = extractRFNodes(laid, parsed, null)
  const rfEdges = buildRFEdges(parsed)
  return { rfNodes, rfEdges }
}

function fallbackLayout(parsed) {
  const rfNodes = []
  const COLS = 3, GW = NODE_W * 2 + 80, GH = NODE_H * 2 + 80
  parsed.groups.forEach((g, i) => {
    rfNodes.push({
      id: g.id, type: 'groupNode',
      position: { x: (i % COLS) * (GW + 40), y: Math.floor(i / COLS) * (GH + 40) },
      style: { width: GW, height: GH },
      data: { label: g.label, groupIndex: i },
    })
  })
  const offsetY = parsed.groups.length ? Math.ceil(parsed.groups.length / COLS) * (GH + 40) : 0
  parsed.nodes.forEach((n, i) => {
    rfNodes.push({
      id: n.id, type: 'cloudNode',
      position: { x: (i % COLS) * (NODE_W + 40), y: offsetY + Math.floor(i / COLS) * (NODE_H + 40) },
      data: { label: n.label, provider: n.provider, service: n.service },
      ...(n.parentId ? { parentId: n.parentId, extent: 'parent' } : {}),
    })
  })
  return { rfNodes, rfEdges: buildRFEdges(parsed) }
}
