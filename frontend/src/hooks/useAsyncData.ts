import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../services'

export interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: string | null
  reload: () => void
}

interface RequestResult<T> {
  requestKey: string
  data: T | null
  error: string | null
}

/**
 * Загрузка данных с состояниями loading / error / empty (раздел 27 ТЗ).
 * `key` — идентификатор входных данных: при его изменении запрос выполняется заново.
 * Состояние загрузки вычисляется из результата, поэтому лишних setState в эффекте нет.
 */
export function useAsyncData<T>(
  load: () => Promise<T>,
  key: string,
  fallbackMessage: string,
): AsyncState<T> {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState<RequestResult<T> | null>(null)
  const requestKey = `${key}#${version}`

  useEffect(() => {
    let active = true

    load()
      .then((data) => {
        if (active) {
          setResult({ requestKey, data, error: null })
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setResult({ requestKey, data: null, error: getErrorMessage(caught, fallbackMessage) })
        }
      })

    return () => {
      active = false
    }
  }, [requestKey, load, fallbackMessage])

  const current = result?.requestKey === requestKey ? result : null

  const reload = useCallback(() => {
    setVersion((value) => value + 1)
  }, [])

  return {
    data: current?.data ?? null,
    loading: current === null,
    error: current?.error ?? null,
    reload,
  }
}
