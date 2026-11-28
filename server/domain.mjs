export const ROOM_STATUSES = Object.freeze(['available', 'occupied', 'blocked'])

export class DomainError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

function findRoom(rooms, roomId) {
  const room = rooms.find((item) => item.id === roomId)
  if (!room) {
    throw new DomainError(404, 'ROOM_NOT_FOUND', 'Sala não encontrada.')
  }
  return room
}

export function setRoomStatus(rooms, roomId, status) {
  if (!ROOM_STATUSES.includes(status)) {
    throw new DomainError(400, 'INVALID_STATUS', 'Status de sala inválido.')
  }

  const room = findRoom(rooms, roomId)
  const allowedTransitions = {
    available: ['occupied', 'blocked'],
    occupied: ['available', 'blocked'],
    blocked: ['available'],
  }

  if (room.status === status) {
    return rooms
  }

  if (!allowedTransitions[room.status]?.includes(status)) {
    throw new DomainError(
      409,
      'INVALID_STATUS_TRANSITION',
      `Não é possível alterar uma sala ${room.status} para ${status}.`,
    )
  }

  return rooms.map((item) =>
    item.id === roomId ? { ...item, status } : item,
  )
}

export const DEFAULT_MAX_CLASSES = 2
export const MAX_CLASS_NAME_LENGTH = 60
export const MAX_THEME_LENGTH = 200

// Substitui a lista de turmas que apresentam na sala. Cada turma tem seu tema.
export function setRoomClasses(rooms, roomId, classes) {
  const room = findRoom(rooms, roomId)

  if (!Array.isArray(classes)) {
    throw new DomainError(400, 'INVALID_CLASSES', 'Envie a lista de turmas da sala.')
  }

  const maxClasses = room.maxClasses ?? DEFAULT_MAX_CLASSES
  if (classes.length > maxClasses) {
    throw new DomainError(
      400,
      'TOO_MANY_CLASSES',
      `${room.name} comporta no máximo ${maxClasses} ${maxClasses === 1 ? 'turma' : 'turmas'}.`,
    )
  }

  const seen = new Set()
  const normalized = classes.map((item) => {
    const turma = typeof item?.turma === 'string' ? item.turma.trim() : ''
    const tema = typeof item?.tema === 'string' ? item.tema.trim() : ''

    if (!turma || turma.length > MAX_CLASS_NAME_LENGTH) {
      throw new DomainError(
        400,
        'INVALID_CLASS_NAME',
        `Informe o nome da turma (até ${MAX_CLASS_NAME_LENGTH} caracteres).`,
      )
    }
    if (!tema || tema.length > MAX_THEME_LENGTH) {
      throw new DomainError(
        400,
        'INVALID_CLASS_THEME',
        `Informe o tema da turma ${turma} (até ${MAX_THEME_LENGTH} caracteres).`,
      )
    }

    const key = turma.toLocaleLowerCase('pt-BR')
    if (seen.has(key)) {
      throw new DomainError(400, 'DUPLICATE_CLASS', `A turma ${turma} já está nesta sala.`)
    }
    seen.add(key)

    return { turma, tema }
  })

  return rooms.map((item) => (item.id === roomId ? { ...item, classes: normalized } : item))
}
