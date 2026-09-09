import { createCategoryApi } from '../../lib/categoryApi'

// MCP 카테고리 관리 API. 스킬 카테고리(skill/categoryApi.js)와는 완전히 별개 목록이다.
const api = createCategoryApi('/api/admin/mcp-categories')

export const listMcpCategories = api.list
export const createMcpCategory = api.create
export const renameMcpCategory = api.rename
// 이 카테고리를 쓰던 MCP는 미분류로 남는다(연쇄 삭제 아님).
export const deleteMcpCategory = api.remove
