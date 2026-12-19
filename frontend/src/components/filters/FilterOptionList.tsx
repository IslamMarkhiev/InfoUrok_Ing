import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Checkbox } from '../ui/Checkbox'
import { Input } from '../ui/Input'

export interface FilterOption {
  value: string
  label: string
}

interface FilterOptionListProps {
  options: FilterOption[]
  selected: string[]
  onToggle: (value: string) => void
  /** Поиск внутри окна (разделы 8-9 ТЗ) */
  searchable?: boolean
  searchPlaceholder?: string
}

/** Список вариантов фильтра с мультивыбором и внутренним поиском */
export function FilterOptionList({
  options,
  selected,
  onToggle,
  searchable = false,
  searchPlaceholder,
}: FilterOptionListProps) {
  const [search, setSearch] = useState('')
  const selectedSet = useMemo(() => new Set(selected), [selected])

  const visibleOptions = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) {
      return options
    }
    return options.filter((option) => option.label.toLowerCase().includes(query))
  }, [options, search])

  return (
    <div className="flex flex-col gap-3">
      {searchable ? (
        <Input
          icon={Search}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
          }}
          placeholder={searchPlaceholder ?? 'Поиск...'}
          aria-label={searchPlaceholder ?? 'Поиск'}
        />
      ) : null}

      <div className="flex flex-col gap-2">
        {visibleOptions.map((option) => (
          <Checkbox
            key={option.value}
            label={option.label}
            checked={selectedSet.has(option.value)}
            onChange={() => {
              onToggle(option.value)
            }}
          />
        ))}
      </div>

      {visibleOptions.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">Ничего не найдено</p>
      ) : null}
    </div>
  )
}
