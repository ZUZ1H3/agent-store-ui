import { json, request } from './http'

/**
 * 카테고리 CRUD API 공통 팩토리. MCP·스킬 카테고리는 이름/삭제 시 소속 처리까지
 * 완전히 같은 규칙(등록/이름수정/삭제, 쓰던 항목은 미분류로 남음)을 쓰므로 basePath만 다르다.
 *
 * @param {string} basePath 예: '/api/admin/mcp-categories'
 */
export function createCategoryApi(basePath) {
  return {
    /** @returns {Promise<{ id: number, name: string }[]>} */
    list: () => request(basePath),
    create: (name) => request(basePath, json('POST', { name })),
    rename: (id, name) => request(`${basePath}/${id}`, json('PUT', { name })),
    remove: (id) => request(`${basePath}/${id}`, { method: 'DELETE' }),
  }
}
