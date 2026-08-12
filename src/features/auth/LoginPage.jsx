import { useState } from 'react'
import { Button, Field } from '../../ui'
import { login } from './api'
import s from './LoginPage.module.css'

/**
 * 로그인 화면. 성공하면 세션 쿠키가 생기고 onSuccess로 사용자 정보를 넘긴다.
 *
 * @param {object} props
 * @param {(me: { authenticated: boolean, username: string }) => void} props.onSuccess
 */
export default function LoginPage({ onSuccess }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      onSuccess(await login(username, password))
    } catch (err) {
      setError(/^요청 실패 \(\d+\)$/.test(err.message) ? '아이디 또는 비밀번호를 확인해주세요.' : err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={s.wrap}>
      <div className={s.card}>
        <div className={s.brand}>
          <img className={s.mark} src="/deep-cowork.png" alt="" />
          Deep Cowork Agent
        </div>
        <p className={s.sub}></p>

        <form className={s.form} onSubmit={submit}>
          {error && <div className={s.error}>{error}</div>}

          <Field label="아이디" htmlFor="username">
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
            />
          </Field>

          <Field label="비밀번호" htmlFor="password">
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </Field>

          <Button type="submit" disabled={loading}>
            {loading ? '로그인 중…' : '로그인'}
          </Button>
        </form>
      </div>
    </div>
  )
}
