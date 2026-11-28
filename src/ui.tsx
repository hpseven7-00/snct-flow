import type { ReactNode } from 'react'
import type { RoomStatus } from './api'
import { STATUS_DETAILS } from './theme'

export function StatusSwatch({ status, size = 'h-3 w-3' }: { status: RoomStatus; size?: string }) {
  return <span aria-hidden="true" className={`inline-block shrink-0 ${size} ${STATUS_DETAILS[status].swatch}`} />
}

// Símbolo inspirado na logo: 1 círculo vermelho + 3 quadrados verdes em grade 2×2.
export function IfmaMark() {
  return (
    <span aria-hidden="true" className="grid shrink-0 grid-cols-2 gap-[2px]">
      <span className="h-[7px] w-[7px] rounded-full bg-ifmared" />
      <span className="h-[7px] w-[7px] rounded-[2px] bg-brand-ifma" />
      <span className="h-[7px] w-[7px] rounded-[2px] bg-brand-ifma" />
      <span className="h-[7px] w-[7px] rounded-[2px] bg-brand-ifma" />
    </span>
  )
}

function LineIcon({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function MapPinIcon() {
  return (
    <LineIcon>
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </LineIcon>
  )
}

export function LockIcon() {
  return (
    <LineIcon>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </LineIcon>
  )
}

export function UnlockIcon() {
  return (
    <LineIcon>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 7.5-2" />
    </LineIcon>
  )
}

export function LogInIcon() {
  return (
    <LineIcon>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
    </LineIcon>
  )
}

export function LogOutIcon() {
  return (
    <LineIcon>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </LineIcon>
  )
}

export function PlusIcon() {
  return (
    <LineIcon size={16}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </LineIcon>
  )
}

export function PencilIcon() {
  return (
    <LineIcon size={16}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </LineIcon>
  )
}

export function TrashIcon() {
  return (
    <LineIcon size={16}>
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    </LineIcon>
  )
}

export function UsersIcon() {
  return (
    <LineIcon>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.9" />
      <path d="M16 3.1a4 4 0 0 1 0 7.8" />
    </LineIcon>
  )
}
