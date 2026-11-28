// Fotos das salas: arquivos em src/assets/salas/ com o id da sala como nome
// (ex.: sala-01.jpg, sala-de-video.webp). O Vite inclui todos automaticamente.
const photoModules = import.meta.glob<string>('./assets/salas/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  import: 'default',
})

const PHOTOS_BY_ROOM_ID = new Map(
  Object.entries(photoModules).map(([path, url]) => {
    const fileName = path.split('/').pop() ?? ''
    return [fileName.replace(/\.[^.]+$/, '').toLowerCase(), url]
  }),
)

export function RoomPhoto({ roomId, roomName }: { roomId: string; roomName: string }) {
  const url = PHOTOS_BY_ROOM_ID.get(roomId.toLowerCase())

  return (
    <div className="px-5 pb-5 sm:px-6 sm:pb-6">
      {url ? (
        <img
          src={url}
          alt={`Foto da ${roomName}`}
          loading="lazy"
          className="aspect-video w-full rounded-card border border-line object-cover"
        />
      ) : (
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-line-strong bg-page p-4 text-center">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-ink-3"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
          </svg>
          <p className="text-sm font-semibold text-ink-2">Foto da sala em breve</p>
          <p className="text-xs text-ink-3">
            Adicione <code className="rounded bg-surface px-1 py-0.5">src/assets/salas/{roomId}.jpg</code>
          </p>
        </div>
      )}
    </div>
  )
}
