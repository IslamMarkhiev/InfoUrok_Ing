import { GraduationCap, Menu, Search, X } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { APP_NAME, NAV_LINKS } from '../../config/app'
import { useAuth } from '../../hooks/useAuth'
import { cn } from '../../lib/cn'
import { buttonClasses } from '../ui/buttonClasses'
import { Input } from '../ui/Input'
import { Skeleton } from '../ui/Spinner'
import { Container } from './Container'
import { UserMenu } from './UserMenu'

/**
 * Верхняя навигация (раздел 4 ТЗ):
 * логотип — поиск — вход/регистрация (или аватар и имя после входа).
 */
export function Header() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { status, user } = useAuth()
  const currentQuery = searchParams.get('q') ?? ''
  const [mobileOpen, setMobileOpen] = useState(false)

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    navigate(value ? `/?q=${encodeURIComponent(value)}` : '/')
    setMobileOpen(false)
  }

  const searchField = (
    <Input
      key={currentQuery}
      name="q"
      icon={Search}
      defaultValue={currentQuery}
      placeholder="Поиск материалов..."
      aria-label="Поиск материалов"
    />
  )

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
      <Container className="flex h-16 items-center gap-3">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <GraduationCap className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-ink">{APP_NAME}</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'rounded-xl px-3 py-2 text-sm font-medium transition',
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:text-ink',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="hidden flex-1 justify-center md:flex">
          <div className="w-full max-w-md">{searchField}</div>
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {status === 'loading' ? (
            <Skeleton className="size-10 rounded-full" />
          ) : status === 'authenticated' && user ? (
            <UserMenu user={user} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className={buttonClasses('ghost', 'md')}>
                Войти
              </Link>
              <Link to="/register" className={buttonClasses('primary', 'md')}>
                Регистрация
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileOpen((current) => !current)
            }}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
            className="flex size-10 items-center justify-center rounded-xl border border-line text-ink-soft transition hover:text-ink md:hidden"
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      {mobileOpen ? (
        <div className="border-t border-line bg-surface md:hidden">
          <Container className="flex flex-col gap-3 py-4">
            <form onSubmit={submitSearch}>{searchField}</form>
            <nav className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => {
                    setMobileOpen(false)
                  }}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl px-3 py-2.5 text-sm font-medium transition',
                      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:text-ink',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            {status === 'guest' ? (
              <div className="flex flex-col gap-2 sm:hidden">
                <Link
                  to="/login"
                  onClick={() => {
                    setMobileOpen(false)
                  }}
                  className={buttonClasses('outline', 'md', 'w-full')}
                >
                  Войти
                </Link>
                <Link
                  to="/register"
                  onClick={() => {
                    setMobileOpen(false)
                  }}
                  className={buttonClasses('primary', 'md', 'w-full')}
                >
                  Регистрация
                </Link>
              </div>
            ) : null}
          </Container>
        </div>
      ) : null}
    </header>
  )
}
