import { useState } from 'react'
import type { FormEvent } from 'react'
import { ApiError, createMonitorAccount } from './api'
import { ALERT, BUTTON_PRIMARY, INPUT, LABEL, SECTION_LABEL } from './theme'

// Tela do coordenador para criar contas individuais de monitores.
export function MonitorsPage({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsCreating(true)
    setError('')
    setMessage('')
    try {
      const monitor = await createMonitorAccount(username, password)
      setMessage(`Conta criada para ${monitor.username}. Envie o usuário e a senha inicial para a pessoa.`)
      setUsername('')
      setPassword('')
    } catch (createError) {
      if (createError instanceof ApiError && createError.status === 401) {
        onUnauthorized()
        return
      }
      setError(createError instanceof Error ? createError.message : 'Não foi possível criar a conta.')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <section className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="rounded-panel border border-line bg-surface p-5 shadow-card sm:p-6">
        <p className={SECTION_LABEL}>Equipe</p>
        <h2 className="mt-1 text-[22px] font-extrabold text-ink">Cadastrar monitor</h2>
        <p className="mt-1 text-sm text-ink-3">
          Crie um usuário e uma senha inicial para cada membro da equipe. Cada monitor entra com a própria conta.
        </p>

        <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4">
          <label className={LABEL}>
            Usuário
            <input
              required
              minLength={3}
              maxLength={40}
              autoComplete="off"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className={INPUT}
            />
          </label>
          <label className={LABEL}>
            Senha inicial (mínimo 12 caracteres)
            <input
              required
              minLength={12}
              maxLength={200}
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={INPUT}
            />
          </label>
          {error && <p className={ALERT} role="alert">{error}</p>}
          {message && (
            <p className="rounded-button bg-brand-light px-4 py-2 text-sm text-brand" role="status">
              {message}
            </p>
          )}
          <button type="submit" disabled={isCreating} className={`w-full ${BUTTON_PRIMARY}`}>
            {isCreating ? 'Criando conta...' : 'Criar conta de monitor'}
          </button>
        </form>
      </div>

      <div className="rounded-panel border border-line bg-surface p-5 shadow-card sm:p-6">
        <h3 className="text-[17px] font-extrabold text-ink">Como funciona</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-2">
          <li>Monitores podem registrar entradas e saídas, bloquear salas e cadastrar as turmas de cada sala.</li>
          <li>Só o coordenador vê esta tela e pode criar novas contas.</li>
          <li>O nome de usuário não pode se repetir. A senha precisa ter pelo menos 12 caracteres.</li>
          <li>Entregue a senha inicial pessoalmente ou por um canal privado.</li>
        </ul>
      </div>
    </section>
  )
}
