import { useEffect, useId, useRef } from 'react'
import Button from './Button'
import s from './Modal.module.css'

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

// 열려 있는 모달들. ESC는 맨 위 하나만 닫고, 스크롤 락은 하나라도 열려 있으면 유지한다.
const openModals = []

/**
 * 모달 껍데기. ESC 닫기 · 포커스 트랩 · 배경 스크롤 락 · aria 연결을 전부 여기서 처리한다.
 * (이전에는 모달 4개가 각자 ESC 리스너를 복사해 갖고 있었고 포커스 트랩은 아예 없었다)
 *
 * @param {object} props
 * @param {string} props.title
 * @param {() => void} props.onClose
 * @param {React.ReactNode} [props.footer]
 * @param {boolean} [props.wide]
 * @param {(e: React.FormEvent) => void} [props.onSubmit] 주면 본문/푸터가 <form>으로 감싸진다
 */
export default function Modal({ title, onClose, footer, wide, onSubmit, children }) {
  const titleId = useId()
  const panelRef = useRef(null)

  // onClose는 호출부에서 인라인 화살표로 오는 경우가 많아 매 렌더 참조가 바뀐다.
  // 아래 등록 effect가 그때마다 다시 실행되면 모달 순서가 흐트러지므로 ref로 우회한다.
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const token = {}
    openModals.push(token)

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && openModals.at(-1) === token) closeRef.current()
    }
    window.addEventListener('keydown', onKeyDown)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const previouslyFocused = document.activeElement
    panelRef.current?.querySelector(FOCUSABLE)?.focus()

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      openModals.splice(openModals.indexOf(token), 1)
      if (openModals.length === 0) document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [])

  // Tab이 모달 밖으로 나가지 않게 순환시킨다
  const trapTab = (e) => {
    if (e.key !== 'Tab') return

    const items = [...(panelRef.current?.querySelectorAll(FOCUSABLE) ?? [])]
    if (items.length === 0) return

    const edge = e.shiftKey ? items[0] : items.at(-1)
    if (document.activeElement !== edge) return

    e.preventDefault()
    ;(e.shiftKey ? items.at(-1) : items[0]).focus()
  }

  const content = (
    <>
      <div className={s.body}>{children}</div>
      {footer && <div className={s.foot}>{footer}</div>}
    </>
  )

  return (
    <div
      className={s.backdrop}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        className={[s.panel, wide && s.wide].filter(Boolean).join(' ')}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={trapTab}
      >
        <div className={s.head}>
          <h3 id={titleId}>{title}</h3>
          <Button variant="close" onClick={onClose} aria-label="닫기">
            ×
          </Button>
        </div>

        {onSubmit ? (
          <form className={s.form} onSubmit={onSubmit}>
            {content}
          </form>
        ) : (
          content
        )}
      </div>
    </div>
  )
}
