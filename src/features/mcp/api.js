import { json, request } from '../../lib/http'

const BASE = '/api/admin/catalog'

/** @returns {Promise<import('./types').CatalogEntry[]>} */
export function listCatalog() {
  return request(BASE)
}

export function createCatalogEntry(payload) {
  return request(BASE, json('POST', payload))
}

/** MCP 서버 URL만으로 툴 목록/버전/설명/아이콘/OAuth 설정을 자동 조회한다. 실패해도 폼은 그대로 수동 입력 가능. */
export function discoverMcp(serverUrl) {
  return request(`${BASE}/discover`, json('POST', { serverUrl }))
}

// 서버의 수정 API는 name을 무시한다(연결 키라서). 화면에서도 잠가둔다.
export function updateCatalogEntry(id, payload) {
  return request(`${BASE}/${id}`, json('PUT', payload))
}

// STDIO 번들 항목은 전체 수정 폼이 없어 표시 이름만 따로 고친다.
export function updateDisplayName(id, displayName) {
  return request(`${BASE}/${id}/display-name`, json('PATCH', { displayName }))
}

// URL 등록/STDIO 번들 모두 이 엔드포인트로 카테고리만 지정한다. categoryId가 null이면 미분류.
export function updateMcpCategory(id, categoryId) {
  return request(`${BASE}/${id}/category`, json('PATCH', { categoryId }))
}

export function deleteCatalogEntry(id) {
  return request(`${BASE}/${id}`, { method: 'DELETE' })
}

/**
 * STDIO MCP 번들(.mcpb/.dxt) 업로드. name/description/version 등은 zip 안 manifest.json에서
 * 서버가 직접 뽑는다.
 *
 * Content-Type은 브라우저가 boundary와 함께 자동으로 넣어야 하므로 직접 지정하지 않는다.
 * 같은 키로 여러 번 append하면 서버의 List<MultipartFile>로 받아진다.
 *
 * @param {File[]} files
 * @param {number | null} [categoryId] 이번에 올리는 파일 전체에 똑같이 적용된다.
 */
export function uploadMcpBundles(files, categoryId) {
  const body = new FormData()
  for (const file of files) {
    body.append('file', file)
  }
  if (categoryId != null) {
    body.append('categoryId', categoryId)
  }
  return request(`${BASE}/bundle`, { method: 'POST', body })
}

/**
 * 기존 STDIO 번들 항목을 새 zip으로 교체한다. id로 대상을 지정하므로 zip 안 manifest.json의
 * name이 달라도 항목의 식별자(name)는 바뀌지 않는다.
 *
 * @param {number} id
 * @param {File} file
 */
export function replaceMcpBundle(id, file) {
  const body = new FormData()
  body.append('file', file)
  return request(`${BASE}/${id}/bundle`, { method: 'PUT', body })
}

export function mcpBundleDownloadUrl(name) {
  return `/api/catalog/${encodeURIComponent(name)}/download-bundle`
}
