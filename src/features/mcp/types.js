/**
 * agent-store 카탈로그 항목. 서버 응답 모양을 한 곳에 적어두어, 여러 파일이
 * entry의 필드를 암묵적으로 알고 있던 상태를 없앤다.
 *
 * @typedef {object} CatalogEntry
 * @property {number} id
 * @property {string} name 고객사 mcpserver.catalogName과 연결되는 키
 * @property {string | null} displayName
 * @property {string | null} tagline
 * @property {string | null} description
 * @property {string | null} serverUrl
 * @property {'HTTP' | 'SSE' | 'STDIO' | null} transport
 * @property {'OAUTH' | 'NONE' | 'API_KEY' | null} authType
 * @property {boolean | null} supportsDcr OAuth DCR(동적 클라이언트 등록) 지원 여부. 실측 전이면 null
 * @property {string[] | null} tools
 * @property {string | null} developerName
 * @property {string | null} developerUrl
 * @property {string | null} docsUrl
 * @property {string | null} supportUrl
 * @property {string | null} privacyPolicyUrl
 * @property {string | null} license
 * @property {string | null} version
 * @property {string | null} authorizationUri
 * @property {string | null} tokenUri
 * @property {string | null} scope
 * @property {string | null} extraParams
 * @property {string | null} authScheme
 * @property {string | null} iconContentType
 * @property {string | null} iconBase64
 * @property {string | null} updatedAt
 * @property {string | null} originalFileName STDIO 번들 전용 - 업로드된 원본 파일명
 * @property {number | null} fileSize STDIO 번들 전용 - 파일 크기(byte)
 * @property {string | null} serverType STDIO 번들 전용 - 런타임 (node/python/uv)
 * @property {string | null} mcpHash STDIO 번들 전용 - 폴더 해시(업데이트 감지용)
 */

export {}
