import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthCard } from '../components/auth/AuthCard'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { Input } from '../components/ui/Input'
import { PASSWORD_RESET_STUB_MESSAGE } from '../config/app'
import { useAuth } from '../hooks/useAuth'
import { validateEmail } from '../lib/validation'
import { getErrorMessage } from '../services'

interface LoginLocationState {
  from?: string
}

/** Страница входа (раздел 15 ТЗ). После входа — переход на главную страницу. */
export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = (location.state as LoginLocationState | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [resetNotice, setResetNotice] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = {
      email: validateEmail(email),
      password: password ? undefined : 'Укажите пароль',
    }
    setErrors(nextErrors)
    if (nextErrors.email || nextErrors.password) {
      return
    }

    setSubmitting(true)
    setFormError(null)
    try {
      await login({ email: email.trim(), password })
      navigate(redirectTo, { replace: true })
    } catch (caught: unknown) {
      setFormError(getErrorMessage(caught, 'Не удалось выполнить вход'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Вход"
      subtitle="Войдите, чтобы публиковать материалы и сохранять избранное."
      footer={
        <span>
          Нет аккаунта?{' '}
          <Link to="/register" className="font-medium text-brand-700 transition hover:text-brand-600">
            Зарегистрироваться
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FormField label="Email" htmlFor="login-email" error={errors.email} required>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            invalid={Boolean(errors.email)}
            onChange={(event) => {
              setEmail(event.target.value)
            }}
            placeholder="teacher@school.ru"
          />
        </FormField>

        <FormField label="Пароль" htmlFor="login-password" error={errors.password} required>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            invalid={Boolean(errors.password)}
            onChange={(event) => {
              setPassword(event.target.value)
            }}
            placeholder="Введите пароль"
          />
        </FormField>

        {formError ? (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {formError}
          </p>
        ) : null}

        <Button type="submit" fullWidth loading={submitting}>
          Войти
        </Button>

        <button
          type="button"
          onClick={() => {
            setResetNotice(true)
          }}
          className="self-center text-sm text-ink-soft transition hover:text-brand-700"
        >
          Забыли пароль?
        </button>

        {resetNotice ? (
          <p role="status" className="text-center text-sm text-ink-muted">
            {PASSWORD_RESET_STUB_MESSAGE}
          </p>
        ) : null}
      </form>
    </AuthCard>
  )
}
