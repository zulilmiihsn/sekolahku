'use client'

import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useId } from 'react'

interface AdminButtonProps {
  children?: ReactNode
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'success'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  icon?: LucideIcon
  ariaLabel?: string
  title?: string
  className?: string
}

export function AdminButton({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon: Icon,
  ariaLabel,
  title,
  className = '',
}: AdminButtonProps) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-colors active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'

  const variantClasses = {
    primary: 'bg-primary text-white hover:bg-accent focus:ring-primary shadow-sm',
    secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-slate-400',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    outline:
      'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus:ring-slate-400',
    success: 'bg-emerald-700 text-white hover:bg-emerald-800 focus:ring-emerald-600',
  }

  const sizeClasses = {
    sm: 'px-3 py-2 text-xs min-h-[36px]',
    md: 'px-4 py-2.5 text-sm min-h-[40px]',
    lg: 'px-5 py-3 text-sm min-h-[44px]',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={ariaLabel}
      title={title}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
        />
      ) : Icon ? (
        <Icon className="w-4 h-4" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  )
}

interface AdminCardProps {
  title: string
  description: string
  icon: LucideIcon
  children: ReactNode
  className?: string
}

export function AdminCard({
  title,
  description,
  icon: Icon,
  children,
  className = '',
}: AdminCardProps) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 sm:p-6 ${className}`}
    >
      <div className="flex items-start gap-3 mb-5 pb-4 border-b border-slate-100">
        <Icon
          className="w-5 h-5 text-primary mt-0.5 flex-shrink-0"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">{title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{description}</p>
        </div>
      </div>
      {children}
    </div>
  )
}

interface AdminInputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'url' | 'tel'
  value: string | number
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  required?: boolean
  min?: number
  max?: number
  step?: number
  className?: string
}

export function AdminInput({
  type = 'text',
  value,
  onChange,
  placeholder,
  disabled = false,
  required = false,
  min,
  max,
  step,
  className = '',
}: AdminInputProps) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      min={min}
      max={max}
      step={step}
      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 ${className}`}
    />
  )
}

interface AdminTextareaProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  required?: boolean
  rows?: number
  className?: string
}

export function AdminTextarea({
  value,
  onChange,
  placeholder,
  disabled = false,
  required = false,
  rows = 3,
  className = '',
}: AdminTextareaProps) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      rows={rows}
      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 resize-vertical ${className}`}
    />
  )
}

interface AdminSelectOption {
  value: string
  label: string
}

interface AdminSelectProps {
  value: string
  onChange: (value: string) => void
  options: AdminSelectOption[]
  placeholder?: string
  disabled?: boolean
  required?: boolean
  className?: string
}

export function AdminSelect({
  value,
  onChange,
  options,
  placeholder = 'Pilih opsi',
  disabled = false,
  required = false,
  className = '',
}: AdminSelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      required={required}
      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 ${className}`}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

interface AdminFormFieldProps {
  label: string
  required?: boolean
  children: ReactNode
  className?: string
}

export function AdminFormField({
  label,
  required = false,
  children,
  className = '',
}: AdminFormFieldProps) {
  const labelId = useId()
  return (
    <fieldset className={`space-y-2 ${className}`} aria-labelledby={labelId}>
      <div id={labelId} className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </div>
      {children}
    </fieldset>
  )
}
