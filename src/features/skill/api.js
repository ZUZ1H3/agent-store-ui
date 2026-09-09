import { json, request } from '../../lib/http'

/**
 * 스킬은 zip 파일 자체가 본체다. 이름과 설명은 서버가 zip 안 SKILL.md의
 * frontmatter에서 뽑으므로 관리자가 입력하지 않는다.
 *
 * @typedef {object} Skill
 * @property {number} id
 * @property {string} name
 * @property {string | null} description
 * @property {string | null} originalFileName
 * @property {number | null} fileSize
 * @property {string | null} zipHash
 * @property {string | null} regDate
 * @property {string | null} updatedAt
 * @property {number | null} categoryId
 * @property {string | null} categoryName
 */

/** @returns {Promise<Skill[]>} */
export function listSkills() {
  return request('/api/skill')
}

/**
 * Content-Type은 브라우저가 boundary와 함께 자동으로 넣어야 하므로 직접 지정하지 않는다.
 * 같은 키로 여러 번 append하면 서버의 List<MultipartFile>로 받아진다.
 *
 * @param {File[]} files
 * @param {number | null} [categoryId] 이번에 올리는 파일 전체에 똑같이 적용된다.
 */
export function uploadSkills(files, categoryId) {
  const body = new FormData()
  for (const file of files) {
    body.append('file', file)
  }
  if (categoryId != null) {
    body.append('categoryId', categoryId)
  }
  return request('/api/admin/skill', { method: 'POST', body })
}

/**
 * 기존 스킬을 새 zip으로 교체한다. id로 대상을 지정하므로 zip 안 SKILL.md의 name이
 * 달라도 스킬의 식별자(name)는 바뀌지 않는다.
 *
 * @param {number} id
 * @param {File} file
 */
export function replaceSkill(id, file) {
  const body = new FormData()
  body.append('file', file)
  return request(`/api/admin/skill/${id}`, { method: 'PUT', body })
}

export function deleteSkill(id) {
  return request(`/api/admin/skill/${id}`, { method: 'DELETE' })
}

// 스킬은 등록 폼이 없어 카테고리만 따로 지정한다. categoryId가 null이면 미분류.
export function updateSkillCategory(id, categoryId) {
  return request(`/api/admin/skill/${id}/category`, json('PATCH', { categoryId }))
}

export function skillDownloadUrl(name) {
  return `/api/skill/${encodeURIComponent(name)}/download`
}
