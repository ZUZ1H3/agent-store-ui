/**
 * 목록 정렬. 데이터 양이 적어 서버를 건드리지 않고 화면에서 처리한다(검색과 같은 방식).
 *
 * sortKey는 `필드-방향` 꼴이다. 한 문자열로 두면 select의 value로 바로 쓸 수 있고
 * 상태도 하나만 들고 있으면 된다.
 */

export const SORT_OPTIONS = [
  { key: 'updatedAt-desc', label: '최근 수정일순' },
  { key: 'name-asc', label: '이름순' },
]

export const DEFAULT_SORT = 'updatedAt-desc'

// 고객사(API 키)는 수정일 개념이 없고 등록일만 있다.
export const CUSTOMER_SORT_OPTIONS = [
  { key: 'regDate-desc', label: '최근 등록순' },
  { key: 'name-asc', label: '이름순' },
]

export const DEFAULT_CUSTOMER_SORT = 'regDate-desc'

// MCP는 표시 이름이 따로 있고 스킬은 name만 있다. 없으면 자연히 name으로 떨어진다.
const nameOf = (entry) => entry.displayName || entry.name || ''

const comparators = {
  name: (a, b) => nameOf(a).localeCompare(nameOf(b), 'ko'),
  updatedAt: (a, b) => String(a.updatedAt).localeCompare(String(b.updatedAt)),
  regDate: (a, b) => String(a.regDate).localeCompare(String(b.regDate)),
}

/** 값이 없는 항목은 방향과 무관하게 항상 뒤로 보낸다 */
const missing = {
  name: (entry) => !nameOf(entry),
  updatedAt: (entry) => !entry.updatedAt,
  regDate: (entry) => !entry.regDate,
}

/**
 * @template {object} T
 * @param {T[]} entries
 * @param {string} sortKey SORT_OPTIONS의 key
 * @returns {T[]} 새 배열 (원본을 건드리지 않는다)
 */
export function sortEntries(entries, sortKey) {
  const [field, direction] = sortKey.split('-')
  const compare = comparators[field] ?? comparators.name
  const isMissing = missing[field] ?? (() => false)
  const sign = direction === 'desc' ? -1 : 1

  return [...entries].sort((a, b) => {
    const aMissing = isMissing(a)
    const bMissing = isMissing(b)
    if (aMissing !== bMissing) return aMissing ? 1 : -1

    return sign * compare(a, b)
  })
}
