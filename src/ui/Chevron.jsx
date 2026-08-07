/**
 * 드롭다운 트리거의 아래 화살표. 필터·정렬·추가 메뉴가 같은 모양을 써야 하므로
 * 한 곳에서만 그린다.
 */
export default function Chevron() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path
        d="M2.5 4.5 6 8l3.5-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
