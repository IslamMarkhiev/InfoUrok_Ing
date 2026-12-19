import { useState } from 'react'
import type { AiScenario } from '../../data/aiScenarios'
import { Button } from '../ui/Button'
import { FormField } from '../ui/FormField'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { Textarea } from '../ui/Textarea'

interface AiScenarioFormProps {
  scenario: AiScenario
  onClose: () => void
  /** Кнопка «Создать» пока только показывает заглушку (раздел 13 ТЗ) */
  onSubmit: () => void
}

/** Форма выбранного сценария: поля заданы описанием сценария */
export function AiScenarioForm({ scenario, onClose, onSubmit }: AiScenarioFormProps) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)

  const setValue = (name: string, value: string) => {
    setValues((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = () => {
    const missing = scenario.fields.find(
      (field) => field.required && !(values[field.name] ?? '').trim(),
    )
    if (missing) {
      setError(`Заполните поле «${missing.label}»`)
      return
    }

    setError(null)
    onSubmit()
  }

  return (
    <Modal
      open
      title={scenario.label}
      description="Заполните параметры — ИИ подберёт формат и структуру материала."
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Отмена
          </Button>
          <Button onClick={handleSubmit}>Создать</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {scenario.fields.map((field) => (
          <FormField
            key={field.name}
            label={field.label}
            htmlFor={`ai-${scenario.id}-${field.name}`}
            required={field.required}
          >
            {field.type === 'textarea' ? (
              <Textarea
                id={`ai-${scenario.id}-${field.name}`}
                rows={4}
                placeholder={field.placeholder}
                value={values[field.name] ?? ''}
                onChange={(event) => {
                  setValue(field.name, event.target.value)
                }}
              />
            ) : (
              <Input
                id={`ai-${scenario.id}-${field.name}`}
                type={field.type}
                min={field.type === 'number' ? 1 : undefined}
                placeholder={field.placeholder}
                value={values[field.name] ?? ''}
                onChange={(event) => {
                  setValue(field.name, event.target.value)
                }}
              />
            )}
          </FormField>
        ))}

        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      </div>
    </Modal>
  )
}
