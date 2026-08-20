import { blankToNull } from '../../lib/format'

/**
 * 카탈로그 폼의 단일 진실 공급원.
 *
 * 이전에는 필드 21개가 (1) 초기값 객체, (2) JSX, (3) payload 빌더 세 곳에 각각
 * 손으로 나열되어 있었다. 하나를 빠뜨리면 조용히 저장되지 않는 버그가 났다.
 * 지금은 이 배열 하나만 고치면 세 곳이 함께 따라온다.
 *
 * type
 *   text     기본 입력
 *   textarea 여러 줄
 *   select   options 중 선택
 *   boolean  미확인/지원/미지원 3단 선택. form에는 ''/'true'/'false' 문자열로 담고
 *            payload로 나갈 때만 실제 boolean|null로 바꾼다 (서버 컬럼이 Boolean이라 null 허용)
 *   icon     파일 → base64. 값이 두 개(iconBase64, iconContentType)라 keys로 적는다
 *
 * list       줄바꿈으로 입력받아 배열로 보낸다
 * lockOnEdit 수정 시 입력을 잠근다
 * showWhen   현재 폼 값에 따라 보이거나 숨는다
 *
 * @typedef {object} FieldSpec
 * @property {string} [key]
 * @property {string[]} [keys]
 * @property {string} [section] 이 항목이 있으면 구획 제목 줄이다
 * @property {string} [label]
 * @property {'text'|'textarea'|'select'|'boolean'|'icon'} [type]
 * @property {string[]} [options]
 * @property {string} [placeholder]
 * @property {string} [hint]
 * @property {string} [hintOnEdit]
 * @property {string} [initial]
 * @property {boolean} [full]
 * @property {boolean} [required]
 * @property {boolean} [lockOnEdit]
 * @property {boolean} [list]
 * @property {(form: Record<string, string>) => boolean} [showWhen]
 */

// OAuth 항목은 인증 방식이 OAUTH일 때만 의미가 있다. 이전에는 섹션 제목에 그 조건을
// 글로만 적어두고 필드 5개는 늘 펼쳐져 있어서, 폼이 실제보다 길어 보였다.
const isOAuth = (form) => form.authType === 'OAUTH'

/** @type {FieldSpec[]} */
export const MCP_FIELDS = [
  { section: '기본 정보' },
  {
    key: 'name',
    label: '식별 이름 (name)',
    required: true,
    lockOnEdit: true,
    placeholder: 'gcalendar',
    hint: '영문 소문자 슬러그. 등록 후 변경 불가 (고객사 연결 키)',
    hintOnEdit: '연결 키라서 수정할 수 없습니다. 표시 문구는 옆의 표시 이름을 고치세요.',
  },
  {
    key: 'displayName',
    label: '표시 이름',
    placeholder: 'Google Calendar',
    hint: '화면에 보이는 이름. 자유롭게 수정 가능',
  },
  {
    key: 'tagline',
    label: '짧은 소개문',
    full: true,
    placeholder: '일정을 관리하고 회의를 손쉽게 조율하세요.',
  },
  {
    key: 'categoryId',
    label: '카테고리',
    type: 'category-select',
    hint: '선택하지 않으면 기타로 분류됩니다.',
  },
  { key: 'description', label: '설명', type: 'textarea', full: true },
  {
    key: 'transport',
    label: '전송 방식',
    type: 'select',
    // STDIO는 이 폼으로 등록하지 않는다 - 실행 파일(번들)이 필요해서 "번들 업로드"로만 등록한다.
    options: ['HTTP', 'SSE'],
    initial: 'HTTP',
  },
  {
    key: 'authType',
    label: '인증 방식',
    type: 'select',
    options: ['OAUTH', 'NONE', 'API_KEY'],
    initial: 'OAUTH',
  },
  {
    key: 'serverUrl',
    label: 'MCP 서버 URL',
    full: true,
    placeholder: 'https://calendarmcp.googleapis.com/mcp/v1',
    discoverable: true,
    hint: '입력 후 "자동 조회"를 누르면 툴 목록/버전/설명/아이콘/OAuth 설정을 가져옵니다. 실패하면 아래 항목을 직접 입력하세요.',
  },
  {
    key: 'tools',
    label: '툴 목록',
    type: 'textarea',
    full: true,
    list: true,
    hint: '한 줄에 하나씩',
    placeholder: 'list_events\nget_event\ncreate_event',
  },
  {
    keys: ['iconBase64', 'iconContentType'],
    label: '아이콘',
    type: 'icon',
    full: true,
    hint: '파일을 고르면 base64로 자동 변환됩니다',
  },

  { section: '제공사 / 링크' },
  { key: 'developerName', label: '제공사' },
  { key: 'developerUrl', label: '제공사 링크' },
  { key: 'docsUrl', label: '문서' },
  { key: 'supportUrl', label: '지원' },
  { key: 'privacyPolicyUrl', label: '개인정보 처리 방침' },
  { key: 'license', label: '라이선스' },
  { key: 'version', label: '서버 버전' },

  { section: 'OAuth 설정', showWhen: isOAuth },
  { key: 'authorizationUri', label: '인가 URL', showWhen: isOAuth },
  { key: 'tokenUri', label: '토큰 URL', showWhen: isOAuth },
  { key: 'authScheme', label: '인증 스킴', placeholder: 'Bearer', showWhen: isOAuth },
  {
    key: 'supportsDcr',
    label: 'DCR(동적 클라이언트 등록) 지원 여부',
    type: 'boolean',
    showWhen: isOAuth,
    hint: '실제로 클라이언트 등록 시도까지 해서 확인된 값만 입력하세요. 확인 전이면 미확인으로 둡니다.',
  },
  {
    key: 'extraParams',
    label: '추가 파라미터 (JSON)',
    placeholder: '{"access_type":"offline"}',
    showWhen: isOAuth,
  },
  { key: 'scope', label: '스코프', type: 'textarea', full: true, hint: '공백으로 구분', showWhen: isOAuth },
]

/** 현재 폼 값에서 실제로 보여줄 필드만 남긴다 */
export function visibleFields(form) {
  return MCP_FIELDS.filter((field) => !field.showWhen || field.showWhen(form))
}

/** 구획 제목이 아닌, 실제 값을 가진 필드들 */
const valueFields = MCP_FIELDS.filter((field) => !field.section)

/** 한 필드가 다루는 form 키 목록 */
const keysOf = (field) => field.keys ?? [field.key]

/** 서버는 tools를 배열로 받는데 입력은 줄바꿈으로 받는다 */
const listToText = (list) => (Array.isArray(list) ? list.join('\n') : '')

const textToList = (text) => {
  const list = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  return list.length ? list : null
}

/** 서버의 Boolean|null을 폼의 3단 select 값으로 */
const tristateToText = (value) => (value === true ? 'true' : value === false ? 'false' : '')

/** 폼의 3단 select 값을 서버로 보낼 Boolean|null로 */
const textToTristate = (text) => (text === 'true' ? true : text === 'false' ? false : null)

/** 등록 화면의 빈 폼 */
export function emptyForm() {
  const form = {}
  for (const field of valueFields) {
    for (const key of keysOf(field)) form[key] = field.initial ?? ''
  }
  return form
}

/**
 * 서버 응답을 폼 값으로. 컨트롤이 통제 컴포넌트라 null은 빈 문자열로 바꾼다.
 * @param {import('./types').CatalogEntry} entry
 */
export function entryToForm(entry) {
  const form = emptyForm()
  for (const field of valueFields) {
    if (field.list) {
      form[field.key] = listToText(entry[field.key])
      continue
    }
    if (field.type === 'boolean') {
      form[field.key] = tristateToText(entry[field.key])
      continue
    }
    if (field.type === 'category-select') {
      form[field.key] = entry[field.key] != null ? String(entry[field.key]) : ''
      continue
    }
    for (const key of keysOf(field)) form[key] = entry[key] ?? ''
  }
  return form
}

/**
 * 폼 값을 서버 payload로. 빈 값은 null로 보낸다.
 *
 * 숨어 있는 필드는 값이 남아 있어도 null로 보낸다. 화면에 보이는 것이 저장되는 것과
 * 같아야 하기 때문이다. (인증 방식을 OAUTH에서 NONE으로 바꿔 저장하면 OAuth 설정이 지워진다)
 */
export function formToPayload(form) {
  const payload = {}
  for (const field of valueFields) {
    const hidden = field.showWhen && !field.showWhen(form)

    if (field.list) {
      payload[field.key] = hidden ? null : textToList(form[field.key])
      continue
    }
    if (field.type === 'boolean') {
      payload[field.key] = hidden ? null : textToTristate(form[field.key])
      continue
    }
    if (field.type === 'category-select') {
      payload[field.key] = hidden || form[field.key] === '' ? null : Number(form[field.key])
      continue
    }
    for (const key of keysOf(field)) payload[key] = hidden ? null : blankToNull(form[key])
  }
  return payload
}

/** @returns {string | null} 오류 메시지, 문제가 없으면 null */
export function validateForm(form) {
  const missing = valueFields.find(
    (field) => field.required && !String(form[field.key] ?? '').trim(),
  )
  return missing ? `${missing.label}은 필수입니다.` : null
}
