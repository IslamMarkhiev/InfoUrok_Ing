import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { GRADES, MATERIAL_TYPES, SUBJECTS } from '../../data/catalog'
import type { FilterGroup } from '../../hooks/useFilters'
import { cn } from '../../lib/cn'
import { buttonClasses } from '../ui/buttonClasses'
import { OptionFilterModal } from './OptionFilterModal'
import type { FilterOption } from './FilterOptionList'

interface FilterBarProps {
  grades: string[]
  types: string[]
  subjects: string[]
  onApplyGroup: (group: FilterGroup, values: string[]) => void
}

/** Подпись кнопки фильтра после применения (разделы 7-9 ТЗ) */
function summarize(
  defaultLabel: string,
  selected: string[],
  labelOf: (value: string) => string,
): string {
  if (selected.length === 0) {
    return defaultLabel
  }
  if (selected.length === 1) {
    return labelOf(selected[0])
  }
  if (selected.length === 2) {
    return selected.map(labelOf).join(', ')
  }
  return `${selected
    .slice(0, 2)
    .map(labelOf)
    .join(', ')} +${selected.length - 2}`
}

const GRADE_OPTIONS: FilterOption[] = GRADES.map((grade) => ({
  value: grade.value,
  label: grade.label,
}))

const TYPE_OPTIONS: FilterOption[] = MATERIAL_TYPES.map((type) => ({
  value: type.value,
  label: type.label,
}))

const SUBJECT_OPTIONS: FilterOption[] = SUBJECTS.map((subject) => ({
  value: subject.value,
  label: subject.label,
}))

const GRADE_LABELS = new Map(GRADES.map((grade) => [grade.value, grade.label]))
const TYPE_LABELS = new Map(MATERIAL_TYPES.map((type) => [type.value, type.label]))
const SUBJECT_LABELS = new Map(SUBJECTS.map((subject) => [subject.value, subject.label]))

const labelOf =
  (labels: Map<string, string>) =>
  (value: string): string =>
    labels.get(value) ?? value

/**
 * Три кнопки-фильтра (раздел 6 ТЗ). Каждая открывает своё модальное окно,
 * обычные `<select>` не используются.
 */
export function FilterBar({ grades, types, subjects, onApplyGroup }: FilterBarProps) {
  const [openGroup, setOpenGroup] = useState<FilterGroup | null>(null)

  const trigger = (
    group: FilterGroup,
    defaultLabel: string,
    selected: string[],
    labels: Map<string, string>,
    icon = false,
  ) => {
    const active = selected.length > 0
    return (
      <button
        type="button"
        onClick={() => {
          setOpenGroup(group)
        }}
        aria-haspopup="dialog"
        className={cn(
          buttonClasses('outline', 'md'),
          'max-w-full',
          active && 'border-brand-300 bg-brand-50 text-brand-700',
        )}
      >
        {icon ? <SlidersHorizontal className="size-4" aria-hidden="true" /> : null}
        <span className="truncate">{summarize(defaultLabel, selected, labelOf(labels))}</span>
        {active ? (
          <span className="ml-1 flex size-5 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
            {selected.length}
          </span>
        ) : null}
        <ChevronDown className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
      </button>
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {trigger('grades', 'Все классы', grades, GRADE_LABELS, true)}
      {trigger('types', 'Все типы материалов', types, TYPE_LABELS)}
      {trigger('subjects', 'Все предметы', subjects, SUBJECT_LABELS)}

      <OptionFilterModal
        open={openGroup === 'grades'}
        title="Классы"
        options={GRADE_OPTIONS}
        selected={grades}
        onClose={() => {
          setOpenGroup(null)
        }}
        onApply={(values) => {
          onApplyGroup('grades', values)
        }}
      />

      <OptionFilterModal
        open={openGroup === 'types'}
        title="Все типы материалов"
        options={TYPE_OPTIONS}
        selected={types}
        searchable
        searchPlaceholder="Поиск по типам материалов..."
        onClose={() => {
          setOpenGroup(null)
        }}
        onApply={(values) => {
          onApplyGroup('types', values)
        }}
      />

      <OptionFilterModal
        open={openGroup === 'subjects'}
        title="Все предметы"
        options={SUBJECT_OPTIONS}
        selected={subjects}
        searchable
        searchPlaceholder="Поиск по предметам..."
        onClose={() => {
          setOpenGroup(null)
        }}
        onApply={(values) => {
          onApplyGroup('subjects', values)
        }}
      />
    </div>
  )
}
