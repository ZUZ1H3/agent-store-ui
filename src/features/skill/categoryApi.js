import { createCategoryApi } from '../../lib/categoryApi'

// 스킬 카테고리 관리 API. MCP 카테고리(mcp/categoryApi.js)와는 완전히 별개 목록이다.
const api = createCategoryApi('/api/admin/skill-categories')

export const listSkillCategories = api.list
export const createSkillCategory = api.create
export const renameSkillCategory = api.rename
// 이 카테고리를 쓰던 스킬은 미분류로 남는다(연쇄 삭제 아님).
export const deleteSkillCategory = api.remove
