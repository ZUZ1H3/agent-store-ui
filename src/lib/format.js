// 표시 형식은 한 곳에서만 정한다.
// (이전에는 formatSize가 세 파일에 각자 구현되어 있었고 소수점 자리수가 달라서
//  같은 스킬이 카드에서는 1.5 MB, 상세 모달에서는 1.48 MB로 보였다)

/**
 * @param {number | null | undefined} bytes
 * @returns {string} 값이 없으면 '-'
 */
export function formatSize(bytes) {
  if (!bytes) return '-'
  const mb = bytes / 1024 / 1024
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`
}

/** 이름의 첫 글자를 아이콘 대체 문자로. 빈 문자열도 안전하게 다룬다. */
export function initial(name) {
  return (name ?? '').trim().charAt(0).toUpperCase() || '?'
}

/** 빈 문자열/공백만 있는 값은 서버에 null로 보낸다. */
export function blankToNull(value) {
  const trimmed = (value ?? '').trim()
  return trimmed === '' ? null : trimmed
}

/**
 * 서버가 주는 LocalDateTime 문자열(타임존 없음)을 화면 표시용으로.
 * @param {string | null | undefined} value
 * @returns {string} 값이 없으면 '-'
 */
export function formatDateTime(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
