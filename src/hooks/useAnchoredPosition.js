import { useCallback, useLayoutEffect, useState } from 'react'

const GAP = 4

/**
 * 트리거에 붙여 띄우는 요소(팝오버)의 화면 좌표를 계산한다.
 *
 * 팝오버는 portal로 body에 그린다. 부모 안에 두면 z-index를 가진 조상이
 * 스택 컨텍스트를 만들어 팝오버가 그 안에 갇히고, 형제 요소가 위로 올라온다.
 *
 * position: fixed + right 값을 쓰므로 팝오버 폭을 몰라도 우측 정렬이 된다.
 * 아래 공간이 부족하면 위로 뒤집는다.
 *
 * @param {{ current: HTMLElement | null }} triggerRef
 * @param {{ current: HTMLElement | null }} popoverRef
 * @param {boolean} open
 * @param {boolean} [matchWidth] 네이티브 select 대체용(SortSelect의 fullWidth)처럼 트리거
 *   폭이 곧 필드 폭인 경우, 팝오버도 그 폭에 정확히 맞춘다. 카드 ⋮ 메뉴처럼 트리거가
 *   좁고 팝오버는 그보다 넓어야 하는 경우엔 쓰지 않는다(항목 텍스트가 트리거보다 길 수 있어서).
 * @returns {React.CSSProperties | null} 계산 전에는 null
 */
export function useAnchoredPosition(triggerRef, popoverRef, open, matchWidth) {
  const [style, setStyle] = useState(null)

  const place = useCallback(() => {
    const trigger = triggerRef.current?.getBoundingClientRect()
    if (!trigger) return

    const height = popoverRef.current?.offsetHeight ?? 0
    const spaceBelow = window.innerHeight - trigger.bottom
    const flipUp = spaceBelow < height + GAP && trigger.top > spaceBelow

    setStyle({
      position: 'fixed',
      right: Math.max(GAP, window.innerWidth - trigger.right),
      ...(matchWidth ? { width: trigger.width } : null),
      ...(flipUp
        ? { bottom: window.innerHeight - trigger.top + GAP }
        : { top: trigger.bottom + GAP }),
    })
  }, [triggerRef, popoverRef, matchWidth])

  useLayoutEffect(() => {
    if (!open) {
      setStyle(null)
      return
    }

    place()

    // 스크롤은 캡처 단계로 들어야 안쪽 스크롤 컨테이너의 움직임도 잡힌다
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, place])

  return style
}
