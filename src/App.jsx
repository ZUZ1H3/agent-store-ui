import { useCallback, useEffect, useState } from 'react'
import CustomerPage from './features/customer/CustomerPage'
import { fetchMe, logout } from './features/auth/api'
import LoginPage from './features/auth/LoginPage'
import McpPage from './features/mcp/McpPage'
import SkillPage from './features/skill/SkillPage'
import { useHashRoute } from './hooks/useHashRoute'
import Topbar from './layout/Topbar'
import { ConfirmProvider, Loading, ToastProvider } from './ui'

const MENUS = [
  { key: 'skill', label: '스킬', Page: SkillPage },
  { key: 'mcp', label: 'MCP', Page: McpPage },
  { key: 'customer', label: 'API 키', Page: CustomerPage },
]

const ROUTES = MENUS.map((menu) => menu.key)
const DEFAULT_ROUTE = 'mcp'

export default function App() {
  const [route, navigate] = useHashRoute(ROUTES, DEFAULT_ROUTE)
  const { Page } = MENUS.find((menu) => menu.key === route)

  // null = 아직 확인 중. 확인이 끝나기 전에 화면을 그리면 로그인 화면이 잠깐 번쩍인다.
  const [me, setMe] = useState(null)

  useEffect(() => {
    // 세션 쿠키가 이미 있으면 로그인 화면을 건너뛴다
    fetchMe()
      .then(setMe)
      .catch(() => setMe({ authenticated: false }))
  }, [])

  const onLogout = useCallback(async () => {
    try {
      await logout()
    } finally {
      setMe({ authenticated: false })
    }
  }, [])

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
