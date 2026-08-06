import s from './DetailRows.module.css'

/**
 * 읽기 전용 상세 화면의 조각들. MCP와 스킬 상세 모달이 같은 것을 쓴다.
 * 값이 없는 줄과 내용이 없는 섹션은 스스로 사라지므로, 항목이 제각각인
 * 데이터를 그려도 화면이 비어 보이지 않는다.
 */

export function DetailHero({ icon, title, subtitle, children }) {
  return (
    <div className={s.hero}>
      {icon}
      <div className={s.heroText}>
        <div className={s.title}>{title}</div>
        {subtitle && <div className={s.subtitle}>{subtitle}</div>}
        {children}
      </div>
    </div>
  )
}

/**
 * @param {object} props
 * @param {boolean} [props.show] false면 섹션 전체를 그리지 않는다. 생략하면 항상 보인다.
 */
export function Section({ title, show = true, children }) {
  if (!show) return null

  return (
    <section className={s.section}>
      <div className={s.sectionTitle}>{title}</div>
      {children}
    </section>
  )
}

/** key/value 2열 격자. 자식은 Row여야 한다. */
export function Rows({ children }) {
  return <div className={s.rows}>{children}</div>
}

/**
 * @param {object} props
 * @param {string} props.label
 * @param {string | number | null | undefined} props.value 비어 있으면 줄 자체를 그리지 않는다
 * @param {boolean} [props.link] value를 링크로 만든다
 */
export function Row({ label, value, link }) {
  if (value === null || value === undefined || value === '') return null

  return (
    <>
      <div className={s.key}>{label}</div>
      <div className={s.value}>
        {link ? (
          <a href={value} target="_blank" rel="noreferrer">
            {value}
          </a>
        ) : (
          value
        )}
      </div>
    </>
  )
}

/** 줄바꿈을 살려서 보여주는 본문 */
export function Description({ children }) {
  return <p className={s.desc}>{children}</p>
}
