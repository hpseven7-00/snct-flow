// Planta do campus SNCT, gerada a partir de mapa-campus-snct.json.
// Coordenadas em px no sistema 1315 × 1052 (canto superior esquerdo).

export const MAP_WIDTH = 1315
export const MAP_HEIGHT = 1052

export type SpaceKind = 'room' | 'block' | 'common' | 'entrance' | 'outdoor'

export type CampusSpace = {
  id: string
  name: string
  kind: SpaceKind
  x: number
  y: number
  width: number
  height: number
  /** Rótulo curto exibido dentro das salas clicáveis. */
  shortLabel?: string
}

/** Salas cujo status pode ser alterado pelos monitores (precisam existir na API). */
export const INTERACTIVE_ROOM_IDS = new Set([
  'sala-01',
  'sala-02',
  'sala-03',
  'sala-04',
  'sala-05',
  'sala-06',
  'sala-07',
  'sala-08',
  'sala-09',
  'sala-10',
  'sala-de-video',
  'sala-zoo',
])

export const BLOCK_LABELS = [
  { name: 'Bloco 01', x: 103, y: 244 },
  { name: 'Bloco 02', x: 408, y: 300 },
  { name: 'Bloco 03', x: 666, y: 20 },
  { name: 'Bloco 04', x: 854, y: 364 },
]

export const SPACES: CampusSpace[] = [
  { id: 'bloco-adm', name: 'Bloco ADM', kind: 'block', x: 99, y: 272, width: 135, height: 345 },
  { id: 'lanchonete', name: 'Lanchonete', kind: 'common', x: 388, y: 348, width: 158, height: 87 },
  { id: 'refeitorio', name: 'Refeitório', kind: 'common', x: 388, y: 444, width: 158, height: 94 },
  { id: 'biblioteca', name: 'Biblioteca', kind: 'common', x: 322, y: 596, width: 290, height: 75 },
  { id: 'bloco-adm-2', name: 'Bloco ADM 2', kind: 'block', x: 281, y: 727, width: 455, height: 92 },
  { id: 'sala-de-video', name: 'Sala de Vídeo', shortLabel: 'Vídeo', kind: 'room', x: 553, y: 53, width: 248, height: 106 },
  { id: 'geoprocessamento', name: 'Geoprocessamento', kind: 'common', x: 854, y: 39, width: 255, height: 101 },
  { id: 'sala-01', name: 'Sala 01', shortLabel: '01', kind: 'room', x: 524, y: 196, width: 142, height: 80 },
  { id: 'sala-02', name: 'Sala 02', shortLabel: '02', kind: 'room', x: 682, y: 196, width: 135, height: 80 },
  { id: 'sala-03', name: 'Sala 03', shortLabel: '03', kind: 'room', x: 851, y: 196, width: 124, height: 80 },
  { id: 'sala-04', name: 'Sala 04', shortLabel: '04', kind: 'room', x: 983, y: 196, width: 126, height: 80 },
  { id: 'sala-05', name: 'Sala 05', shortLabel: '05', kind: 'room', x: 1165, y: 303, width: 130, height: 80 },
  { id: 'sala-06', name: 'Sala 06', shortLabel: '06', kind: 'room', x: 1165, y: 116, width: 130, height: 80 },
  { id: 'sala-07', name: 'Sala 07', shortLabel: '07', kind: 'room', x: 1002, y: 396, width: 127, height: 94 },
  { id: 'sala-08', name: 'Sala 08', shortLabel: '08', kind: 'room', x: 854, y: 396, width: 125, height: 94 },
  { id: 'sala-09', name: 'Sala 09', shortLabel: '09', kind: 'room', x: 1002, y: 521, width: 127, height: 103 },
  { id: 'sala-10', name: 'Sala 10', shortLabel: '10', kind: 'room', x: 854, y: 521, width: 125, height: 103 },
  { id: 'sala-zoo', name: 'Sala Zoo', shortLabel: 'Zoo', kind: 'room', x: 612, y: 976, width: 168, height: 61 },
  { id: 'hall-de-entrada', name: 'Hall de Entrada', kind: 'entrance', x: 20, y: 639, width: 214, height: 197 },
  { id: 'estacionamento', name: 'Estacionamento', kind: 'outdoor', x: 281, y: 880, width: 455, height: 88 },
]

export const CORRIDORS: { from: [number, number]; to: [number, number]; width: number }[] = [
  { from: [833, 62], to: [833, 623], width: 17 },
  { from: [553, 504], to: [1195, 504], width: 18 },
  { from: [541, 434], to: [833, 284], width: 16 },
  { from: [255, 862], to: [255, 967], width: 24 },
  { from: [616, 507], to: [616, 569], width: 15 },
  { from: [245, 568], to: [613, 568], width: 22 },
  { from: [249, 701], to: [769, 701], width: 16 },
  { from: [254, 587], to: [254, 692], width: 25 },
  { from: [838, 286], to: [1170, 286], width: 17 },
  { from: [1172, 223], to: [1172, 285], width: 15 },
]
