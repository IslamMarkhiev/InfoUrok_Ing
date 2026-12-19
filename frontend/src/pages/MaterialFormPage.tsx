import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FilePicker } from '../components/materials/FilePicker'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { GRADES, MATERIAL_TYPES, SUBJECTS } from '../data/catalog'
import { fileService, getErrorMessage, materialService } from '../services'
import type { GradeSlug, MaterialTypeSlug, SubjectSlug } from '../types'

interface MaterialFormState {
  title: string
  description: string
  subject: SubjectSlug
  grade: GradeSlug
  type: MaterialTypeSlug
}

/** Создание материала с загрузкой файлов (разделы 6, 20, 24 второго плана) */
export function MaterialFormPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState<MaterialFormState>({
    title: '',
    description: '',
    subject: 'math',
    grade: '5',
    type: 'Lesson_plans',
  })
  const [files, setFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = {
      title: form.title.trim() ? undefined : 'Укажите название материала',
      description:
        form.description.trim().length >= 20 ? undefined : 'Опишите материал (минимум 20 символов)',
    }
    setErrors(nextErrors)
    if (nextErrors.title || nextErrors.description) {
      return
    }

    setSubmitting(true)
    setFormError(null)

    let createdId: number | null = null
    try {
      const material = await materialService.create(form)
      createdId = material.id

      if (files.length > 0) {
        setUploadProgress(0)
        await fileService.upload(material.id, files, { onProgress: setUploadProgress })
      }

      navigate('/profile/materials', { replace: true })
    } catch (caught: unknown) {
      const message = getErrorMessage(caught, 'Не удалось сохранить материал')
      setFormError(
        createdId === null
          ? message
          : `Материал создан, но файлы загрузить не удалось: ${message} Добавьте их на странице материала.`,
      )
    } finally {
      setUploadProgress(null)
      setSubmitting(false)
    }
  }

  return (
    <section className="rounded-card border border-line bg-surface p-6 shadow-soft">
      <h2 className="text-lg font-semibold text-ink">Новый материал</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Заполните карточку материала и приложите файлы: документы, презентации, таблицы,
        изображения, архивы или видеоурок.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
        <FormField label="Название" htmlFor="material-title" error={errors.title} required>
          <Input
            id="material-title"
            value={form.title}
            invalid={Boolean(errors.title)}
            onChange={(event) => {
              setForm((current) => ({ ...current, title: event.target.value }))
            }}
            placeholder="Например: Квадратные уравнения"
          />
        </FormField>

        <FormField label="Описание" htmlFor="material-description" error={errors.description} required>
          <Textarea
            id="material-description"
            rows={5}
            value={form.description}
            invalid={Boolean(errors.description)}
            onChange={(event) => {
              setForm((current) => ({ ...current, description: event.target.value }))
            }}
            placeholder="Что внутри материала, для каких уроков подходит"
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Предмет" htmlFor="material-subject" required>
            <Select
              id="material-subject"
              value={form.subject}
              onChange={(event) => {
                setForm((current) => ({ ...current, subject: event.target.value as SubjectSlug }))
              }}
            >
              {SUBJECTS.map((subject) => (
                <option key={subject.value} value={subject.value}>
                  {subject.label}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Класс" htmlFor="material-grade" required>
            <Select
              id="material-grade"
              value={form.grade}
              onChange={(event) => {
                setForm((current) => ({ ...current, grade: event.target.value as GradeSlug }))
              }}
            >
              {GRADES.map((grade) => (
                <option key={grade.value} value={grade.value}>
                  {grade.label}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Тип материала" htmlFor="material-type" required>
            <Select
              id="material-type"
              value={form.type}
              onChange={(event) => {
                setForm((current) => ({ ...current, type: event.target.value as MaterialTypeSlug }))
              }}
            >
              {MATERIAL_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField label="Файлы материала" htmlFor="material-files">
          <FilePicker
            files={files}
            onChange={setFiles}
            disabled={submitting}
            progress={uploadProgress}
          />
        </FormField>

        {formError ? (
          <p role="alert" className="text-sm text-rose-600">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" loading={submitting}>
            Создать материал
          </Button>
          <Link
            to="/profile/materials"
            className="rounded-xl px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-canvas hover:text-ink"
          >
            Отмена
          </Link>
        </div>
      </form>
    </section>
  )
}
