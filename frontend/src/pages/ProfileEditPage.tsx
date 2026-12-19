import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { useAuth } from '../hooks/useAuth'
import { validateName } from '../lib/validation'
import { getErrorMessage, profileService } from '../services'

interface EditForm {
  firstName: string
  lastName: string
  bio: string
  city: string
  job: string
  organization: string
}

type EditErrors = Partial<Record<keyof EditForm, string | undefined>>

/** Редактирование профиля (раздел 18 ТЗ) */
export function ProfileEditPage() {
  const { user, updateUser } = useAuth()

  const [form, setForm] = useState<EditForm>({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    bio: user?.bio ?? '',
    city: user?.city ?? '',
    job: user?.job ?? '',
    organization: user?.organization ?? '',
  })
  const [errors, setErrors] = useState<EditErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const setField = (name: keyof EditForm, value: string) => {
    setForm((current) => ({ ...current, [name]: value }))
    setSaved(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: EditErrors = {
      firstName: validateName(form.firstName, 'имя'),
      lastName: validateName(form.lastName, 'фамилию'),
    }
    setErrors(nextErrors)
    if (nextErrors.firstName || nextErrors.lastName) {
      return
    }

    setSubmitting(true)
    setFormError(null)
    try {
      const updated = await profileService.update(form)
      updateUser(updated)
      setSaved(true)
    } catch (caught: unknown) {
      setFormError(getErrorMessage(caught, 'Не удалось сохранить изменения'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="rounded-card border border-line bg-surface p-6 shadow-soft">
      <h2 className="text-lg font-semibold text-ink">Редактирование профиля</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Изменения сохраняются в профиле пользователя и отображаются на страницах платформы.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Имя" htmlFor="profile-first-name" error={errors.firstName} required>
            <Input
              id="profile-first-name"
              value={form.firstName}
              invalid={Boolean(errors.firstName)}
              onChange={(event) => {
                setField('firstName', event.target.value)
              }}
            />
          </FormField>

          <FormField label="Фамилия" htmlFor="profile-last-name" error={errors.lastName} required>
            <Input
              id="profile-last-name"
              value={form.lastName}
              invalid={Boolean(errors.lastName)}
              onChange={(event) => {
                setField('lastName', event.target.value)
              }}
            />
          </FormField>
        </div>

        <FormField label="Описание" htmlFor="profile-bio">
          <Textarea
            id="profile-bio"
            rows={4}
            value={form.bio}
            onChange={(event) => {
              setField('bio', event.target.value)
            }}
            placeholder="Расскажите о своём опыте и предметах"
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Город" htmlFor="profile-city">
            <Input
              id="profile-city"
              value={form.city}
              onChange={(event) => {
                setField('city', event.target.value)
              }}
              placeholder="Москва"
            />
          </FormField>

          <FormField label="Должность" htmlFor="profile-job">
            <Input
              id="profile-job"
              value={form.job}
              onChange={(event) => {
                setField('job', event.target.value)
              }}
              placeholder="Учитель математики"
            />
          </FormField>
        </div>

        <FormField label="Образовательное учреждение" htmlFor="profile-organization">
          <Input
            id="profile-organization"
            value={form.organization}
            onChange={(event) => {
              setField('organization', event.target.value)
            }}
            placeholder="МБОУ «Школа №15»"
          />
        </FormField>

        {formError ? (
          <p role="alert" className="text-sm text-rose-600">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" loading={submitting}>
            Сохранить изменения
          </Button>
          {saved ? (
            <span role="status" className="text-sm text-emerald-600">
              Изменения сохранены
            </span>
          ) : null}
        </div>
      </form>
    </section>
  )
}
