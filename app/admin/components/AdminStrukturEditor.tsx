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
import Image from 'next/image'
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
  type StrukturTreeNode,
} from '../../utils/strukturHelpers'
import { AdminButton, AdminFormField, AdminSelect } from './KomponenForm'

interface AdminStrukturEditorProps {
  nodes: StrukturNode[]
  guruList: GuruLike[]
  syncingGuru: boolean
  onChange: (nextNodes: StrukturNode[]) => void
  onSyncFromGuru: () => void
}

interface DropTargetState {
  targetId: string | null
  placement: StrukturDropPlacement
}

function generateNodeId(): string {
  return `str-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => w && !w.endsWith('.'))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
}

function isSafeImage(url?: string): url is string {
  if (!url) return false
  const t = url.trim()
  return t.startsWith('/') || t.startsWith('https://') || t.startsWith('http://')
}

interface InteractiveBranchProps {
  node: StrukturTreeNode
  selectedId: string | null
  draggedId: string | null
  forbiddenIds: Set<string>
  dropTarget: DropTargetState | null
  onSelect: (id: string) => void
  onAddChild: (parentId: string) => void
  onDragStart: (e: DragEvent<HTMLDivElement>, id: string) => void
  onDragOverNode: (e: DragEvent<HTMLDivElement>, id: string) => void
  onDropNode: (e: DragEvent<HTMLDivElement>, id: string) => void
  onDragEnd: () => void
}

function InteractiveTreeBranch({
  node,
  selectedId,
  draggedId,
  forbiddenIds,
  dropTarget,
  onSelect,
  onAddChild,
  onDragStart,
  onDragOverNode,
  onDropNode,
  onDragEnd,
}: InteractiveBranchProps) {
  const count = node.children.length
  const isRoot = node.depth === 0
  const isTierOne = node.depth === 1
  const isSelected = selectedId === node.id
  const isForbidden = draggedId !== null && forbiddenIds.has(node.id)
  const isDragged = draggedId === node.id
  const activePlacement = dropTarget?.targetId === node.id ? dropTarget.placement : null
  const safePhoto = isSafeImage(node.foto) ? node.foto : null
  const isUnoptimized = safePhoto
    ? !safePhoto.startsWith('/') && !safePhoto.includes('.supabase.co')
    : false

  return (
    <div className="flex flex-col items-center">
      <div
        role="treeitem"
        aria-selected={isSelected}
        tabIndex={0}
        draggable
        onDragStart={(e) => onDragStart(e, node.id)}
        onDragOver={(e) => onDragOverNode(e, node.id)}
        onDrop={(e) => onDropNode(e, node.id)}
        onDragEnd={onDragEnd}
        className={`relative group rounded-xl w-52 transition-all select-none ${
          isRoot
            ? 'bg-brand-dark text-white border border-brand-dark shadow-md'
            : isTierOne
              ? 'bg-white text-slate-900 border border-slate-200 border-t-[3px] border-t-primary shadow-sm'
              : 'bg-white text-slate-900 border border-slate-200 shadow-sm'
        } ${isSelected ? 'ring-2 ring-primary ring-offset-2' : ''} ${
          isDragged
            ? 'opacity-40 scale-95'
            : isForbidden
              ? 'opacity-50'
              : 'cursor-grab active:cursor-grabbing'
        } ${activePlacement === 'inside' ? 'ring-2 ring-sky-500 ring-offset-2 scale-[1.02]' : ''}`}
      >
        {/* Left sibling insertion bar */}
        {activePlacement === 'before' && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-2.5 top-1 bottom-1 w-1 rounded-full bg-primary"
          />
        )}

        {/* Right sibling insertion bar */}
        {activePlacement === 'after' && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-2.5 top-1 bottom-1 w-1 rounded-full bg-primary"
          />
        )}

        {/* Drop action hint badge */}
        {activePlacement && (
          <span className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-white shadow">
            {activePlacement === 'inside'
              ? 'Jadikan bawahan'
              : activePlacement === 'before'
                ? 'Pindah ke kiri'
                : 'Pindah ke kanan'}
          </span>
        )}

        <button
          type="button"
          onClick={() => onSelect(node.id)}
          className="w-full p-3 pr-8 text-left flex items-start gap-2.5 rounded-xl focus:outline-none"
        >
          <GripVertical
            className={`w-3.5 h-3.5 mt-1 flex-shrink-0 ${
              isRoot ? 'text-white/50' : 'text-slate-300 group-hover:text-slate-500'
            }`}
            aria-hidden="true"
          />
          <div
            className={`relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center text-[11px] font-bold ${
              isRoot ? 'bg-white/15 text-white' : 'bg-primary/10 text-primary'
            }`}
          >
            {safePhoto ? (
              <Image
                src={safePhoto}
                alt={node.nama || node.jabatan}
                fill
                unoptimized={isUnoptimized}
                sizes="32px"
                className="object-cover"
              />
            ) : (
              <span>{getInitials(node.nama) || 'SM'}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className={`text-[11px] font-semibold leading-snug break-words ${
                isRoot ? 'text-sky-200' : 'text-primary'
              }`}
            >
              {node.jabatan || 'Jabatan belum diisi'}
            </p>
            <p
              className={`text-xs font-bold leading-snug mt-0.5 break-words ${
                isRoot ? 'text-white' : 'text-slate-900'
              }`}
            >
              {node.nama || 'Nama belum diisi'}
            </p>
          </div>
        </button>

        {/* Quick add subordinate button */}
        <button
          type="button"
          onClick={() => onAddChild(node.id)}
          aria-label={`Tambah bawahan untuk ${node.jabatan || 'jabatan ini'}`}
          title="Tambah bawahan langsung"
          className={`absolute right-2 top-2 w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
            isRoot
              ? 'text-white/70 hover:text-white hover:bg-white/15'
              : 'text-slate-400 hover:text-primary hover:bg-primary/10'
          }`}
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {count > 0 && (
        <>
          <div className="w-px h-5 bg-slate-300" aria-hidden="true" />
          <ul className="flex items-start justify-center">
            {node.children.map((child, idx) => {
              const isFirst = idx === 0
              const isLast = idx === count - 1
              return (
                <li key={child.id} className="relative flex flex-col items-center px-2 pt-5">
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-5 bg-slate-300"
                  />
                  {count > 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-0 h-px bg-slate-300 ${
                        isFirst
                          ? 'left-1/2 right-0'
                          : isLast
                            ? 'left-0 right-1/2'
                            : 'left-0 right-0'
                      }`}
                    />
                  )}
                  <InteractiveTreeBranch
                    node={child}
                    selectedId={selectedId}
                    draggedId={draggedId}
                    forbiddenIds={forbiddenIds}
                    dropTarget={dropTarget}
                    onSelect={onSelect}
                    onAddChild={onAddChild}
                    onDragStart={onDragStart}
                    onDragOverNode={onDragOverNode}
                    onDropNode={onDropNode}
                    onDragEnd={onDragEnd}
                  />
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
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

  const handleDragStart = (e: DragEvent<HTMLDivElement>, id: string) => {
    e.stopPropagation()
    setDraggedId(id)
    setDropTarget(null)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', id)
  }

  const handleDragOverNode = (e: DragEvent<HTMLDivElement>, targetId: string) => {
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

  const handleDropNode = (e: DragEvent<HTMLDivElement>, targetId: string) => {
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
          <div className="overflow-x-auto pb-2" role="tree" aria-label="Bagan struktur organisasi">
            <div className="inline-flex min-w-full justify-center gap-6 pt-3">
              {roots.map((root) => (
                <InteractiveTreeBranch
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
          </div>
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
          <div
            role="listbox"
            aria-label="Daftar jabatan struktur organisasi"
            className="divide-y divide-gray-100 bg-white"
          >
            {nodes.map((node) => {
              const parent = nodes.find((p) => p.id === node.parentId)
              const isSelected = activeNode?.id === node.id
              return (
                <div
                  key={node.id}
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={0}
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
                    onClick={() => handleDeleteNode(node.id)}
                  />
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
