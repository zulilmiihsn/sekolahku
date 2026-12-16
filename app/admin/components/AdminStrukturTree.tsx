'use client'

import { GripVertical, Plus } from 'lucide-react'
import Image from 'next/image'
import type { DragEvent } from 'react'
import type { StrukturDropPlacement, StrukturTreeNode } from '../../utils/strukturHelpers'
import { getInitials, isSafeUrl, shouldUnoptimizeImage } from '../../utils/urlHelpers'

export interface DropTargetState {
  targetId: string | null
  placement: StrukturDropPlacement
}

interface InteractiveBranchProps {
  node: StrukturTreeNode
  selectedId: string | null
  draggedId: string | null
  forbiddenIds: Set<string>
  dropTarget: DropTargetState | null
  onSelect: (id: string) => void
  onAddChild: (parentId: string) => void
  onDragStart: (e: DragEvent<HTMLElement>, id: string) => void
  onDragOverNode: (e: DragEvent<HTMLElement>, id: string) => void
  onDropNode: (e: DragEvent<HTMLElement>, id: string) => void
  onDragEnd: () => void
}

export default function AdminStrukturTree({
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
  const safePhoto = isSafeUrl(node.foto) ? node.foto : null
  const isUnoptimized = safePhoto ? shouldUnoptimizeImage(safePhoto) : false

  return (
    <div className="flex flex-col items-center">
      <article
        aria-label={`${node.jabatan || 'Jabatan'} — ${node.nama || 'Belum diisi'}`}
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
        {activePlacement === 'before' && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-2.5 top-1 bottom-1 w-1 rounded-full bg-primary"
          />
        )}

        {activePlacement === 'after' && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-2.5 top-1 bottom-1 w-1 rounded-full bg-primary"
          />
        )}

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
          aria-pressed={isSelected}
          onClick={() => onSelect(node.id)}
          className="w-full p-3 pr-8 text-left flex items-start gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
      </article>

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
                  <AdminStrukturTree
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
