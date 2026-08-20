import { json, request } from '../../lib/http'

// 스킬 카테고리 관리 API. MCP 카테고리(mcp/categoryApi.js)와는 완전히 별개 목록이다.
const BASE = '/api/admin/skill-categories'

/** @returns {Promise<{ id: number, name: string }[]>} */
export function listSkillCategories() {
  return request(BASE)
}

export function createSkillCategory(name) {
  return request(BASE, json('POST', { name }))
}

export function renameSkillCategory(id, name) {
  return request(`${BASE}/${id}`, json('PUT', { name }))
}

// 이 카테고리를 쓰던 스킬은 미분류로 남는다(연쇄 삭제 아님).
export function deleteSkillCategory(id) {
  return request(`${BASE}/${id}`, { method: 'DELETE' })
}
