import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCard } from '../components/auth/AuthCard'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { Input } from '../components/ui/Input'
import { PASSWORD_MIN_LENGTH } from '../config/app'
import { useAuth } from '../hooks/useAuth'
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePasswordConfirmation,
} from '../lib/validation'
import { ServiceError, getErrorMessage } from '../services'

interface RegisterForm {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmation: string
}

type RegisterErrors = Partial<Record<keyof RegisterForm, string | undefined>>

/** Регистрация (раздел 14 ТЗ): валидация полей и сохранение аккаунта */
export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState<RegisterForm>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmation: '',
  })
  const [errors, setErrors] = useState<RegisterErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const setField = (name: keyof RegisterForm, value: string) => {
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: RegisterErrors = {
      firstName: validateName(form.firstName, 'имя'),
      lastName: validateName(form.lastName, 'фамилию'),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirmation: validatePasswordConfirmation(form.password, form.confirmation),
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      return
    }

    setSubmitting(true)
    setFormError(null)
    try {
      await register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
      })
      navigate('/', { replace: true })
    } catch (caught: unknown) {
      if (caught instanceof ServiceError && caught.field) {
        const field = caught.field as keyof RegisterForm
        setErrors((current) => ({ ...current, [field]: caught.message }))
      } else {
        setFormError(getErrorMessage(caught, 'Не удалось создать аккаунт'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Создать аккаунт"
      subtitle="Зарегистрируйтесь, чтобы публиковать материалы и работать с избранным."
      footer={
        <span>
          Уже есть аккаунт?{' '}
          <Link to="/login" className="font-medium text-brand-700 transition hover:text-brand-600">
            Войти
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Имя" htmlFor="register-first-name" error={errors.firstName} required>
            <Input
              id="register-first-name"
              autoComplete="given-name"
              value={form.firstName}
              invalid={Boolean(errors.firstName)}
              onChange={(event) => {
                setField('firstName', event.target.value)
              }}
              placeholder="Иван"
            />
          </FormField>

          <FormField label="Фамилия" htmlFor="register-last-name" error={errors.lastName} required>
            <Input
              id="register-last-name"
              autoComplete="family-name"
              value={form.lastName}
              invalid={Boolean(errors.lastName)}
              onChange={(event) => {
                setField('lastName', event.target.value)
              }}
              placeholder="Иванов"
            />
          </FormField>
        </div>

        <FormField label="Email" htmlFor="register-email" error={errors.email} required>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            value={form.email}
            invalid={Boolean(errors.email)}
            onChange={(event) => {
              setField('email', event.target.value)
            }}
            placeholder="teacher@school.ru"
          />
        </FormField>

        <FormField
          label="Пароль"
          htmlFor="register-password"
          error={errors.password}
          hint={`Минимум ${PASSWORD_MIN_LENGTH} символов`}
          required
        >
          <Input
            id="register-password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            invalid={Boolean(errors.password)}
            onChange={(event) => {
              setField('password', event.target.value)
            }}
            placeholder="Придумайте пароль"
          />
        </FormField>

        <FormField
          label="Подтверждение пароля"
          htmlFor="register-confirmation"
          error={errors.confirmation}
          required
        >
          <Input
            id="register-confirmation"
            type="password"
            autoComplete="new-password"
            value={form.confirmation}
            invalid={Boolean(errors.confirmation)}
            onChange={(event) => {
              setField('confirmation', event.target.value)
            }}
            placeholder="Повторите пароль"
          />
        </FormField>

        {formError ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {formError}
          </p>
        ) : null}

        <Button type="submit" fullWidth loading={submitting}>
          Создать аккаунт
        </Button>
      </form>
    </AuthCard>
  )
}
