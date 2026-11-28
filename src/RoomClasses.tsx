import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Room, RoomClass } from './api'
import { ALERT, BUTTON_PRIMARY, BUTTON_SECONDARY, INPUT } from './theme'
import { PencilIcon, PlusIcon, TrashIcon } from './ui'

const MAX_CLASS_NAME_LENGTH = 60
const MAX_THEME_LENGTH = 200

function plural(count: number) {
  return count === 1 ? 'turma' : 'turmas'
}

/**
 * Turmas que apresentam na sala selecionada, cada uma com seu tema.
 * Use `key={room.id}` no componente para descartar a edição ao trocar de sala.
 */
export function RoomClasses({
  room,
  onSave,
}: {
  room: Room
  onSave: (classes: RoomClass[]) => Promise<void>
}) {
  const [draft, setDraft] = useState<RoomClass[] | null>(null)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const classes = room.classes ?? []
  const maxClasses = room.maxClasses ?? 2
  const isEditing = draft !== null

  const startEditing = () => {
    setError('')
    setDraft(classes.length > 0 ? classes.map((item) => ({ ...item })) : [{ turma: '', tema: '' }])
  }

  const updateDraft = (index: number, field: keyof RoomClass, value: string) => {
    setDraft((current) =>
      current?.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: value } : item)) ?? null,
    )
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft) return

    // Linhas totalmente vazias são ignoradas; as parcialmente preenchidas são validadas pela API.
    const filled = draft.filter((item) => item.turma.trim() || item.tema.trim())
    setIsSaving(true)
    setError('')
    try {
      await onSave(filled)
      setDraft(null)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Não foi possível salvar as turmas.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-3 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[17px] font-extrabold text-ink">Turmas nesta sala</h3>
          <p className="mt-0.5 text-[13px] text-ink-3">
            {(draft ?? classes).length} de {maxClasses} {plural(maxClasses)}
          </p>
        </div>
        {!isEditing && (
          <button type="button" onClick={startEditing} className={`${BUTTON_SECONDARY} min-h-[38px] px-3 text-sm`}>
            {classes.length > 0 ? <PencilIcon /> : <PlusIcon />}
            {classes.length > 0 ? 'Editar' : 'Cadastrar'}
          </button>
        )}
      </div>

      {!isEditing &&
        (classes.length > 0 ? (
          <ul className="space-y-2">
            {classes.map((item) => (
              <li key={item.turma} className="rounded-button border border-line bg-page px-3 py-2.5">
                <span className="inline-block rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-bold text-brand">
                  {item.turma}
                </span>
                <p className="mt-1.5 text-sm font-semibold leading-snug text-ink">{item.tema}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-3">Nenhuma turma cadastrada.</p>
        ))}

      {isEditing && (
        <form onSubmit={(event) => void submit(event)} className="space-y-3">
          {error && <p className={ALERT} role="alert">{error}</p>}

          {draft.map((item, index) => (
            <fieldset key={index} className="space-y-2 rounded-button border border-line bg-page p-3">
              <div className="flex items-center justify-between gap-2">
                <legend className="text-xs font-extrabold uppercase tracking-[0.1em] text-ink-3">
                  Turma {index + 1}
                </legend>
                <button
                  type="button"
                  aria-label={`Remover turma ${index + 1}`}
                  onClick={() => setDraft((current) => current?.filter((_, itemIndex) => itemIndex !== index) ?? null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-button text-ink-3 hover:bg-ifmared-light hover:text-ifmared"
                >
                  <TrashIcon />
                </button>
              </div>
              <input
                aria-label={`Nome da turma ${index + 1}`}
                placeholder="Turma (ex.: 2º A)"
                required
                maxLength={MAX_CLASS_NAME_LENGTH}
                value={item.turma}
                onChange={(event) => updateDraft(index, 'turma', event.target.value)}
                className={INPUT}
              />
              <textarea
                aria-label={`Tema da turma ${index + 1}`}
                placeholder="Tema (ex.: A participação das mulheres na biologia)"
                required
                rows={2}
                maxLength={MAX_THEME_LENGTH}
                value={item.tema}
                onChange={(event) => updateDraft(index, 'tema', event.target.value)}
                className={`${INPUT} resize-y`}
              />
            </fieldset>
          ))}

          {draft.length === 0 && (
            <p className="text-sm text-ink-3">Salve sem turmas para deixar a sala vazia.</p>
          )}

          <button
            type="button"
            disabled={draft.length >= maxClasses}
            onClick={() => setDraft((current) => [...(current ?? []), { turma: '', tema: '' }])}
            className={`w-full ${BUTTON_SECONDARY}`}
          >
            <PlusIcon />
            {draft.length >= maxClasses ? `Limite de ${maxClasses} ${plural(maxClasses)}` : 'Adicionar turma'}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => {
                setDraft(null)
                setError('')
              }}
              className={BUTTON_SECONDARY}
            >
              Cancelar
            </button>
            <button type="submit" disabled={isSaving} className={BUTTON_PRIMARY}>
              {isSaving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
