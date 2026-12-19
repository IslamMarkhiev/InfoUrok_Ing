import { useCallback } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Container } from '../components/layout/Container'
import { Avatar } from '../components/ui/Avatar'
import { Skeleton } from '../components/ui/Spinner'
import { useAuth } from '../hooks/useAuth'
import { useAsyncData } from '../hooks/useAsyncData'
import { cn } from '../lib/cn'
import { formatNumber, userFullName } from '../lib/format'
import { profileService } from '../services'

const TABS = [
  { to: '/profile', label: 'Профиль', end: true },
  { to: '/profile/materials', label: 'Мои материалы', end: false },
  { to: '/profile/favorites', label: 'Избранное', end: false },
  { to: '/profile/viewed', label: 'Просмотренные', end: false },
  { to: '/profile/downloads', label: 'Скачанные', end: false },
  { to: '/settings', label: 'Настройки', end: false },
]

/** Каркас раздела профиля: шапка с данными пользователя и вкладки (разделы 17-20 ТЗ) */
export function ProfileLayout() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const loadStats = useCallback(() => profileService.stats(), [])
  const { data: stats, loading } = useAsyncData(
    loadStats,
    // Счётчики обновляются при переходе между вкладками профиля
    `profile-stats:${user?.id ?? 0}:${pathname}`,
    'Не удалось загрузить профиль',
  )

  return (
    <div className="pb-16">
      <section className="border-b border-line bg-surface pt-10 pb-6">
        <Container>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {user ? (
              <Avatar
                firstName={user.firstName}
                lastName={user.lastName}
                avatar={user.avatar}
                size="lg"
              />
            ) : (
              <Skeleton className="size-20 rounded-full" />
            )}

            <div className="flex flex-1 flex-col gap-1">
              <h1 className="text-2xl font-semibold tracking-tight text-ink">
                {user ? userFullName(user) : 'Профиль'}
              </h1>
              <p className="text-sm text-ink-soft">{user?.job || 'Должность не указана'}</p>
              <p className="text-sm text-ink-muted">
                {[user?.city, user?.organization].filter(Boolean).join(' • ') ||
                  'Город и учебное заведение не указаны'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: 'Материалы', value: stats?.materials },
                { label: 'Избранное', value: stats?.favorites },
                { label: 'Просмотрено', value: stats?.viewed },
                { label: 'Скачано', value: stats?.downloads },
              ].map((item) => (
                <div key={item.label} className="flex flex-col">
                  <span className="text-2xl font-semibold text-ink">
                    {loading || !stats ? '—' : formatNumber(item.value ?? 0)}
                  </span>
                  <span className="text-sm text-ink-muted">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <nav className="mt-6 flex flex-wrap gap-1">
            {TABS.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-xl px-3.5 py-2 text-sm font-medium transition',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-soft hover:bg-canvas hover:text-ink',
                  )
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </nav>
        </Container>
      </section>

      <Container className="pt-8">
        <Outlet />
      </Container>
    </div>
  )
}
