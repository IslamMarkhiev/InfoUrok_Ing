import { AI_SCENARIOS } from '../../data/aiScenarios'
import type { AiScenario } from '../../data/aiScenarios'

interface AiScenarioChipsProps {
  /** Клик по сценарию открывает форму с его полями */
  onSelect: (scenario: AiScenario) => void
}

/** Кнопки-сценарии ИИ-помощника (раздел 13 ТЗ) */
export function AiScenarioChips({ onSelect }: AiScenarioChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {AI_SCENARIOS.map((scenario) => {
        const Icon = scenario.icon
        return (
          <button
            key={scenario.id}
            type="button"
            onClick={() => {
              onSelect(scenario)
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-medium text-ink-soft transition duration-150 hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700"
          >
            <Icon className="size-4" aria-hidden="true" />
            {scenario.label}
          </button>
        )
      })}
    </div>
  )
}
