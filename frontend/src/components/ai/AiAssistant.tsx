import { Info, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { AI_STUB_MESSAGE } from '../../config/app'
import type { AiScenario } from '../../data/aiScenarios'
import { cn } from '../../lib/cn'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/Textarea'
import { AiScenarioChips } from './AiScenarioChips'
import { AiScenarioForm } from './AiScenarioForm'

/**
 * Интерфейс ИИ-помощника (раздел 13 ТЗ).
 * Реальные запросы к нейросети не выполняются: после отправки показывается
 * сообщение о том, что функция в разработке.
 */
export function AiAssistant({ className }: { className?: string }) {
  const [task, setTask] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeScenario, setActiveScenario] = useState<AiScenario | null>(null)

  const handleFreeFormSubmit = () => {
    if (!task.trim()) {
      setError('Опишите задачу своими словами, чтобы продолжить')
      setNotice(null)
      return
    }

    setError(null)
    setNotice(AI_STUB_MESSAGE)
  }

  return (
    <section
      className={cn('rounded-card border border-line bg-surface p-6 shadow-soft sm:p-8', className)}
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-ink">AI Assistant</h2>
          <p className="text-sm text-ink-muted">Что создадим сегодня?</p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        <Textarea
          rows={4}
          value={task}
          onChange={(event) => {
            setTask(event.target.value)
          }}
          placeholder="Опишите задачу своими словами..."
          aria-label="Описание задачи для ИИ"
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={handleFreeFormSubmit}>Создать</Button>
          <span className="text-sm text-ink-muted">
            ИИ-функции работают в демонстрационном режиме
          </span>
        </div>
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-ink">Готовые сценарии</h3>
        <AiScenarioChips
          onSelect={(scenario) => {
            setActiveScenario(scenario)
            setNotice(null)
          }}
        />
      </div>

      {notice ? (
        <div
          role="status"
          className="animate-fade-in mt-6 flex items-start gap-3 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {notice}
        </div>
      ) : null}

      {activeScenario ? (
        <AiScenarioForm
          scenario={activeScenario}
          onClose={() => {
            setActiveScenario(null)
          }}
          onSubmit={() => {
            setActiveScenario(null)
            setNotice(AI_STUB_MESSAGE)
          }}
        />
      ) : null}
    </section>
  )
}
