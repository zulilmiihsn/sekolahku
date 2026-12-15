export interface StrukturNode {
  id: string
  jabatan: string
  nama: string
  parentId: string | null
  foto?: string
}

export interface StrukturTreeNode extends StrukturNode {
  depth: number
  children: StrukturTreeNode[]
}

export interface GuruLike {
  id: number
  nama: string
  jabatan: string
  foto?: string | null
  kategori?: string | null
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}

/**
 * Converts a flat list of org nodes into a cycle-safe, multi-root tree.
 * - Matches photos automatically from `guruList` when a node has no explicit photo.
 * - Promotes nodes whose `parentId` is missing or would create a cycle to top-level roots
 *   so bad admin edits can never crash or loop infinitely.
 */
export function buildStrukturTree(
  nodes: StrukturNode[],
  guruList: GuruLike[] = []
): StrukturTreeNode[] {
  if (!Array.isArray(nodes) || nodes.length === 0) return []

  const photoByName = new Map<string, string>()
  for (const g of guruList) {
    if (g.foto && g.nama) {
      photoByName.set(normalizeName(g.nama), g.foto)
    }
  }

  const byId = new Map<string, StrukturNode>()
  for (const node of nodes) {
    if (!node.id || byId.has(node.id)) continue
    byId.set(node.id, {
      ...node,
      parentId: node.parentId && node.parentId !== node.id ? node.parentId : null,
      foto: node.foto || photoByName.get(normalizeName(node.nama)) || '',
    })
  }

  // Detect cycles by walking parent pointers for each node; break any cycle cleanly.
  const safeParent = new Map<string, string | null>()
  for (const [id, node] of byId) {
    let curr = node.parentId
    const seen = new Set<string>([id])
    let validParent: string | null = curr && byId.has(curr) ? curr : null

    while (curr && byId.has(curr)) {
      if (seen.has(curr)) {
        validParent = null
        break
      }
      seen.add(curr)
      curr = byId.get(curr)?.parentId ?? null
    }
    safeParent.set(id, validParent)
  }

  const childrenMap = new Map<string | null, StrukturNode[]>()
  for (const [id, node] of byId) {
    const parent = safeParent.get(id) ?? null
    const list = childrenMap.get(parent) ?? []
    list.push({ ...node, parentId: parent })
    childrenMap.set(parent, list)
  }

  const attach = (parentId: string | null, depth: number): StrukturTreeNode[] => {
    const list = childrenMap.get(parentId) ?? []
    return list.map((node) => ({
      ...node,
      depth,
      children: depth < 6 ? attach(node.id, depth + 1) : [],
    }))
  }

  return attach(null, 0)
}

/**
 * Generates an automatic 3-tier school org chart from live `Guru` records.
 * Used for one-click sync in Admin and automatic hydration when live Guru rows exist.
 */
export function buildStrukturFromGuru(
  guruList: GuruLike[],
  fallbackKepsekNama = 'Kepala Sekolah'
): StrukturNode[] {
  const kepsek = guruList.find((g) => g.kategori === 'kepala_sekolah')
  const wakas = guruList.filter((g) => g.kategori === 'wakil_kepala')
  const staffs = guruList.filter((g) => g.kategori === 'staff')
  const gurus = guruList.filter((g) => !g.kategori || g.kategori === 'guru')

  const rootId = 'node-kepsek'
  const nodes: StrukturNode[] = [
    {
      id: rootId,
      jabatan: kepsek?.jabatan || 'Kepala Sekolah',
      nama: kepsek?.nama || fallbackKepsekNama,
      parentId: null,
      foto: kepsek?.foto || '',
    },
  ]

  if (staffs.length > 0) {
    const tuHead = staffs[0]
    nodes.push({
      id: 'node-tu',
      jabatan: tuHead.jabatan || 'Kepala Tata Usaha',
      nama: tuHead.nama,
      parentId: rootId,
      foto: tuHead.foto || '',
    })
  }

  for (const [idx, waka] of wakas.entries()) {
    nodes.push({
      id: `node-waka-${waka.id ?? idx + 1}`,
      jabatan: waka.jabatan || 'Wakil Kepala Sekolah',
      nama: waka.nama,
      parentId: rootId,
      foto: waka.foto || '',
    })
  }

  const firstWakaId = wakas.length > 0 ? `node-waka-${wakas[0].id ?? 1}` : rootId
  if (gurus.length > 0) {
    nodes.push({
      id: 'node-dewan-guru',
      jabatan: 'Dewan Guru & Wali Kelas',
      nama: `${gurus.length} Tenaga Pendidik`,
      parentId: firstWakaId,
    })
  }

  return nodes
}

/** Returns descendant IDs of `nodeId` so the parent picker never offers cyclic parents. */
export function getDescendantIds(nodes: StrukturNode[], nodeId: string): Set<string> {
  const result = new Set<string>([nodeId])
  let changed = true
  while (changed) {
    changed = false
    for (const n of nodes) {
      if (n.parentId && result.has(n.parentId) && !result.has(n.id)) {
        result.add(n.id)
        changed = true
      }
    }
  }
  return result
}

export type StrukturDropPlacement = 'before' | 'inside' | 'after' | 'root'

/**
 * Applies a drag-and-drop move immutably while preserving cycle safety:
 * - `'root'`: promotes `draggedId` to top-level (`parentId: null`).
 * - `'inside'`: reparents `draggedId` under `targetId` as its last child.
 * - `'before'` / `'after'`: places `draggedId` adjacent to `targetId` under `target.parentId`.
 */
export function moveStrukturNode(
  nodes: StrukturNode[],
  draggedId: string,
  targetId: string | null,
  placement: StrukturDropPlacement
): StrukturNode[] {
  const dragged = nodes.find((n) => n.id === draggedId)
  if (!dragged) return nodes

  if (placement === 'root') {
    if (dragged.parentId === null) return nodes
    const without = nodes.filter((n) => n.id !== draggedId)
    return [...without, { ...dragged, parentId: null }]
  }

  if (!targetId || draggedId === targetId) return nodes
  const target = nodes.find((n) => n.id === targetId)
  if (!target) return nodes

  const forbidden = getDescendantIds(nodes, draggedId)
  if (forbidden.has(targetId)) return nodes

  const without = nodes.filter((n) => n.id !== draggedId)

  if (placement === 'inside') {
    return [...without, { ...dragged, parentId: targetId }]
  }

  const targetIdx = without.findIndex((n) => n.id === targetId)
  if (targetIdx === -1) return nodes
  const insertIdx = placement === 'before' ? targetIdx : targetIdx + 1
  const next = [...without]
  next.splice(insertIdx, 0, { ...dragged, parentId: target.parentId })
  return next
}

/** Swaps a node with its immediate previous (-1) or next (+1) sibling under the same parent. */
export function reorderSiblingStrukturNode(
  nodes: StrukturNode[],
  nodeId: string,
  direction: -1 | 1
): StrukturNode[] {
  const currentIdx = nodes.findIndex((n) => n.id === nodeId)
  if (currentIdx === -1) return nodes

  const parentId = nodes[currentIdx].parentId
  const siblingIndices: number[] = []
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].parentId === parentId) siblingIndices.push(i)
  }

  const posInSiblings = siblingIndices.indexOf(currentIdx)
  const swapPos = posInSiblings + direction
  if (swapPos < 0 || swapPos >= siblingIndices.length) return nodes

  const targetIdx = siblingIndices[swapPos]
  const next = [...nodes]
  const temp = next[currentIdx]
  next[currentIdx] = next[targetIdx]
  next[targetIdx] = temp
  return next
}

/** Removes a node and promotes its direct children to the removed node's parent. */
export function removeStrukturNode(nodes: StrukturNode[], nodeId: string): StrukturNode[] {
  const removed = nodes.find((n) => n.id === nodeId)
  if (!removed) return nodes
  const fallbackParent = removed.parentId ?? null
  return nodes
    .filter((item) => item.id !== nodeId)
    .map((item) => (item.parentId === nodeId ? { ...item, parentId: fallbackParent } : item))
}
