import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { isGradeSlug, isMaterialTypeSlug, isSubjectSlug } from '../data/catalog'
import type { MaterialFilters } from '../types'

export type FilterGroup = 'grades' | 'types' | 'subjects'

const PARAM_BY_GROUP: Record<FilterGroup, string> = {
  grades: 'grade',
  types: 'type',
  subjects: 'subject',
}

export interface FiltersController {
  filters: MaterialFilters
  /** Сколько условий активно (для бейджа и кнопки «Сбросить») */
  activeCount: number
  setQuery: (query: string) => void
  applyGroup: (group: FilterGroup, values: string[]) => void
  resetAll: () => void
}

/**
 * Состояние фильтров хранится в URL (раздел 6-10 ТЗ):
 * `/?q=дроби&grade=5&grade=6&type=presentation`.
 * Так работают ссылки, кнопка «назад» и перезагрузка страницы.
 */
export function useFilters(): FiltersController {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo<MaterialFilters>(
    () => ({
      query: searchParams.get('q') ?? '',
      grades: searchParams.getAll(PARAM_BY_GROUP.grades).filter(isGradeSlug),
      types: searchParams.getAll(PARAM_BY_GROUP.types).filter(isMaterialTypeSlug),
      subjects: searchParams.getAll(PARAM_BY_GROUP.subjects).filter(isSubjectSlug),
    }),
    [searchParams],
  )

  const setQuery = useCallback(
    (query: string) => {
      const next = new URLSearchParams(searchParams)
      if (query.trim()) {
        next.set('q', query)
      } else {
        next.delete('q')
      }
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const applyGroup = useCallback(
    (group: FilterGroup, values: string[]) => {
      const next = new URLSearchParams(searchParams)
      const param = PARAM_BY_GROUP[group]
      next.delete(param)
      values.forEach((value) => {
        next.append(param, value)
      })
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const resetAll = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true })
  }, [setSearchParams])

  const activeCount =
    filters.grades.length + filters.types.length + filters.subjects.length + (filters.query ? 1 : 0)

  return { filters, activeCount, setQuery, applyGroup, resetAll }
}
