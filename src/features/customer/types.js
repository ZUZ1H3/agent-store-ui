/**
 * @typedef {object} Customer
 * @property {number} id
 * @property {string} name
 * @property {string} apiKey 목록 조회 시 마스킹됨(****뒤4자리), 등록/재발급 응답에서만 전체 값
 * @property {boolean} active
 * @property {string|null} memo
 * @property {string|null} lastAccessedAt
 * @property {string} regDate
 */

/**
 * @typedef {object} ActivityLogEntry
 * @property {number} id
 * @property {number} customerId
 * @property {string} customerName
 * @property {'MCP_DOWNLOAD'|'SKILL_DOWNLOAD'|'CUSTOMER_CREATED'|'CUSTOMER_UPDATED'|'CUSTOMER_KEY_REGENERATED'} actionType
 * @property {string|null} targetName
 * @property {string} occurredAt
 */

export const ACTIVITY_LABELS = {
  MCP_DOWNLOAD: 'MCP 다운로드',
  SKILL_DOWNLOAD: '스킬 다운로드',
  CUSTOMER_CREATED: '고객사 등록',
  CUSTOMER_UPDATED: '고객사 정보 수정',
  CUSTOMER_KEY_REGENERATED: 'API 키 재발급',
}
