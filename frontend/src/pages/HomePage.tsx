import { Search } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AiAssistant } from '../components/ai/AiAssistant'
import { FilterBar } from '../components/filters/FilterBar'
import { Container } from '../components/layout/Container'
import { MaterialGrid } from '../components/materials/MaterialGrid'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { APP_DESCRIPTION, APP_TAGLINE } from '../config/app'
import { useFilters } from '../hooks/useFilters'
import { useMaterials } from '../hooks/useMaterials'

/** Главная страница: Hero (раздел 5 ТЗ), фильтры и материалы (разделы 6-11 ТЗ), блок ИИ (раздел 13 ТЗ) */
export function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const { filters, activeCount, applyGroup, resetAll } = useFilters()
  const { data, loading, error, reload } = useMaterials(filters)
  const materials = data ?? []

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/')
  }

  return (
    <>
      <section className="border-b border-line bg-surface py-14 sm:py-20">
        <Container className="flex flex-col items-center gap-5 text-center">
          <span className="rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            Образовательная платформа
          </span>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
            {APP_TAGLINE}
          </h1>
          <p className="max-w-2xl text-base text-ink-soft sm:text-lg">{APP_DESCRIPTION}</p>

          <form
            onSubmit={submitSearch}
            className="mt-2 flex w-full max-w-2xl flex-col gap-3 sm:flex-row"
          >
            <div className="flex-1">
              <Input
                icon={Search}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                }}
                placeholder="Найти материал, тему или предмет..."
                aria-label="Найти материал"
                className="h-12 text-base"
              />
            </div>
            <Button type="submit" size="lg">
              Найти
            </Button>
          </form>
        </Container>
      </section>

      <Container className="py-12">
        {/* Фильтры перенесены со страницы «Материалы» (разделы 6-9 ТЗ) */}
        <FilterBar
          grades={filters.grades}
          types={filters.types}
          subjects={filters.subjects}
          onApplyGroup={applyGroup}
        />

        <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              Популярные материалы
            </h2>
            <p className="mt-1 text-sm text-ink-muted">Подборка по количеству просмотров</p>
          </div>
        </div>

        <div className="mt-6">
          <MaterialGrid
            materials={materials}
            loading={loading}
            error={error}
            onRetry={reload}
            emptyTitle={activeCount > 0 ? 'Ничего не найдено' : 'Материалов пока нет'}
            emptyDescription={
              activeCount > 0
                ? 'Попробуйте изменить условия поиска или выбрать другие фильтры.'
                : 'Как только материалы появятся, они отобразятся здесь.'
            }
            emptyAction={
              activeCount > 0 ? (
                <Button variant="outline" onClick={resetAll}>
                  Сбросить фильтры
                </Button>
              ) : null
            }
          />
        </div>
      </Container>

      <Container className="pb-16">
        <AiAssistant />
      </Container>
    </>
  )
}
