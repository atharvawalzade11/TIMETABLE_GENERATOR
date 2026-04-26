import React from 'react'
import { useStore } from '../store'

export default function Notification() {
  const { notification } = useStore()
  if (!notification) return null

  const colors = {
    success: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
    error: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
    warning: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
    info: 'bg-sky-500/15 border-sky-500/40 text-sky-300',
  }

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  }

  const type = notification.type || 'info'

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 toast">
      <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium shadow-xl ${colors[type]}`}>
        <span>{icons[type]}</span>
        <span>{notification.msg}</span>
      </div>
    </div>
  )
}
