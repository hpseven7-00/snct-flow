import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  ApiError,
  fetchCurrentUser,
  fetchRooms,
  login,
  logout,
  updateRoomClasses,
  updateRoomStatus,
} from './api'
import type { Room, RoomClass, RoomStatus, User } from './api'
import { CampusMap } from './CampusMap'
import { MonitorsPage } from './MonitorsPage'
import { RoomClasses } from './RoomClasses'
import { RoomPhoto } from './RoomPhoto'
import ifmaLogo from './assets/ifma-logo.webp'
import {
  ALERT,
  BUTTON_DANGER,
  BUTTON_PRIMARY,
  BUTTON_SECONDARY,
  INPUT,
  LABEL,
  SECTION_LABEL,
  STATUS_DETAILS,
  STATUS_ORDER,
} from './theme'
import { LockIcon, LogInIcon, LogOutIcon, MapPinIcon, StatusSwatch, UnlockIcon, UsersIcon } from './ui'
import './App.css'

function currentTime() {
  return new Date()
}

type View = 'map' | 'monitors'

// A tela atual fica no endereço (#monitores) para sobreviver a um F5.
function viewFromHash(): View {
  return window.location.hash === '#monitores' ? 'monitors' : 'map'
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authResolved, setAuthResolved] = useState(false)
  const [authError, setAuthError] = useState('')
  const [loginUsername, setLoginUsername] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [rooms, setRooms] = useState<Room[]>([])
  const [selectedRoomId, setSelectedRoomId] = useState('')
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null)
  const [syncError, setSyncError] = useState('')
  const [view, setView] = useState<View>(viewFromHash)
  const [statusFilter, setStatusFilter] = useState<RoomStatus | null>(null)

  const refreshRooms = async () => {
    const updatedRooms = await fetchRooms()
    setRooms(updatedRooms)
    setLastUpdatedAt(currentTime())
    setSelectedRoomId((current) =>
      updatedRooms.some((room) => room.id === current)
        ? current
        : updatedRooms[0]?.id ?? '',
    )
  }

  const loadRooms = async () => {
    setLoadError('')
    try {
      await refreshRooms()
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Não foi possível carregar as salas.')
    }
  }

  useEffect(() => {
    const onHashChange = () => setView(viewFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = (next: View) => {
    window.location.hash = next === 'monitors' ? 'monitores' : ''
    setView(next)
  }

  useEffect(() => {
    let active = true
    void fetchCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((error: unknown) => {
        if (active) {
          if (error instanceof ApiError && error.status === 401) {
            setAuthError('')
          } else {
            setAuthError(error instanceof Error ? error.message : 'Não foi possível verificar o acesso.')
          }
        }
      })
      .finally(() => {
        if (active) setAuthResolved(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!user) return

    let active = true
    let timer: number | undefined
    let hasLoadedRooms = false
    const sync = async () => {
      try {
        const loadedRooms = await fetchRooms()
        if (!active) return
        hasLoadedRooms = true
        setRooms(loadedRooms)
        setLoadError('')
        setSyncError('')
        setLastUpdatedAt(currentTime())
        setSelectedRoomId((current) =>
          loadedRooms.some((room) => room.id === current)
            ? current
            : loadedRooms[0]?.id ?? '',
        )
      } catch (error) {
        if (!active) return
        if (error instanceof ApiError && error.status === 401) {
          setUser(null)
        } else {
          const message = error instanceof Error ? error.message : 'Falha ao atualizar as salas.'
          setSyncError(message)
          if (!hasLoadedRooms) setLoadError(message)
        }
      } finally {
        if (active) {
          timer = window.setTimeout(
            () => {
              if (document.visibilityState === 'visible') {
                void sync()
              } else {
                timer = window.setTimeout(() => void sync(), 5000)
              }
            },
            5000,
          )
        }
      }
    }

    void sync()
    return () => {
      active = false
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [user])

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId)

  const summary = useMemo(
    () => ({
      total: rooms.length,
      available: rooms.filter((room) => room.status === 'available').length,
      occupied: rooms.filter((room) => room.status === 'occupied').length,
      blocked: rooms.filter((room) => room.status === 'blocked').length,
    }),
    [rooms],
  )

  const runAction = async (status: RoomStatus) => {
    if (!selectedRoom) return

    setIsSaving(true)
    setActionError('')
    try {
      await updateRoomStatus(selectedRoom.id, status)
      await refreshRooms()
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setUser(null)
      } else {
        setActionError(error instanceof Error ? error.message : 'Não foi possível atualizar a sala.')
      }
    } finally {
      setIsSaving(false)
    }
  }

  const saveClasses = async (classes: RoomClass[]) => {
    if (!selectedRoom) return
    try {
      await updateRoomClasses(selectedRoom.id, classes)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setUser(null)
      throw error
    }
    await refreshRooms()
  }

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsLoggingIn(true)
    setLoginError('')
    try {
      const loggedInUser = await login(loginUsername, loginPassword)
      setLoginPassword('')
      setRooms([])
      setLoadError('')
      setUser(loggedInUser)
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Não foi possível entrar.')
    } finally {
      setIsLoggingIn(false)
    }
  }

  const signOut = async () => {
    try {
      await logout()
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        setAuthError(error instanceof Error ? error.message : 'Não foi possível encerrar a sessão.')
        return
      }
    }
    setUser(null)
    setRooms([])
    setLoadError('')
    setAuthResolved(true)
    setAuthError('')
    setLoginError('')
  }

  if (!authResolved) {
    return <StateMessage>Verificando acesso...</StateMessage>
  }

  if (authError && !user) {
    return (
      <StateMessage>
        <p className={ALERT} role="alert">{authError}</p>
        <button
          type="button"
          onClick={() => {
            setAuthError('')
            setAuthResolved(false)
            void fetchCurrentUser()
              .then(setUser)
              .catch((error: unknown) => {
                if (!(error instanceof ApiError && error.status === 401)) {
                  setAuthError(error instanceof Error ? error.message : 'Não foi possível verificar o acesso.')
                }
              })
              .finally(() => setAuthResolved(true))
          }}
          className={`mt-4 ${BUTTON_SECONDARY}`}
        >
          Tentar novamente
        </button>
      </StateMessage>
    )
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-page px-4 py-8 text-ink">
        <form
          onSubmit={(event) => void submitLogin(event)}
          className="w-full max-w-sm space-y-6 rounded-panel border border-line bg-surface p-6 shadow-card sm:p-8"
        >
          <div>
            <img src={ifmaLogo} alt="Instituto Federal do Maranhão" className="h-20 w-auto" />
            <p className={`mt-6 ${SECTION_LABEL}`}>SNCT Flow</p>
            <h1 className="mt-2 text-[28px] font-extrabold leading-tight text-ink">Acesso dos monitores</h1>
            <p className="mt-2 text-sm text-ink-2">Entre com a conta fornecida pelo coordenador.</p>
          </div>
          <div className="space-y-4">
            <label className={LABEL}>
              Usuário
              <input
                autoComplete="username"
                required
                value={loginUsername}
                onChange={(event) => setLoginUsername(event.target.value)}
                className={INPUT}
              />
            </label>
            <label className={LABEL}>
              Senha
              <input
                type="password"
                autoComplete="current-password"
                required
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                className={INPUT}
              />
            </label>
          </div>
          {loginError && <p className={ALERT} role="alert">{loginError}</p>}
          <button type="submit" disabled={isLoggingIn} className={`w-full ${BUTTON_PRIMARY}`}>
            {isLoggingIn ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </main>
    )
  }

  if (user && rooms.length === 0 && !loadError) {
    return <StateMessage>Carregando salas...</StateMessage>
  }

  if (loadError || !selectedRoom) {
    return (
      <StateMessage>
        <p className={ALERT} role="alert">{loadError || 'Nenhuma sala está cadastrada.'}</p>
        <button type="button" onClick={() => void loadRooms()} className={`mt-4 ${BUTTON_SECONDARY}`}>
          Tentar novamente
        </button>
      </StateMessage>
    )
  }

  const status = STATUS_DETAILS[selectedRoom.status]
  const updatedAtLabel =
    lastUpdatedAt?.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) ?? '--:--'
  const isAdmin = user.role === 'admin'
  // Monitores não têm acesso à tela de contas, mesmo abrindo #monitores direto.
  const currentView: View = isAdmin ? view : 'map'
  const toggleFilter = (next: RoomStatus | null) =>
    setStatusFilter((current) => (current === next ? null : next))

  return (
    <div className="min-h-screen bg-page text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-4">
            <img src={ifmaLogo} alt="Instituto Federal do Maranhão" className="h-14 w-auto shrink-0" />
            <span aria-hidden="true" className="h-12 w-px shrink-0 bg-line" />
            <div className="min-w-0">
              <p className={SECTION_LABEL}>SNCT Flow · Semana Nacional de Ciência e Tecnologia</p>
              <h1 className="mt-1 text-[22px] font-extrabold leading-tight text-ink sm:text-[28px]">
                Ocupação das salas
              </h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span
              role="status"
              className={`inline-flex min-h-[36px] items-center gap-2 rounded-full px-4 font-semibold ${
                syncError ? 'bg-ifmared-light text-ifmared-text' : 'bg-brand-light text-brand'
              }`}
            >
              <span aria-hidden="true" className="h-[9px] w-[9px] rounded-full bg-ifmared" />
              {syncError ? 'Sem sincronização' : `Ao vivo · atualizado às ${updatedAtLabel}`}
            </span>
            <span className="font-semibold text-ink">{user.username}</span>
            <button type="button" onClick={() => void signOut()} className={BUTTON_SECONDARY}>
              <LogOutIcon />
              Sair
            </button>
          </div>
        </div>
        {isAdmin && (
          <nav aria-label="Seções" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
            <NavTab isActive={currentView === 'map'} onClick={() => navigate('map')} icon={<MapPinIcon />}>
              Mapa das salas
            </NavTab>
            <NavTab isActive={currentView === 'monitors'} onClick={() => navigate('monitors')} icon={<UsersIcon />}>
              Monitores
            </NavTab>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {authError && <p className={ALERT} role="alert">{authError}</p>}
        {syncError && (
          <p className={ALERT} role="status">
            Não foi possível atualizar as salas: {syncError}. Tentaremos novamente.
          </p>
        )}

        {currentView === 'monitors' ? (
          <MonitorsPage onUnauthorized={() => setUser(null)} />
        ) : (
          <>
            <section className="grid grid-cols-2 gap-5 lg:grid-cols-4" aria-label="Resumo das salas">
              <KpiCard
                label="Total de salas"
                value={summary.total}
                note={statusFilter ? 'Toque para ver todas' : 'Mostrando todas'}
                isActive={statusFilter === null}
                onClick={() => setStatusFilter(null)}
              />
              <KpiCard
                label="Disponíveis"
                value={summary.available}
                status="available"
                isActive={statusFilter === 'available'}
                onClick={() => toggleFilter('available')}
              />
              <KpiCard
                label="Ocupadas"
                value={summary.occupied}
                status="occupied"
                isActive={statusFilter === 'occupied'}
                onClick={() => toggleFilter('occupied')}
              />
              <KpiCard
                label="Bloqueadas"
                value={summary.blocked}
                status="blocked"
                isActive={statusFilter === 'blocked'}
                onClick={() => toggleFilter('blocked')}
              />
            </section>

            <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(340px,1fr)]">
              <div className="min-w-0 rounded-panel border border-line bg-surface p-5 shadow-card sm:p-6">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className={SECTION_LABEL}>Mapa do campus</p>
                    <h2 className="mt-1 text-[22px] font-extrabold text-ink">Campus SNCT</h2>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-ink-2" aria-label="Legenda do mapa">
                    {STATUS_ORDER.map((roomStatus) => (
                      <span key={roomStatus} className="inline-flex items-center gap-2">
                        <StatusSwatch status={roomStatus} />
                        {STATUS_DETAILS[roomStatus].label}
                      </span>
                    ))}
                  </div>
                </div>

                <CampusMap
                  rooms={rooms}
                  selectedRoomId={selectedRoomId}
                  statusFilter={statusFilter}
                  onSelect={(roomId) => {
                    setSelectedRoomId(roomId)
                    setActionError('')
                  }}
                />
              </div>

              <aside className="divide-y divide-line-soft rounded-panel border border-line bg-surface shadow-card">
                <div>
                  <div className="flex items-start justify-between gap-4 p-5 sm:p-6">
                    <div className="min-w-0">
                      <p className={SECTION_LABEL}>Sala selecionada</p>
                      <h2 className="mt-1 text-[30px] font-extrabold leading-tight text-ink">{selectedRoom.name}</h2>
                      <p className="mt-1 text-sm text-ink-3">{selectedRoom.local}</p>
                    </div>
                    <span className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-bold ${status.pill}`}>
                      <StatusSwatch status={selectedRoom.status} size="h-2.5 w-2.5" />
                      {status.label}
                    </span>
                  </div>
                  <RoomPhoto roomId={selectedRoom.id} roomName={selectedRoom.name} />
                </div>

                <div className="space-y-3 p-5 sm:p-6">
                  <h3 className="text-[17px] font-extrabold text-ink">Movimentação</h3>
                  {actionError && <p className={ALERT} role="alert">{actionError}</p>}
                  <div className="grid gap-2">
                    <button
                      type="button"
                      disabled={isSaving || selectedRoom.status !== 'available'}
                      onClick={() => void runAction('occupied')}
                      className={selectedRoom.status === 'available' ? BUTTON_PRIMARY : BUTTON_SECONDARY}
                    >
                      <LogInIcon />
                      Registrar entrada
                    </button>
                    <button
                      type="button"
                      disabled={isSaving || selectedRoom.status !== 'occupied'}
                      onClick={() => void runAction('available')}
                      className={selectedRoom.status === 'occupied' ? BUTTON_PRIMARY : BUTTON_SECONDARY}
                    >
                      <LogOutIcon />
                      Registrar saída
                    </button>
                  </div>
                </div>

                <RoomClasses
                  key={selectedRoom.id}
                  room={selectedRoom}
                  onSave={saveClasses}
                />

                <div className="space-y-2 p-5 sm:p-6">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => void runAction(selectedRoom.status === 'blocked' ? 'available' : 'blocked')}
                    className={`w-full ${selectedRoom.status === 'blocked' ? BUTTON_PRIMARY : BUTTON_DANGER}`}
                  >
                    {selectedRoom.status === 'blocked' ? <UnlockIcon /> : <LockIcon />}
                    {selectedRoom.status === 'blocked' ? 'Desbloquear sala' : 'Bloquear sala'}
                  </button>
                  <p className="text-center text-[13px] text-ink-3">
                    {selectedRoom.status === 'blocked'
                      ? 'A sala volta a ficar disponível no mapa.'
                      : 'Marca a sala como bloqueada no mapa e impede novas entradas.'}
                  </p>
                </div>

              </aside>
            </section>
          </>
        )}
      </main>
    </div>
  )
}

function StateMessage({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-page text-ink">
      <div className="mx-auto max-w-7xl px-4 py-12 text-[15px] sm:px-6 lg:px-8">
        <img src={ifmaLogo} alt="Instituto Federal do Maranhão" className="mb-6 h-14 w-auto" />
        <div className="max-w-prose">{children}</div>
      </div>
    </main>
  )
}

function NavTab({
  isActive,
  onClick,
  icon,
  children,
}: {
  isActive: boolean
  onClick: () => void
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-current={isActive ? 'page' : undefined}
      onClick={onClick}
      className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 border-b-[3px] px-3 text-sm font-bold ${
        isActive ? 'border-brand text-brand' : 'border-transparent text-ink-2 hover:text-ink'
      }`}
    >
      {icon}
      {children}
    </button>
  )
}

function KpiCard({
  label,
  value,
  status,
  note,
  isActive,
  onClick,
}: {
  label: string
  value: number
  status?: RoomStatus
  note?: string
  isActive: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={`flex flex-col gap-1.5 rounded-card border border-line bg-surface px-5 py-4 text-left shadow-card hover:border-line-strong ${
        isActive ? 'shadow-filter' : ''
      }`}
    >
      <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink-2">
        {status && <StatusSwatch status={status} />}
        {label}
      </span>
      <span className="text-4xl font-extrabold leading-none tabular-nums text-ink">{value}</span>
      <span className="text-[13px] text-ink-3">
        {note ?? (isActive ? 'Filtrando o mapa' : 'Toque para filtrar o mapa')}
      </span>
    </button>
  )
}

export default App
