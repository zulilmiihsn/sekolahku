'use client'

import { Check, Save } from 'lucide-react'
import { AdminButton, AdminFormField, AdminInput } from './KomponenForm'

interface ProfilStatFieldProps {
  label: string
  value: number
  saving?: boolean
  saved?: boolean
  onChange: (val: number) => void
  onSave: () => void
}

/** Reusable inline-save numeric counter field for school profile statistics. */
export function ProfilStatField({
  label,
  value,
  saving = false,
  saved = false,
  onChange,
  onSave,
}: ProfilStatFieldProps) {
  return (
    <AdminFormField label={label}>
      <div className="flex items-center gap-3">
        <AdminInput
          type="number"
          min={0}
          value={value}
          onChange={(v) => onChange(Number(v) || 0)}
          className="flex-1"
        />
        <AdminButton
          onClick={onSave}
          disabled={saving}
          loading={saving}
          size="sm"
          variant="outline"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        </AdminButton>
      </div>
    </AdminFormField>
  )
}
