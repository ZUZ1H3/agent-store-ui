/**
 * 카테고리 필터 탭에 붙일 건수를 계산한다. 검색어·다른 필터와 무관하게 항상
 * "전체 목록" 기준으로 고정한다 (CategoryFilterBar 참고).
 *
 * @param {{ categoryName?: string | null }[]} entries
 * @returns {{ counts: Record<string, number>, allCount: number, uncategorizedCount: number }}
 */
export function categoryCounts(entries) {
  const counts = {}
  let uncategorizedCount = 0

  for (const entry of entries) {
    if (entry.categoryName) {
      counts[entry.categoryName] = (counts[entry.categoryName] ?? 0) + 1
    } else {
      uncategorizedCount += 1
    }
  }

  return { counts, allCount: entries.length, uncategorizedCount }
}
