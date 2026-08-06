import { useCallback, useEffect, useState } from 'react'

/**
 * 목록을 불러오고 loading/error 상태를 관리한다. 두 페이지가 같은 골격을 쓰므로
 * 여기로 모았다. 화면 구성은 페이지가 직접 하고(문구가 서로 다르다) 이 훅은 상태만 준다.
 *
 * fetcher는 참조가 안정적이어야 한다(모듈 최상위 함수 또는 useCallback 결과).
 *
 * @template T
 * @param {() => Promise<T>} fetcher
 * @param {T} initialData
 */
export function useAsyncResource(fetcher, initialData) {
  const [data, setData] = useState(initialData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setData(await fetcher())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [fetcher])

  useEffect(() => {
    reload()
  }, [reload])

  return { data, loading, error, reload }
}
