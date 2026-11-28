import type { RoomStatus } from './api'

// Os 3 estados do sistema com as cores do padrão IFMA.
// Disponível usa o verde de "Com espaço", Ocupada o amarelo de "Enchendo" e Bloqueada o listrado de "Fechada".
export const STATUS_DETAILS: Record<
  RoomStatus,
  { label: string; roomClass: string; pill: string; swatch: string }
> = {
  available: {
    label: 'Disponível',
    roomClass: 'map-room-available',
    pill: 'bg-brand-light text-brand',
    swatch: 'rounded-[3px] bg-brand',
  },
  occupied: {
    label: 'Ocupada',
    roomClass: 'map-room-occupied',
    pill: 'bg-filling-light text-filling-text',
    swatch: 'rounded-full bg-filling',
  },
  blocked: {
    label: 'Bloqueada',
    roomClass: 'map-room-blocked',
    pill: 'bg-closed-alt text-closed-text',
    swatch: 'rounded-[3px] status-swatch-blocked',
  },
}

export const STATUS_ORDER: RoomStatus[] = ['available', 'occupied', 'blocked']

export const SECTION_LABEL = 'text-xs font-extrabold uppercase tracking-[0.14em] text-brand'
export const INPUT =
  'min-h-[44px] w-full rounded-button border border-line-strong bg-surface px-3 py-2 text-[15px] text-ink outline-none focus:border-brand'
export const LABEL = 'block space-y-2 text-sm font-semibold text-ink'
export const BUTTON_PRIMARY =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-button bg-brand px-4 py-2 text-[15px] font-bold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40'
export const BUTTON_SECONDARY =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-button border border-line-strong bg-surface px-4 py-2 text-[15px] font-semibold text-ink hover:border-ink-3 disabled:cursor-not-allowed disabled:opacity-40'
export const BUTTON_DANGER =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-button border border-ifmared bg-surface px-4 py-2 text-[15px] font-bold text-ifmared hover:bg-ifmared-light disabled:cursor-not-allowed disabled:opacity-40'
export const ALERT =
  'rounded-button border border-ifmared-line bg-ifmared-light px-4 py-2 text-sm text-ifmared-text'
