import { Button } from '../ui'
import s from './Topbar.module.css'

/**
 * @param {object} props
 * @param {{ key: string, label: string }[]} props.menus
 * @param {string} props.current
 * @param {(key: string) => void} props.onNavigate
 * @param {string} [props.username] 로그인한 관리자
 * @param {() => void} [props.onLogout]
 */
export default function Topbar({ menus, current, onNavigate, username, onLogout }) {
  return (
    <header className={s.topbar}>
      <div className={s.logo}>
        {/* 글자로 이미 'Deep Cowork Agent'를 읽어주므로 로고는 장식으로 둔다 */}
        <img className={s.logoMark} src="/deep-cowork.png" alt="" />
        Deep Cowork Agent
      </div>

      <nav className={s.nav}>
        {menus.map((menu) => (
          <button
            key={menu.key}
            type="button"
            className={s.navItem}
            aria-current={current === menu.key ? 'page' : undefined}
            onClick={() => onNavigate(menu.key)}
          >
            {menu.label}
          </button>
        ))}
      </nav>

      <div className={s.account}>
        {username && <span className={s.username}>{username}</span>}
        <Button variant="outlined" size="sm" onClick={onLogout}>
          로그아웃
        </Button>
      </div>
    </header>
  )
}
