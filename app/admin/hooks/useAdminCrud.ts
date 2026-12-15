/**
 * Client hook encapsulating the state and actions shared by every
 * admin CRUD panel (load, create, update, delete, alerts), so panel
 * components only declare their fields and endpoints.
 */
'use client'

import { useCallback, useEffect, useState } from 'react'
import { logError } from '../../utils/logger'
import { adminFetch, adminJsonInit } from '../utils/adminApi'

export interface CrudAlert {
  type: 'success' | 'error'
  text: string
}

interface UseAdminCrudOptions {
  endpoint: string
  /** Optional override URL for list GET requests (e.g. `/api/program?all=1`). */
  listEndpoint?: string
  resourceLabel: string
  /** Delete strategy: query (?id=), path (/:id), or json body ({ id }). */
  deleteMode?: 'query' | 'path' | 'body'
  /** Update HTTP method: PUT (default) or path PUT (/:id). */
  updateMode?: 'put' | 'path-put' | 'post'
}

/**
 * Generic state machine for admin list-CRUD modules.
 * Standardizes fetching, double-submit prevention, error logging, and feedback alerts.
 */
export function useAdminCrud<T extends { id: number | string }>({
  endpoint,
  listEndpoint,
  resourceLabel,
  deleteMode = 'query',
  updateMode = 'put',
}: UseAdminCrudOptions) {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [alert, setAlert] = useState<CrudAlert | null>(null)

  const refresh = useCallback(async () => {
    try {
      const json = await adminFetch<unknown>(
        listEndpoint || endpoint,
        undefined,
        `Gagal memuat ${resourceLabel}`
      )
      const data = (json as { data?: unknown } | null)?.data
      const list = Array.isArray(json) ? json : Array.isArray(data) ? data : []
      setItems(list as T[])
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      logError(`Error fetching ${resourceLabel}`, message, 'ADMIN')
      setAlert({ type: 'error', text: message })
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [endpoint, listEndpoint, resourceLabel])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const saveItem = useCallback(
    async (payload: Record<string, unknown>, editId?: number | string | null): Promise<boolean> => {
      if (saving) return false
      setSaving(true)
      setAlert(null)

      try {
        let url = endpoint
        let method: 'POST' | 'PUT' = 'POST'
        let body: Record<string, unknown> = payload

        if (editId !== undefined && editId !== null) {
          if (updateMode === 'path-put') {
            url = `${endpoint}/${editId}`
            method = 'PUT'
          } else if (updateMode === 'post') {
            method = 'POST'
            body = { id: editId, ...payload }
          } else {
            method = 'PUT'
            body = { id: editId, ...payload }
          }
        }

        await adminFetch(url, adminJsonInit(method, body), `Gagal menyimpan ${resourceLabel}!`)

        await refresh()
        setAlert({
          type: 'success',
          text: editId
            ? `${resourceLabel} berhasil diperbarui!`
            : `${resourceLabel} berhasil ditambahkan!`,
        })
        return true
      } catch (error) {
        logError(
          `Error saving ${resourceLabel}`,
          error instanceof Error ? error.message : String(error),
          'ADMIN'
        )
        setAlert({
          type: 'error',
          text: error instanceof Error ? error.message : `Gagal menyimpan ${resourceLabel}!`,
        })
        return false
      } finally {
        setSaving(false)
      }
    },
    [endpoint, refresh, resourceLabel, saving, updateMode]
  )

  const deleteItem = useCallback(
    async (id: number | string): Promise<boolean> => {
      if (deleteLoading) return false
      setDeleteLoading(true)
      setAlert(null)

      try {
        let url = endpoint
        const init: RequestInit = { method: 'DELETE' }

        if (deleteMode === 'query') {
          url = `${endpoint}?id=${encodeURIComponent(String(id))}`
        } else if (deleteMode === 'path') {
          url = `${endpoint}/${encodeURIComponent(String(id))}`
        } else {
          init.headers = { 'Content-Type': 'application/json' }
          init.body = JSON.stringify({ id })
        }

        await adminFetch(url, init, `Gagal menghapus ${resourceLabel}!`)

        await refresh()
        setAlert({ type: 'success', text: `${resourceLabel} berhasil dihapus!` })
        return true
      } catch (error) {
        logError(
          `Error deleting ${resourceLabel}`,
          error instanceof Error ? error.message : String(error),
          'ADMIN'
        )
        setAlert({
          type: 'error',
          text: error instanceof Error ? error.message : `Gagal menghapus ${resourceLabel}!`,
        })
        return false
      } finally {
        setDeleteLoading(false)
      }
    },
    [deleteLoading, deleteMode, endpoint, refresh, resourceLabel]
  )

  return {
    items,
    setItems,
    loading,
    saving,
    deleteLoading,
    alert,
    setAlert,
    refresh,
    saveItem,
    deleteItem,
  }
}
