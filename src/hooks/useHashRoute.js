import { useCallback, useEffect, useState } from 'react'

/**
 * 현재 탭을 location.hash에 둔다. 탭이 두 개뿐이라 라우터를 붙이지 않았지만,
 * 상태가 URL에 있어야 딥링크와 뒤로가기가 동작한다.
 *
 * @param {string[]} routes 허용된 값 목록
 * @param {string} [fallback] hash가 없거나 알 수 없는 값일 때. 생략하면 routes[0]
 */
export function useHashRoute(routes, fallback = routes[0]) {
  const read = useCallback(() => {
    const value = window.location.hash.replace(/^#\/?/, '')
    return routes.includes(value) ? value : fallback
  }, [routes, fallback])

  const [route, setRoute] = useState(read)

  useEffect(() => {
    const onHashChange = () => setRoute(read())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [read])

  // hash를 바꾸면 hashchange가 발생해 위 리스너가 상태를 맞춘다(단일 출처 유지).
  const navigate = useCallback((next) => {
    window.location.hash = `#/${next}`
  }, [])

  return [route, navigate]
}
