import { Pencil } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonClasses } from '../components/ui/buttonClasses'
import { useAuth } from '../hooks/useAuth'
import { formatDate } from '../lib/format'

/** Профиль пользователя (раздел 17 ТЗ) */
export function ProfilePage() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  const infoRows = [
    { label: 'Email', value: user.email },
    { label: 'Город', value: user.city || 'Не указан' },
    { label: 'Должность', value: user.job || 'Не указана' },
    { label: 'Образовательное учреждение', value: user.organization || 'Не указано' },
    { label: 'На платформе с', value: formatDate(user.createdAt) },
  ]

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-card border border-line bg-surface p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">О себе</h2>
          <Link to="/profile/edit" className={buttonClasses('outline', 'sm')}>
            <Pencil className="size-4" aria-hidden="true" />
            Редактировать профиль
          </Link>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          {user.bio || 'Описание пока не заполнено. Расскажите о себе — это помогает коллегам.'}
        </p>
      </section>

      <section className="rounded-card border border-line bg-surface p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-ink">Данные профиля</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {infoRows.map((row) => (
            <div key={row.label} className="flex flex-col gap-0.5">
              <dt className="text-xs font-medium tracking-wide text-ink-muted uppercase">
                {row.label}
              </dt>
              <dd className="text-sm text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
