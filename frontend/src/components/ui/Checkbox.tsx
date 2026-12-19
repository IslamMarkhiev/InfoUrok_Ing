import { Check } from 'lucide-react'
import { cn } from '../../lib/cn'

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  count?: number
}

/** Строка мультивыбора в модальных окнах фильтров и в списках опций */
export function Checkbox({ checked, onChange, label, count }: CheckboxProps) {
  return (
    <label
      className={cn(
        // relative — важно: скрытый input позиционируется внутри строки,
        // иначе браузер при фокусе доскролливает список до него (раздел 22 плана)
        'relative flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition duration-150',
        checked
          ? 'border-brand-300 bg-brand-50'
          : 'border-line bg-surface hover:border-brand-200 hover:bg-brand-50/60',
        'has-[:focus-visible]:border-brand-400',
      )}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(event) => {
          onChange(event.target.checked)
        }}
      />
      <span
        className={cn(
          'flex size-5 shrink-0 items-center justify-center rounded-md border transition',
          checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-line-strong bg-surface',
        )}
        aria-hidden="true"
      >
        {checked ? <Check className="size-3.5" strokeWidth={3} /> : null}
      </span>
      <span className="flex-1 text-sm font-medium text-ink">{label}</span>
      {typeof count === 'number' ? (
        <span className="text-xs text-ink-muted">{count}</span>
      ) : null}
    </label>
  )
}
