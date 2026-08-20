import { json, request } from '../../lib/http'

// MCP 카테고리 관리 API. 스킬 카테고리(skill/categoryApi.js)와는 완전히 별개 목록이다.
const BASE = '/api/admin/mcp-categories'

/** @returns {Promise<{ id: number, name: string }[]>} */
export function listMcpCategories() {
  return request(BASE)
}

export function createMcpCategory(name) {
  return request(BASE, json('POST', { name }))
}

export function renameMcpCategory(id, name) {
  return request(`${BASE}/${id}`, json('PUT', { name }))
}

// 이 카테고리를 쓰던 MCP는 미분류로 남는다(연쇄 삭제 아님).
export function deleteMcpCategory(id) {
  return request(`${BASE}/${id}`, { method: 'DELETE' })
}
