import { useCallback, useEffect, useState } from 'react'
import CustomerPage from './features/customer/CustomerPage'
import { fetchMe, logout } from './features/auth/api'
import LoginPage from './features/auth/LoginPage'
import McpPage from './features/mcp/McpPage'
import PublicCatalogPage from './features/public/PublicCatalogPage'
import SkillPage from './features/skill/SkillPage'
import { useHashRoute } from './hooks/useHashRoute'
import Topbar from './layout/Topbar'
import { ConfirmProvider, Loading, ToastProvider } from './ui'

// 관리자 화면은 "#/admin/..." 아래에만 산다. 그 밖의 모든 주소(빈 해시 포함)는
// 로그인 없이 보는 공개 화면이다 - 기본 URL로 들어오면 무조건 공개 화면이 뜨고,
// 관리자는 화면에 있는 "관리자 로그인" 버튼으로 "#/admin"에 진입한다.
const MENUS = [
  { key: 'admin/skill', label: '스킬', Page: SkillPage },
  { key: 'admin/mcp', label: 'MCP', Page: McpPage },
  { key: 'admin/customer', label: 'API 키', Page: CustomerPage },
]

const ROUTES = MENUS.map((menu) => menu.key)
const DEFAULT_ROUTE = 'admin/mcp'

// useHashRoute의 routes 목록엔 없는 값(빈 해시, 알 수 없는 경로)까지 판정해야 해서
// 그 훅과는 별개로 직접 본다.
function isPublicHash(hash) {
  return !hash.startsWith('#/admin')
}

function usePublicRoute() {
  const [isPublic, setIsPublic] = useState(() => isPublicHash(window.location.hash))

  useEffect(() => {
    const onHashChange = () => setIsPublic(isPublicHash(window.location.hash))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return isPublic
}

export default function App() {
  const isPublic = usePublicRoute()
  const [route, navigate] = useHashRoute(ROUTES, DEFAULT_ROUTE)
  const { Page } = MENUS.find((menu) => menu.key === route)

  // null = 아직 확인 중. 확인이 끝나기 전에 화면을 그리면 로그인 화면이 잠깐 번쩍인다.
  const [me, setMe] = useState(null)

  useEffect(() => {
    // 공개 화면은 로그인 확인이 필요 없다
    if (isPublic) return
    // 세션 쿠키가 이미 있으면 로그인 화면을 건너뛴다
    fetchMe()
      .then(setMe)
      .catch(() => setMe({ authenticated: false }))
  }, [isPublic])

  const onLogout = useCallback(async () => {
    try {
      await logout()
    } finally {
      setMe({ authenticated: false })
      // 로그아웃하면 관리자 영역을 벗어나 공개 화면으로 돌려보낸다
      window.location.hash = ''
    }
  }, [])

  if (isPublic) {
    return <PublicCatalogPage />
  }

  if (me === null) {
    return <Loading />
  }

  if (!me.authenticated) {
    return <LoginPage onSuccess={setMe} />
  }

  return (
    <ToastProvider>
      <ConfirmProvider>
        <Topbar
          menus={MENUS}
          current={route}
          onNavigate={navigate}
          username={me.username}
          onLogout={onLogout}
        />
        <Page />
      </ConfirmProvider>
    </ToastProvider>
  )
}
