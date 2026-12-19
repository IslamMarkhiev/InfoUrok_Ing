import { useState } from 'react'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { FilterOptionList } from './FilterOptionList'
import type { FilterOption } from './FilterOptionList'

interface OptionFilterModalProps {
  open: boolean
  title: string
  options: FilterOption[]
  /** Уже применённые значения */
  selected: string[]
  searchable?: boolean
  searchPlaceholder?: string
  onClose: () => void
  onApply: (values: string[]) => void
}

/**
 * Модальное окно одного фильтра (разделы 6-9 ТЗ).
 * Черновик выбора живёт в содержимом окна, которое монтируется при открытии,
 * поэтому оно всегда начинается с текущих применённых значений.
 */
export function OptionFilterModal({ open, ...rest }: OptionFilterModalProps) {
  if (!open) {
    return null
  }

  return <OptionFilterModalContent {...rest} />
}

function OptionFilterModalContent({
  title,
  options,
  selected,
  searchable = false,
  searchPlaceholder,
  onClose,
  onApply,
}: Omit<OptionFilterModalProps, 'open'>) {
  const [draft, setDraft] = useState<string[]>(selected)

  const toggle = (value: string) => {
    setDraft((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    )
  }

  return (
    <Modal
      open
      title={title}
      onClose={onClose}
      size={searchable ? 'lg' : 'md'}
      footer={
        <>
          <span className="mr-auto text-sm text-ink-muted">
            {draft.length > 0 ? `Выбрано: ${draft.length}` : 'Ничего не выбрано'}
          </span>
          <Button
            variant="ghost"
            onClick={() => {
              setDraft([])
            }}
          >
            Сбросить
          </Button>
          <Button
            onClick={() => {
              onApply(draft)
              onClose()
            }}
          >
            Применить
          </Button>
        </>
      }
    >
      <FilterOptionList
        options={options}
        selected={draft}
        onToggle={toggle}
        searchable={searchable}
        searchPlaceholder={searchPlaceholder}
      />
    </Modal>
  )
}
