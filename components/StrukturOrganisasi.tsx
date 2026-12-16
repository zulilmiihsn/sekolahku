'use client'

import { Printer } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import {
  buildStrukturTree,
  type GuruLike,
  type StrukturNode,
  type StrukturTreeNode,
} from '../app/utils/strukturHelpers'
import {
  formatDateID,
  getInitials,
  isSafeUrl,
  shouldUnoptimizeImage,
} from '../app/utils/urlHelpers'
import SchoolLetterhead, {
  type LetterheadIdentity,
  type LetterheadKontak,
} from './SchoolLetterhead'

interface StrukturOrganisasiProps {
  nodes: StrukturNode[]
  guruList?: GuruLike[]
  siteName?: string
  identitas?: LetterheadIdentity
  kontak?: LetterheadKontak
  compact?: boolean
  academicYear?: number
}

function OrgCard({
  node,
  compact,
  fullWidth,
}: {
  node: StrukturTreeNode
  compact?: boolean
  fullWidth?: boolean
}) {
  const isRoot = node.depth === 0
  const isTierOne = node.depth === 1
  const safePhoto = isSafeUrl(node.foto) ? node.foto : null
  const isUnoptimized = safePhoto ? shouldUnoptimizeImage(safePhoto) : false

  return (
    <div
      className={`rounded-xl text-left transition-colors ${
        fullWidth ? 'w-full p-4' : compact ? 'w-48 p-3' : 'w-60 p-4 print:w-48 print:p-3'
      } ${
        isRoot
          ? 'bg-brand-dark text-white border border-brand-dark shadow-md'
          : isTierOne
            ? 'bg-white text-slate-900 border border-slate-200 border-t-[3px] border-t-primary shadow-sm'
            : 'bg-white text-slate-900 border border-slate-200 shadow-sm'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`relative rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center font-bold ${
            compact ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-xs'
          } ${isRoot ? 'bg-white/15 text-white' : 'bg-primary/10 text-primary'}`}
        >
          {safePhoto ? (
            <Image
              src={safePhoto}
              alt={node.nama}
              fill
              unoptimized={isUnoptimized}
              sizes="40px"
              className="object-cover"
            />
          ) : (
            <span>{getInitials(node.nama) || 'SM'}</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p
            className={`font-semibold leading-snug ${compact ? 'text-[11px]' : 'text-xs'} ${
              isRoot ? 'text-sky-200' : 'text-primary'
            }`}
          >
            {node.jabatan}
          </p>
          <p
            className={`font-bold leading-snug mt-0.5 break-words ${
              compact ? 'text-xs' : 'text-sm'
            } ${isRoot ? 'text-white' : 'text-slate-900'}`}
          >
            {node.nama}
          </p>
        </div>
      </div>
    </div>
  )
}

function DesktopTreeBranch({ node, compact }: { node: StrukturTreeNode; compact?: boolean }) {
  const count = node.children.length
  const stemHeight = compact ? 'h-5' : 'h-7'
  const childPadTop = compact ? 'pt-5' : 'pt-7'
  const childPadX = compact ? 'px-2' : 'px-3'

  return (
    <div className="flex flex-col items-center">
      <OrgCard node={node} compact={compact} />

      {count > 0 && (
        <>
          <div className={`w-px ${stemHeight} bg-slate-300`} aria-hidden="true" />
          <ul className="flex items-start justify-center">
            {node.children.map((child, idx) => {
              const isFirst = idx === 0
              const isLast = idx === count - 1
              return (
                <li
                  key={child.id}
                  className={`relative flex flex-col items-center ${childPadX} ${childPadTop}`}
                >
                  {/* Vertical drop stem to child center */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 left-1/2 -translate-x-1/2 w-px ${stemHeight} bg-slate-300`}
                  />

                  {/* Orthogonal crossbar connecting sibling centers */}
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

                  <DesktopTreeBranch node={child} compact={compact} />
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}

function MobileTreeBranch({ node }: { node: StrukturTreeNode }) {
  return (
    <li className="space-y-2.5">
      <div className="w-full max-w-sm">
        <OrgCard node={node} fullWidth />
      </div>
      {node.children.length > 0 && (
        <ul className="ml-3 pl-3 sm:ml-5 sm:pl-4 border-l-2 border-slate-200 space-y-2.5">
          {node.children.map((child) => (
            <MobileTreeBranch key={child.id} node={child} />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function StrukturOrganisasi({
  nodes,
  guruList = [],
  siteName = 'Sekolah',
  identitas,
  kontak,
  compact = false,
  academicYear,
}: StrukturOrganisasiProps) {
  const roots = useMemo(() => buildStrukturTree(nodes, guruList), [nodes, guruList])
  const [printDate, setPrintDate] = useState('')
  const [clientYear, setClientYear] = useState<number | null>(academicYear ?? null)

  useEffect(() => {
    const now = new Date()
    setPrintDate(formatDateID(now))
    if (!academicYear) setClientYear(now.getFullYear())
  }, [academicYear])

  const displayYear = academicYear ?? clientYear

  if (roots.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
        Belum ada susunan struktur organisasi yang dikonfigurasi.
      </div>
    )
  }

  return (
    <section
      aria-labelledby={compact ? undefined : 'struktur-organisasi-heading'}
      className="space-y-6 print:space-y-4"
    >
      {/* Official School Letterhead (visible in printed / downloaded PDF document) */}
      {!compact && (
        <SchoolLetterhead
          siteName={siteName}
          identitas={identitas}
          kontak={kontak}
          documentTitle="Susunan Struktur Organisasi"
          documentSubtitle={
            displayYear ? `Tahun Ajaran ${displayYear}/${displayYear + 1}` : undefined
          }
          className="hidden print:block"
        />
      )}

      {!compact && (
        <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-1 h-7 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="struktur-organisasi-heading"
                className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
              >
                Susunan Struktur Organisasi
              </h2>
              {siteName && (
                <p className="text-sm text-slate-500 mt-0.5">
                  Tata kelola kepemimpinan dan koordinasi unit kerja {siteName}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-primary/50 hover:text-primary text-xs font-semibold transition-colors active:scale-[0.98] self-start sm:self-auto"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Unduh / Cetak Bagan (PDF)
          </button>
        </div>
      )}

      {/* Desktop & Print Auto-Balanced Tree Canvas */}
      <div
        className={`hidden md:block print:block rounded-2xl border border-slate-200/80 bg-slate-50/70 overflow-x-auto print:overflow-visible print:border-0 print:bg-white print:p-2 ${
          compact ? 'p-5' : 'p-8 lg:p-10'
        }`}
      >
        <div className="inline-flex min-w-full justify-center gap-8">
          {roots.map((root) => (
            <DesktopTreeBranch key={root.id} node={root} compact={compact} />
          ))}
        </div>
      </div>

      {/* Mobile Indented Tree (hidden when printing so desktop hierarchy prints cleanly) */}
      <div className="md:hidden print:hidden rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
        <ul className="space-y-4">
          {roots.map((root) => (
            <MobileTreeBranch key={root.id} node={root} />
          ))}
        </ul>
      </div>

      {/* Official Print Signature & Document Stamp Footer */}
      {!compact && (
        <footer className="hidden print:flex items-end justify-between gap-8 pt-6 mt-4 border-t border-slate-200 text-xs text-slate-600">
          <div className="space-y-1">
            <p className="font-semibold text-slate-800">{siteName}</p>
            <p>Dokumen resmi dicetak pada {printDate}</p>
          </div>
          <div className="text-center min-w-[200px]">
            <p>Mengetahui,</p>
            <p className="font-semibold text-slate-800">
              {identitas?.kepsekJabatan || 'Kepala Sekolah'}
            </p>
            <div className="h-14" aria-hidden="true" />
            <p className="font-bold text-slate-900 border-b border-slate-700 pb-0.5">
              {identitas?.kepsekNama || roots[0]?.nama || 'Kepala Sekolah'}
            </p>
          </div>
        </footer>
      )}
    </section>
  )
}
