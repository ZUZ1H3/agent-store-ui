import { json, request } from '../../lib/http'

// 세션 쿠키 기반이라 브라우저가 자동으로 쿠키를 주고받는다. 토큰을 직접 다룰 필요가 없다.

export function fetchMe() {
  return request('/api/auth/me')
}

export function login(username, password) {
  return request('/api/auth/login', json('POST', { username, password }))
}

export function logout() {
  return request('/api/auth/logout', { method: 'POST' })
}
