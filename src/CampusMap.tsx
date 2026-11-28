import type { CSSProperties } from 'react'
import type { Room, RoomStatus } from './api'
import {
  BLOCK_LABELS,
  CORRIDORS,
  INTERACTIVE_ROOM_IDS,
  MAP_HEIGHT,
  MAP_WIDTH,
  SPACES,
  type CampusSpace,
} from './campusLayout'
import { STATUS_DETAILS } from './theme'
import { IfmaMark, MapPinIcon, StatusSwatch } from './ui'

const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' })

// Converte as coordenadas da planta em porcentagens, para o mapa escalar com o container.
function placement(space: { x: number; y: number; width?: number; height?: number }): CSSProperties {
  return {
    left: `${(space.x / MAP_WIDTH) * 100}%`,
    top: `${(space.y / MAP_HEIGHT) * 100}%`,
    ...(space.width !== undefined ? { width: `${(space.width / MAP_WIDTH) * 100}%` } : {}),
    ...(space.height !== undefined ? { height: `${(space.height / MAP_HEIGHT) * 100}%` } : {}),
  }
}

export function CampusMap({
  rooms,
  selectedRoomId,
  statusFilter,
  onSelect,
}: {
  rooms: Room[]
  selectedRoomId: string
  statusFilter: RoomStatus | null
  onSelect: (roomId: string) => void
}) {
  const roomsById = new Map(rooms.map((room) => [room.id, room]))
  const availableNow = rooms
    .filter((room) => room.status === 'available')
    .sort((a, b) => collator.compare(a.name, b.name))
    .slice(0, 3)

  return (
    <>
      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <div
          className="campus-map relative min-w-[680px] rounded-panel border border-block-line bg-block"
          style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}
        >
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            aria-hidden="true"
          >
            {CORRIDORS.map((corridor, index) => (
              <line
                key={index}
                x1={corridor.from[0]}
                y1={corridor.from[1]}
                x2={corridor.to[0]}
                y2={corridor.to[1]}
                stroke="#DCE6DF"
                strokeWidth={corridor.width}
                strokeLinecap="round"
              />
            ))}
          </svg>

          {BLOCK_LABELS.map((block) => (
            <span
              key={block.name}
              className="campus-map-label absolute flex items-center gap-1.5 font-extrabold uppercase tracking-[0.12em] text-ink-3"
              style={placement(block)}
            >
              <IfmaMark />
              {block.name}
            </span>
          ))}

          {SPACES.map((space) => {
            const room = INTERACTIVE_ROOM_IDS.has(space.id) ? roomsById.get(space.id) : undefined
            return room ? (
              <MapRoom
                key={space.id}
                space={space}
                room={room}
                isSelected={room.id === selectedRoomId}
                isDimmed={statusFilter !== null && room.status !== statusFilter}
                onSelect={onSelect}
              />
            ) : (
              <StaticSpace key={space.id} space={space} />
            )
          })}
        </div>
      </div>

      <div className="mt-5">
        <h3 className="text-[17px] font-extrabold text-ink">Salas disponíveis agora</h3>
        {availableNow.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {availableNow.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => onSelect(room.id)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-button border border-brand-tintLine bg-brand-tint px-4 text-sm font-semibold text-brand-dark hover:border-brand"
              >
                <StatusSwatch status="available" />
                {room.name}
                <span className="font-normal text-ink-3">· {room.local}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-ink-3">Nenhuma sala disponível agora.</p>
        )}
      </div>
    </>
  )
}

// Espaços de referência (sem status): blocos, áreas comuns, entrada e estacionamento.
function StaticSpace({ space }: { space: CampusSpace }) {
  const kindClass: Record<CampusSpace['kind'], string> = {
    room: 'border border-line-strong bg-surface text-ink-3',
    block: 'border border-line-strong bg-closed-alt text-ink-2',
    common: 'border border-line-strong bg-surface text-ink-2',
    entrance: 'border border-brand-tintLine bg-brand-light text-brand-dark',
    outdoor: 'border border-dashed border-line-strong bg-transparent text-ink-3',
  }

  return (
    <div
      className={`campus-map-space absolute flex flex-col items-center justify-center gap-1 rounded-room p-1 text-center font-semibold ${kindClass[space.kind]}`}
      style={placement(space)}
    >
      {space.kind === 'entrance' && <MapPinIcon />}
      <span className="leading-tight">{space.name}</span>
    </div>
  )
}

function MapRoom({
  space,
  room,
  isSelected,
  isDimmed,
  onSelect,
}: {
  space: CampusSpace
  room: Room
  isSelected: boolean
  isDimmed: boolean
  onSelect: (roomId: string) => void
}) {
  const status = STATUS_DETAILS[room.status]

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      aria-label={`${room.name}, ${status.label}, ${room.local}`}
      title={`${room.name} · ${status.label}`}
      onClick={() => onSelect(room.id)}
      style={placement(space)}
      className={[
        'map-room campus-map-room absolute flex flex-col items-center justify-center gap-0.5 rounded-room p-1 text-center',
        status.roomClass,
        isSelected ? 'map-room-selected z-10' : '',
        isDimmed ? 'map-room-dimmed' : '',
      ].join(' ')}
    >
      <span className="campus-map-room-name font-extrabold leading-none">{space.shortLabel ?? room.name}</span>
      <span className="campus-map-room-status font-bold leading-none">{status.label}</span>
    </button>
  )
}
