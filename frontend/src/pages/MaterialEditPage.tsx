import { useCallback, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FileList } from '../components/materials/FileList'
import { FilePicker } from '../components/materials/FilePicker'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { FormField } from '../components/ui/FormField'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Skeleton } from '../components/ui/Spinner'
import { ErrorState } from '../components/ui/States'
import { Textarea } from '../components/ui/Textarea'
import { GRADES, MATERIAL_TYPES, SUBJECTS } from '../data/catalog'
import { useAsyncData } from '../hooks/useAsyncData'
import { useAuth } from '../hooks/useAuth'
import { fileService, getErrorMessage, materialService } from '../services'
import type {
  GradeSlug,
  MaterialDetail,
  MaterialFile,
  MaterialTypeSlug,
  SubjectSlug,
} from '../types'

/** Редактирование материала и управление файлами (разделы 23, 24, 28) */
export function MaterialEditPage() {
  const { id } = useParams<{ id: string }>()
  const materialId = Number(id)
  const load = useCallback(() => materialService.getById(materialId), [materialId])
  const { data, loading, error, reload } = useAsyncData(
    load,
    `material-edit:${id}`,
    'Материал не найден или был удалён',
  )

  if (loading) {
    return (
      <section className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6">
        <Skeleton className="h-7 w-48 rounded-full" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-11 w-40 rounded-xl" />
      </section>
    )
  }

  if (error || !data) {
    return (
      <div className="flex flex-col gap-6">
        <ErrorState
          title="Материал недоступен"
          description={error ?? 'Материал не найден или был удалён'}
          onRetry={reload}
        />
        <Link to="/profile/materials" className="self-center text-sm font-medium text-brand-700">
          Вернуться к моим материалам
        </Link>
      </div>
    )
  }

  return <MaterialEditForm material={data} />
}

function MaterialEditForm({ material }: { material: MaterialDetail }) {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [form, setForm] = useState({
    title: material.title,
    description: material.description,
    type: material.type as MaterialTypeSlug,
    subject: material.subject as SubjectSlug,
    grade: material.grade as GradeSlug,
  })
  const [files, setFiles] = useState<MaterialFile[]>(material.files)
  const [newFiles, setNewFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [deletingFileId, setDeletingFileId] = useState<number | null>(null)
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [removing, setRemoving] = useState(false)

  if (user?.id !== material.authorId) {
    return (
      <div className="flex flex-col gap-6">
        <ErrorState
          title="Нет доступа"
          description="Редактировать материал может только его автор."
        />
        <Link
          to={`/materials/${material.id}`}
          className="self-center text-sm font-medium text-brand-700"
        >
          Открыть страницу материала
        </Link>
      </div>
    )
  }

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

    setSaving(true)
    setFormError(null)
    setNotice(null)

    try {
      await materialService.update(material.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        type: form.type,
        subject: form.subject,
        grade: form.grade,
      })

      if (newFiles.length > 0) {
        setUploadProgress(0)
        const uploaded = await fileService.upload(material.id, newFiles, {
          onProgress: setUploadProgress,
        })
        setFiles((current) => [...current, ...uploaded])
        setNewFiles([])
      }

      setNotice('Изменения сохранены')
    } catch (caught: unknown) {
      setFormError(getErrorMessage(caught, 'Не удалось сохранить изменения'))
    } finally {
      setUploadProgress(null)
      setSaving(false)
    }
  }

  const handleDeleteFile = async (fileId: number) => {
    setDeletingFileId(fileId)
    setFormError(null)
    try {
      await fileService.remove(fileId)
      setFiles((current) => current.filter((file) => file.id !== fileId))
      setNotice('Файл удалён')
    } catch (caught: unknown) {
      setFormError(getErrorMessage(caught, 'Не удалось удалить файл'))
    } finally {
      setDeletingFileId(null)
    }
  }

  const handleDeleteMaterial = async () => {
    setRemoving(true)
    setFormError(null)
    try {
      await materialService.remove(material.id)
      navigate('/profile/materials', { replace: true })
    } catch (caught: unknown) {
      setFormError(getErrorMessage(caught, 'Не удалось удалить материал'))
      setConfirmOpen(false)
    } finally {
      setRemoving(false)
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-card border border-line bg-surface p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-ink">Редактирование материала</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Изменения полей и файлов сохраняются в базе данных и файловом хранилище платформы.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
          <FormField label="Название" htmlFor="edit-title" error={errors.title} required>
            <Input
              id="edit-title"
              value={form.title}
              invalid={Boolean(errors.title)}
              onChange={(event) => {
                setForm((current) => ({ ...current, title: event.target.value }))
                setNotice(null)
              }}
            />
          </FormField>

          <FormField
            label="Описание"
            htmlFor="edit-description"
            error={errors.description}
            required
          >
            <Textarea
              id="edit-description"
              rows={5}
              value={form.description}
              invalid={Boolean(errors.description)}
              onChange={(event) => {
                setForm((current) => ({ ...current, description: event.target.value }))
                setNotice(null)
              }}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Предмет" htmlFor="edit-subject" required>
              <Select
                id="edit-subject"
                value={form.subject}
                onChange={(event) => {
                  setForm((current) => ({ ...current, subject: event.target.value as SubjectSlug }))
                  setNotice(null)
                }}
              >
                {SUBJECTS.map((subject) => (
                  <option key={subject.value} value={subject.value}>
                    {subject.label}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Класс" htmlFor="edit-grade" required>
              <Select
                id="edit-grade"
                value={form.grade}
                onChange={(event) => {
                  setForm((current) => ({ ...current, grade: event.target.value as GradeSlug }))
                  setNotice(null)
                }}
              >
                {GRADES.map((grade) => (
                  <option key={grade.value} value={grade.value}>
                    {grade.label}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Тип материала" htmlFor="edit-type" required>
              <Select
                id="edit-type"
                value={form.type}
                onChange={(event) => {
                  setForm((current) => ({
                    ...current,
                    type: event.target.value as MaterialTypeSlug,
                  }))
                  setNotice(null)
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

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-ink">Файлы материала</h3>
            <FileList
              files={files}
              onDelete={handleDeleteFile}
              deletingFileId={deletingFileId}
              emptyText="Файлов пока нет — приложите документ, презентацию или видео."
            />
          </div>

          <FormField label="Добавить файлы" htmlFor="edit-files">
            <FilePicker
              files={newFiles}
              onChange={setNewFiles}
              disabled={saving}
              progress={uploadProgress}
            />
          </FormField>

          {formError ? (
            <p role="alert" className="text-sm text-rose-600">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" loading={saving}>
              Сохранить изменения
            </Button>
            <Link
              to={`/materials/${material.id}`}
              className="rounded-xl px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-canvas hover:text-ink"
            >
              К странице материала
            </Link>
            {notice ? (
              <span role="status" className="text-sm text-emerald-600">
                {notice}
              </span>
            ) : null}
          </div>
        </form>
      </div>

      <div className="rounded-card border border-line bg-surface p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-ink">Удаление материала</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Материал и все его файлы будут удалены без возможности восстановления.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => {
            setConfirmOpen(true)
          }}
        >
          Удалить материал
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Удалить материал?"
        description={`«${material.title}» и приложенные файлы (${files.length}) будут удалены.`}
        pending={removing}
        onConfirm={handleDeleteMaterial}
        onClose={() => {
          setConfirmOpen(false)
        }}
      />
    </section>
  )
}
