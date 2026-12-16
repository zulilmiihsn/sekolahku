'use client'

import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { type DragEvent, useId, useMemo, useRef, useState } from 'react'
import {
  buildStrukturTree,
  type GuruLike,
  getDescendantIds,
  moveStrukturNode,
  removeStrukturNode,
  reorderSiblingStrukturNode,
  type StrukturDropPlacement,
  type StrukturNode,
} from '../../utils/strukturHelpers'
import AdminStrukturTree, { type DropTargetState } from './AdminStrukturTree'
import { AdminButton, AdminFormField, AdminSelect } from './KomponenForm'

interface AdminStrukturEditorProps {
  nodes: StrukturNode[]
  guruList: GuruLike[]
  syncingGuru: boolean
  onChange: (nextNodes: StrukturNode[]) => void
  onSyncFromGuru: () => void
}

function generateNodeId(): string {
  return `str-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export default function AdminStrukturEditor({
  nodes,
  guruList,
  syncingGuru,
  onChange,
  onSyncFromGuru,
}: AdminStrukturEditorProps) {
  const guruListId = useId()
  const jabatanInputRef = useRef<HTMLInputElement | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(nodes[0]?.id ?? null)
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<DropTargetState | null>(null)
  const [showList, setShowList] = useState(false)

  const roots = useMemo(() => buildStrukturTree(nodes, guruList), [nodes, guruList])

  const activeNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) ?? nodes[0] ?? null,
    [nodes, selectedId]
  )

  const forbiddenIds = useMemo(
    () => (draggedId ? getDescendantIds(nodes, draggedId) : new Set<string>()),
    [nodes, draggedId]
  )

  const activeParentOptions = useMemo(() => {
    if (!activeNode) return []
    const forbidden = getDescendantIds(nodes, activeNode.id)
    return nodes
      .filter((candidate) => !forbidden.has(candidate.id))
      .map((candidate) => ({
        value: candidate.id,
        label: `${candidate.jabatan || 'Jabatan'} — ${candidate.nama || 'Belum diisi'}`,
      }))
  }, [nodes, activeNode])

  const activeSiblingMeta = useMemo(() => {
    if (!activeNode) return { index: 0, total: 0 }
    const siblings = nodes.filter((n) => n.parentId === activeNode.parentId)
    return {
      index: siblings.findIndex((n) => n.id === activeNode.id),
      total: siblings.length,
    }
  }, [nodes, activeNode])

  const updateNode = (id: string, patch: Partial<StrukturNode>) => {
    onChange(nodes.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const handleAddNode = (parentId: string | null) => {
    const newId = generateNodeId()
    onChange([
      ...nodes,
      {
        id: newId,
        jabatan: '',
        nama: '',
        parentId,
        foto: '',
      },
    ])
    setSelectedId(newId)
    requestAnimationFrame(() => {
      jabatanInputRef.current?.focus()
    })
  }

  const handleDeleteNode = (id: string) => {
    const next = removeStrukturNode(nodes, id)
    onChange(next)
    if (selectedId === id) {
      setSelectedId(next[0]?.id ?? null)
    }
  }

  const handleDragStart = (e: DragEvent<HTMLElement>, id: string) => {
    e.stopPropagation()
    setDraggedId(id)
    setDropTarget(null)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', id)
  }

  const handleDragOverNode = (e: DragEvent<HTMLElement>, targetId: string) => {
    e.preventDefault()
    e.stopPropagation()
    if (!draggedId || forbiddenIds.has(targetId)) {
      e.dataTransfer.dropEffect = 'none'
      if (dropTarget?.targetId === targetId) setDropTarget(null)
      return
    }
    e.dataTransfer.dropEffect = 'move'
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5
    const placement: StrukturDropPlacement =
      ratio < 0.24 ? 'before' : ratio > 0.76 ? 'after' : 'inside'

    if (dropTarget?.targetId !== targetId || dropTarget.placement !== placement) {
      setDropTarget({ targetId, placement })
    }
  }

  const handleDropNode = (e: DragEvent<HTMLElement>, targetId: string) => {
    e.preventDefault()
    e.stopPropagation()
    const sourceId = draggedId || e.dataTransfer.getData('text/plain')
    const placement = dropTarget?.targetId === targetId ? dropTarget.placement : ('inside' as const)

    if (sourceId && sourceId !== targetId) {
      const next = moveStrukturNode(nodes, sourceId, targetId, placement)
      if (next !== nodes) {
        onChange(next)
        setSelectedId(sourceId)
      }
    }
    setDraggedId(null)
    setDropTarget(null)
  }

  const handleDragOverRoot = (e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    if (!draggedId) return
    e.dataTransfer.dropEffect = 'move'
    if (dropTarget?.placement !== 'root') {
      setDropTarget({ targetId: null, placement: 'root' })
    }
  }

  const handleDropRoot = (e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    const sourceId = draggedId || e.dataTransfer.getData('text/plain')
    if (sourceId) {
      const next = moveStrukturNode(nodes, sourceId, null, 'root')
      if (next !== nodes) {
        onChange(next)
        setSelectedId(sourceId)
      }
    }
    setDraggedId(null)
    setDropTarget(null)
  }

  const handleDragEnd = () => {
    setDraggedId(null)
    setDropTarget(null)
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <AdminButton
            type="button"
            variant="outline"
            size="sm"
            icon={Plus}
            onClick={() => handleAddNode(activeNode?.id ?? null)}
          >
            Tambah Jabatan
          </AdminButton>
          <AdminButton
            type="button"
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            loading={syncingGuru}
            onClick={onSyncFromGuru}
          >
            Tarik Otomatis dari Data Guru
          </AdminButton>
        </div>
        <p className="text-xs text-slate-500">
          <span className="hidden md:inline">
            Seret kartu ke kartu lain untuk ubah atasan, ke sisi kiri/kanan untuk geser urutan, atau
            klik kartu untuk edit.
          </span>
          <span className="md:hidden">
            Ketuk kartu di bagan untuk edit, lalu gunakan tombol Kiri/Kanan atau dropdown Atasan
            Langsung.
          </span>
        </p>
      </div>

      {/* Interactive Drag-and-Drop Tree Canvas */}
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 space-y-4">
        {draggedId && (
          <button
            type="button"
            onDragOver={handleDragOverRoot}
            onDrop={handleDropRoot}
            className={`w-full rounded-xl border-2 border-dashed px-4 py-2.5 text-center text-xs font-semibold transition-colors ${
              dropTarget?.placement === 'root'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-slate-300 bg-white/80 text-slate-500'
            }`}
          >
            Lepas di sini untuk jadikan Tingkat Puncak (Pimpinan)
          </button>
        )}

        {roots.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm text-slate-500">Belum ada jabatan di bagan struktur.</p>
            <AdminButton
              type="button"
              variant="outline"
              size="sm"
              icon={Plus}
              onClick={() => handleAddNode(null)}
            >
              Buat Pimpinan Utama
            </AdminButton>
          </div>
        ) : (
          <section className="overflow-x-auto pb-2" aria-label="Bagan struktur organisasi">
            <div className="inline-flex min-w-full justify-center gap-6 pt-3">
              {roots.map((root) => (
                <AdminStrukturTree
                  key={root.id}
                  node={root}
                  selectedId={activeNode?.id ?? null}
                  draggedId={draggedId}
                  forbiddenIds={forbiddenIds}
                  dropTarget={dropTarget}
                  onSelect={setSelectedId}
                  onAddChild={handleAddNode}
                  onDragStart={handleDragStart}
                  onDragOverNode={handleDragOverNode}
                  onDropNode={handleDropNode}
                  onDragEnd={handleDragEnd}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Focused Inline Inspector for Selected Node */}
      {activeNode && (
        <div className="rounded-xl border border-primary/20 bg-white p-4 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
            <div>
              <p className="text-xs font-semibold text-primary">
                Sedang Mengedit: {activeNode.jabatan || 'Jabatan Baru'}
              </p>
              <p className="text-xs text-gray-500">
                Klik kartu lain di bagan untuk berpindah, atau tekan + pada kartu untuk menambah
                bawahan langsung.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <AdminButton
                type="button"
                variant="outline"
                size="sm"
                icon={ArrowLeft}
                disabled={activeSiblingMeta.index <= 0}
                onClick={() => onChange(reorderSiblingStrukturNode(nodes, activeNode.id, -1))}
              >
                Kiri
              </AdminButton>
              <AdminButton
                type="button"
                variant="outline"
                size="sm"
                icon={ArrowRight}
                disabled={
                  activeSiblingMeta.index === -1 ||
                  activeSiblingMeta.index >= activeSiblingMeta.total - 1
                }
                onClick={() => onChange(reorderSiblingStrukturNode(nodes, activeNode.id, 1))}
              >
                Kanan
              </AdminButton>
              <AdminButton
                type="button"
                variant="outline"
                size="sm"
                icon={Plus}
                onClick={() => handleAddNode(activeNode.id)}
              >
                Bawahan
              </AdminButton>
              <AdminButton
                type="button"
                variant="danger"
                size="sm"
                icon={Trash2}
                onClick={() => handleDeleteNode(activeNode.id)}
              >
                Hapus
              </AdminButton>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <AdminFormField label="Jabatan / Unit" required>
              <input
                ref={jabatanInputRef}
                type="text"
                value={activeNode.jabatan}
                onChange={(e) => updateNode(activeNode.id, { jabatan: e.target.value })}
                required
                placeholder="Wakil Kepala Bidang Kurikulum"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </AdminFormField>

            <AdminFormField label="Nama Pejabat (otomatis cocokkan foto Guru)" required>
              <input
                type="text"
                list={guruListId}
                value={activeNode.nama}
                onChange={(e) => updateNode(activeNode.id, { nama: e.target.value })}
                required
                placeholder="Ketik atau pilih dari data guru..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <datalist id={guruListId}>
                {guruList.map((g) => (
                  <option key={g.id} value={g.nama}>
                    {g.jabatan}
                  </option>
                ))}
              </datalist>
            </AdminFormField>

            <AdminFormField label="Atasan Langsung">
              <AdminSelect
                value={activeNode.parentId || ''}
                onChange={(v) => updateNode(activeNode.id, { parentId: v || null })}
                options={activeParentOptions}
                placeholder="— Tingkat Puncak (Pimpinan) —"
              />
            </AdminFormField>
          </div>
        </div>
      )}

      {/* Optional Collapsible Compact List (Mobile & Quick Jump) */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowList((v) => !v)}
          className="w-full px-4 py-2.5 bg-gray-50 hover:bg-gray-100/80 flex items-center justify-between text-xs font-semibold text-gray-700 transition-colors"
        >
          <span>Daftar Cepat Semua Jabatan ({nodes.length})</span>
          {showList ? (
            <ChevronUp className="w-4 h-4 text-gray-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" aria-hidden="true" />
          )}
        </button>

        {showList && (
          <ul
            aria-label="Daftar jabatan struktur organisasi"
            className="divide-y divide-gray-100 bg-white"
          >
            {nodes.map((node) => {
              const parent = nodes.find((p) => p.id === node.parentId)
              const isSelected = activeNode?.id === node.id
              return (
                <li
                  key={node.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, node.id)}
                  onDragOver={(e) => handleDragOverNode(e, node.id)}
                  onDrop={(e) => handleDropNode(e, node.id)}
                  onDragEnd={handleDragEnd}
                  className={`flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors ${
                    isSelected ? 'bg-primary/5' : 'hover:bg-gray-50'
                  }`}
                >
                  <button
                    type="button"
                    aria-current={isSelected ? 'true' : undefined}
                    onClick={() => setSelectedId(node.id)}
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                  >
                    <GripVertical
                      className="w-4 h-4 text-gray-300 flex-shrink-0 cursor-grab"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {node.jabatan || 'Jabatan belum diisi'}
                        <span className="font-normal text-gray-500">
                          {' '}
                          — {node.nama || 'Belum diisi'}
                        </span>
                      </p>
                      <p className="text-xs text-gray-400">
                        {parent ? `Di bawah: ${parent.jabatan}` : 'Tingkat Puncak (Pimpinan)'}
                      </p>
                    </div>
                  </button>
                  <AdminButton
                    type="button"
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    ariaLabel={`Hapus jabatan ${node.jabatan || 'ini'}`}
                    title="Hapus jabatan"
                    onClick={() => handleDeleteNode(node.id)}
                  />
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
