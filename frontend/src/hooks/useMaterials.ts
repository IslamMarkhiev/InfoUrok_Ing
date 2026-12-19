import { useCallback } from 'react'
import { materialService } from '../services'
import type { Material, MaterialFilters } from '../types'
import { useAsyncData } from './useAsyncData'
import type { AsyncState } from './useAsyncData'

/** Материалы по текущим фильтрам (раздел 10 ТЗ) */
export function useMaterials(filters: MaterialFilters): AsyncState<Material[]> {
  // `filters` мемоизируется в useFilters по параметрам URL,
  // поэтому загрузка перезапускается только при изменении условий поиска
  const load = useCallback(() => materialService.list(filters), [filters])

  return useAsyncData(load, JSON.stringify(filters), 'Не удалось загрузить материалы')
}

/** Подборка популярных материалов для главной страницы */
export function usePopularMaterials(limit = 6): AsyncState<Material[]> {
  const load = useCallback(() => materialService.listPopular(limit), [limit])

  return useAsyncData(load, `popular:${limit}`, 'Не удалось загрузить материалы')
}
