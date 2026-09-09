import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAnchoredPosition } from '../hooks/useAnchoredPosition'
import s from './Menu.module.css'

/** 항목을 누르면 메뉴가 닫혀야 하므로, 닫기 함수를 아래로 내려준다. */
const CloseContext = createContext(() => {})

const ITEM_SELECTOR =
  '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]'

/**
 * 카드 우측 상단의 ⋮ 버튼과 그 메뉴.
 * 동작 버튼을 카드에 늘어놓으면 시선을 뺏기고 투박해서, 여기로 접어 넣는다.
 *
 * @param {object} props
 * @param {string} [props.label] 기본 ⋮ 트리거의 접근성 이름
 * @param {(props: object) => React.ReactNode} [props.trigger]
 *   ⋮ 대신 다른 트리거를 쓸 때. 받은 props를 그대로 넘겨야 aria와 초점 처리가 유지된다.
 *   (React 19에서는 ref도 일반 prop이라 함께 전달된다)
 * @param {boolean} [props.wide] 항목에 description이 붙어 넓은 자리가 필요할 때
 * @param {string} [props.className] 바깥 wrap에 더할 클래스. wrap 기본값(inline-flex, 내용
 *   크기만큼만 차지)을 덮어써야 하는 호출부(예: 폼 필드를 꽉 채우는 드롭다운)를 위한 탈출구
 * @param {boolean} [props.matchTriggerWidth] 팝오버 폭을 트리거 폭에 정확히 맞춘다.
 *   네이티브 select 대체용(SortSelect의 fullWidth)처럼 트리거 폭이 곧 필드 폭인 경우에만 쓴다.
 */
export default function Menu({ label = '더 보기', trigger, wide, className, matchTriggerWidth, children }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const triggerRef = useRef(null)
  const popoverRef = useRef(null)
  const menuId = useId()
  const position = useAnchoredPosition(triggerRef, popoverRef, open, matchTriggerWidth)

  const close = (returnFocus) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  // 열렸을 때만 바깥 클릭과 키보드를 듣는다
  useEffect(() => {
    if (!open) return

    const onPointerDown = (e) => {
      // 팝오버는 body로 portal되어 wrap 밖에 있으므로 둘 다 확인한다
      const inside =
        wrapRef.current?.contains(e.target) || popoverRef.current?.contains(e.target)
      if (!inside) setOpen(false)
    }

    const onKeyDown = (e) => {
      const items = [...(popoverRef.current?.querySelectorAll(ITEM_SELECTOR) ?? [])]
      const index = items.indexOf(document.activeElement)

      if (e.key === 'Escape') {
        // 카드 뒤에 모달이 있어도 메뉴만 닫히게 한다
        e.stopPropagation()
        close(true)
        return
      }
      if (e.key === 'Tab') {
        setOpen(false)
        return
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const step = e.key === 'ArrowDown' ? 1 : -1
        items.at((index + step + items.length) % items.length)?.focus()
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // 열면 첫 항목으로 초점을 옮겨, 키보드만으로도 바로 고를 수 있게 한다
  useEffect(() => {
    if (open) popoverRef.current?.querySelector(ITEM_SELECTOR)?.focus()
  }, [open])

  const triggerProps = {
    ref: triggerRef,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: () => setOpen((prev) => !prev),
  }

  return (
    <div className={[s.wrap, className].filter(Boolean).join(' ')} ref={wrapRef}>
      {trigger ? (
        // 글로 이름이 보이는 트리거는 aria-label을 붙이지 않는다(중복 이름이 된다)
        trigger(triggerProps)
      ) : (
        <button type="button" className={s.trigger} aria-label={label} {...triggerProps}>
          {/* 글리프(⋮)는 폰트에 따라 크기가 들쭉날쭉해서 도형으로 그린다 */}
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <circle cx="8" cy="3" r="1.5" fill="currentColor" />
            <circle cx="8" cy="8" r="1.5" fill="currentColor" />
            <circle cx="8" cy="13" r="1.5" fill="currentColor" />
          </svg>
        </button>
      )}

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            id={menuId}
            className={[s.popover, wide && s.popoverWide].filter(Boolean).join(' ')}
            role="menu"
            // 좌표는 화면 상황에 따라 매번 달라지므로 계산해 넣는다.
            // 계산이 끝나기 전 한 프레임 동안 엉뚱한 자리에 번쩍이지 않게 감춰둔다.
            style={position ?? { position: 'fixed', visibility: 'hidden' }}
          >
            <CloseContext.Provider value={close}>{children}</CloseContext.Provider>
          </div>,
          document.body,
        )}
    </div>
  )
}

/**
 * @param {object} props
 * @param {boolean} [props.danger] 되돌릴 수 없는 동작
 * @param {string} [props.description] 선택지를 고르기 전에 차이를 알려줘야 할 때 쓰는 한 줄 설명
 * @param {'button'|'a'} [props.as] 다운로드처럼 링크여야 하는 항목은 'a'
 */
export function MenuItem({
  onClick,
  danger,
  description,
  keepOpen,
  as: Tag = 'button',
  children,
  ...rest
}) {
  const close = useContext(CloseContext)

  return (
    <Tag
      role="menuitem"
      className={[s.item, danger && s.danger, description && s.itemStacked]
        .filter(Boolean)
        .join(' ')}
      {...(Tag === 'button' ? { type: 'button' } : null)}
      onClick={(e) => {
        if (!keepOpen) close()
        onClick?.(e)
      }}
      {...rest}
    >
      {children}
      {description && <span className={s.itemDescription}>{description}</span>}
    </Tag>
  )
}

/**
 * 여러 개를 켜고 끄는 항목. 고를 때마다 닫히면 쓸 수 없으므로 메뉴를 열어둔다.
 *
 * @param {object} props
 * @param {boolean} props.checked
 * @param {(next: boolean) => void} props.onChange
 */
export function MenuCheckboxItem({ checked, onChange, children }) {
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      className={`${s.item} ${s.itemCheckbox}`}
      onClick={() => onChange(!checked)}
    >
      <CheckIcon checked={checked} />
      {children}
    </button>
  )
}

/**
 * 하나만 고르는 항목. 고르면 더 볼 게 없으므로 메뉴를 닫는다.
 * (여러 개를 켜고 끄는 MenuCheckboxItem과 달리)
 *
 * @param {object} props
 * @param {boolean} props.checked
 * @param {() => void} props.onSelect
 */
export function MenuRadioItem({ checked, onSelect, children }) {
  const close = useContext(CloseContext)

  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      className={`${s.item} ${s.itemCheckbox}`}
      onClick={() => {
        close()
        onSelect()
      }}
    >
      <CheckIcon checked={checked} />
      {children}
    </button>
  )
}

/** 체크가 없을 때도 자리를 차지해야 글자가 좌우로 흔들리지 않는다 */
function CheckIcon({ checked }) {
  return (
    <svg
      className={checked ? s.check : s.checkHidden}
      width="14"
      height="14"
      viewBox="0 0 14 14"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2.5 7.5 5.5 10.5 11.5 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** 메뉴 안에서 항목 묶음의 제목. 항목이 아니므로 초점을 받지 않는다. */
export function MenuGroupTitle({ children }) {
  return <div className={s.groupTitle}>{children}</div>
}

export function MenuSeparator() {
  return <div className={s.separator} role="separator" />
}
