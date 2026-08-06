import s from './Card.module.css'

/**
 * 클릭하면 열리는 카드 껍데기. onOpen을 주면 카드 표면 전체가 열기 버튼이 된다.
 *
 * @param {object} props
 * @param {() => void} [props.onOpen]
 * @param {string} [props.openLabel] 오버레이 버튼의 접근성 이름
 */
export default function Card({ onOpen, openLabel, children }) {
  return (
    <article className={s.card}>
      {onOpen && (
        <button type="button" className={s.overlay} onClick={onOpen} aria-label={openLabel} />
      )}
      {children}
    </article>
  )
}

/** 아이콘 + 제목 + 부제목. 두 카드가 같은 구성을 쓴다. */
export function CardHead({ icon, title, subtitle }) {
  return (
    <div className={s.head}>
      {icon}
      <div className={s.headText}>
        <div className={s.title}>{title}</div>
        {subtitle && <div className={s.subtitle}>{subtitle}</div>}
      </div>
    </div>
  )
}

export function CardTagline({ children }) {
  return <p className={s.tagline}>{children}</p>
}

/** 우측 상단 ⋮ 메뉴 자리. 오버레이 위에 올라와 스스로 클릭을 받는다. */
export function CardMenu({ children }) {
  return <div className={s.menuSlot}>{children}</div>
}

export function CardGrid({ children }) {
  return <div className={s.grid}>{children}</div>
}

/**
 * 목록을 불러오는 동안 실제 카드와 같은 자리를 차지하는 자리표시.
 * @param {object} props
 * @param {number} [props.count]
 */
export function CardGridSkeleton({ count = 6 }) {
  return (
    <div className={s.grid} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <article className={s.card} key={index}>
          <div className={s.head}>
            <div className={`${s.skeletonLine} ${s.skeletonIcon}`} />
            <div className={s.skeletonStack}>
              <div className={`${s.skeletonLine} ${s.skeletonTitle}`} />
              <div className={`${s.skeletonLine} ${s.skeletonSub}`} />
            </div>
          </div>
          <div className={`${s.skeletonLine} ${s.skeletonBody}`} />
          <div className={`${s.skeletonLine} ${s.skeletonMeta}`} />
        </article>
      ))}
    </div>
  )
}
