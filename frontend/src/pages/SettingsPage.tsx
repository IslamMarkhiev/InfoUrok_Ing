import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { Input } from '../components/ui/Input'
import { PASSWORD_RESET_STUB_MESSAGE } from '../config/app'
import { useAuth } from '../hooks/useAuth'

/** Настройки аккаунта (пункт меню «Настройки» из раздела 4 ТЗ) */
export function SettingsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [notice, setNotice] = useState<string | null>(null)

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-card border border-line bg-surface p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-ink">Аккаунт</h2>
        <div className="mt-4 max-w-md">
          <FormField label="Email" htmlFor="settings-email" hint="Изменение email появится позже">
            <Input id="settings-email" value={user?.email ?? ''} readOnly disabled />
          </FormField>
        </div>
      </section>

      <section className="rounded-card border border-line bg-surface p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-ink">Безопасность</h2>
        <p className="mt-1 text-sm text-ink-muted">Смена пароля для аккаунта платформы.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setNotice(PASSWORD_RESET_STUB_MESSAGE)
            }}
          >
            Сменить пароль
          </Button>
          {notice ? (
            <span role="status" className="text-sm text-ink-muted">
              {notice}
            </span>
          ) : null}
        </div>
      </section>

      <section className="rounded-card border border-line bg-surface p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-ink">Сессия</h2>
        <p className="mt-1 text-sm text-ink-muted">Выйти из аккаунта на этом устройстве.</p>
        <Button variant="outline" className="mt-4" onClick={handleLogout}>
          <LogOut className="size-4" aria-hidden="true" />
          Выйти
        </Button>
      </section>
    </div>
  )
}
