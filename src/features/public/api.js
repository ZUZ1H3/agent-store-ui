import { request } from '../../lib/http'

// 로그인/API 키 없이 누구나 부르는 공개 조회. agent-store의 /api/public/** 는
// SecurityConfig에서 별도 인증을 요구하지 않는다.

export function listPublicMcp() {
  return request('/api/public/mcp')
}

export function listPublicSkills() {
  return request('/api/public/skill')
}
