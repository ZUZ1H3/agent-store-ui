/**
 * 목록이 작아서 서버를 다시 부르지 않고 화면에서 걸러낸다.
 * 공백으로 나눈 조각이 모두 들어 있어야 통과하므로, 순서를 신경 쓰지 않고 입력할 수 있다.
 * ("google cal" 과 "cal google" 이 같은 결과)
 *
 * @param {string} query
 * @param {...(string | null | undefined)} fields 검색 대상이 되는 값들
 */
export function matchesQuery(query, ...fields) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return true

  const haystack = fields.filter(Boolean).join(' ').toLowerCase()
  return terms.every((term) => haystack.includes(term))
}
