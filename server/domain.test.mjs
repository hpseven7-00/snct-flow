import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { DomainError, setRoomClasses, setRoomStatus } from './domain.mjs'
import { migrateLegacyRooms } from './postgres-store.mjs'

const rooms = JSON.parse(
  await readFile(new URL('./seed-data.json', import.meta.url), 'utf8'),
)

test('registra entrada e saída como mudanças simples de status', () => {
  const occupied = setRoomStatus(rooms, 'sala-01', 'occupied')
  assert.equal(occupied[0].status, 'occupied')

  const available = setRoomStatus(occupied, 'sala-01', 'available')
  assert.equal(available[0].status, 'available')
})

test('permite bloquear uma sala e reabri-la como disponível', () => {
  const occupied = setRoomStatus(rooms, 'sala-01', 'occupied')
  const blocked = setRoomStatus(occupied, 'sala-01', 'blocked')
  assert.equal(blocked[0].status, 'blocked')

  const reopened = setRoomStatus(blocked, 'sala-01', 'available')
  assert.equal(reopened[0].status, 'available')
})

test('rejeita estados inválidos e entrada em sala bloqueada', () => {
  assert.throws(() => setRoomStatus(rooms, 'sala-01', 'full'), {
    code: 'INVALID_STATUS',
  })
  assert.throws(
    () => setRoomStatus(setRoomStatus(rooms, 'sala-01', 'blocked'), 'sala-01', 'occupied'),
    { code: 'INVALID_STATUS_TRANSITION' },
  )
})

test('retorna 404 para sala inexistente e trata status repetido como idempotente', () => {
  assert.equal(setRoomStatus(rooms, 'sala-01', 'available'), rooms)
  assert.throws(
    () => setRoomStatus(rooms, 'inexistente', 'occupied'),
    (error) => error instanceof DomainError && error.status === 404,
  )
})

test('migra os dados locais antigos para os três estados', () => {
  const migrated = migrateLegacyRooms([
    {
      id: 'livre',
      name: 'Sala livre',
      local: 'Bloco 01',
      unavailable: false,
      groups: [],
      presentations: [],
    },
    {
      id: 'ocupada',
      name: 'Sala ocupada',
      local: 'Bloco 01',
      unavailable: false,
      groups: [{ size: 'Pequeno' }],
      presentations: [],
    },
    {
      id: 'bloqueada',
      name: 'Sala bloqueada',
      local: 'Bloco 01',
      unavailable: true,
      groups: [],
      presentations: [],
    },
  ])
  assert.deepEqual(migrated.map((room) => room.status), [
    'available',
    'occupied',
    'blocked',
  ])
  assert.equal('groups' in migrated[1], false)
})

test('registra as turmas da sala com seus temas', () => {
  const updated = setRoomClasses(rooms, 'sala-01', [
    { turma: ' 2º A ', tema: ' A participação das mulheres na biologia ' },
    { turma: '3º B', tema: 'A influência feminina na matemática' },
  ])
  const room = updated.find((item) => item.id === 'sala-01')
  assert.deepEqual(room.classes, [
    { turma: '2º A', tema: 'A participação das mulheres na biologia' },
    { turma: '3º B', tema: 'A influência feminina na matemática' },
  ])

  const cleared = setRoomClasses(updated, 'sala-01', [])
  assert.deepEqual(cleared.find((item) => item.id === 'sala-01').classes, [])
})

test('respeita o limite de turmas por sala', () => {
  const classes = ['1', '2', '3', '4'].map((n) => ({ turma: `Turma ${n}`, tema: `Tema ${n}` }))
  assert.throws(() => setRoomClasses(rooms, 'sala-01', classes.slice(0, 3)), {
    code: 'TOO_MANY_CLASSES',
  })
  const video = setRoomClasses(rooms, 'sala-de-video', classes)
  assert.equal(video.find((item) => item.id === 'sala-de-video').classes.length, 4)
  assert.throws(
    () => setRoomClasses(rooms, 'sala-de-video', [...classes, { turma: 'Turma 5', tema: 'Tema 5' }]),
    { code: 'TOO_MANY_CLASSES' },
  )
})

test('rejeita turmas sem nome, sem tema ou repetidas', () => {
  assert.throws(() => setRoomClasses(rooms, 'sala-01', 'texto'), { code: 'INVALID_CLASSES' })
  assert.throws(() => setRoomClasses(rooms, 'sala-01', [{ turma: ' ', tema: 'Tema' }]), {
    code: 'INVALID_CLASS_NAME',
  })
  assert.throws(() => setRoomClasses(rooms, 'sala-01', [{ turma: '2º A', tema: '' }]), {
    code: 'INVALID_CLASS_THEME',
  })
  assert.throws(
    () =>
      setRoomClasses(rooms, 'sala-01', [
        { turma: '2º A', tema: 'Tema 1' },
        { turma: '2º a', tema: 'Tema 2' },
      ]),
    { code: 'DUPLICATE_CLASS' },
  )
})
