import { ChevronDown, LogOut } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { USER_MENU_LINKS } from '../../config/app'
import { useAuth } from '../../hooks/useAuth'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { cn } from '../../lib/cn'
import { userFullName } from '../../lib/format'
import type { User } from '../../types'
import { Avatar } from '../ui/Avatar'

/** Меню пользователя в шапке (раздел 4 ТЗ): Профиль, Мои материалы, Настройки, Выйти */
export function UserMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { logout } = useAuth()

  const close = useCallback(() => {
    setOpen(false)
  }, [])

  useClickOutside(containerRef, close, open)
  useEscapeKey(close, open)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
      close()
      navigate('/')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((current) => !current)
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-xl border border-transparent py-1.5 pr-2.5 pl-1.5 transition hover:border-line hover:bg-canvas"
      >
        <Avatar firstName={user.firstName} lastName={user.lastName} avatar={user.avatar} />
        <span className="hidden max-w-32 truncate text-sm font-medium text-ink sm:block">
          {userFullName(user)}
        </span>
        <ChevronDown
          className={cn('hidden size-4 text-ink-muted transition sm:block', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="animate-rise-in absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-card border border-line bg-surface p-1.5 shadow-lift"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-ink">{userFullName(user)}</p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          {USER_MENU_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              role="menuitem"
              onClick={close}
              className="block rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:bg-brand-50 hover:text-brand-700"
            >
              {link.label}
            </Link>
          ))}
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
          >
            <LogOut className="size-4" aria-hidden="true" />
            {loggingOut ? 'Выходим...' : 'Выйти'}
          </button>
        </div>
      ) : null}
    </div>
  )
}
